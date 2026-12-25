using Microsoft.AspNetCore.Mvc;
using Frame.Backend.Models;
using Frame.Backend.Services;

namespace Frame.Backend.Controllers;

[ApiController]
[Route("api/subtitles")]
public class SubtitlesController : ControllerBase
{
    private readonly OpenSubtitlesService _openSubtitlesService;
    private readonly LocalSubtitleService _localSubtitleService;
    private readonly MoviesService _moviesService;

    public SubtitlesController(
        OpenSubtitlesService openSubtitlesService,
        LocalSubtitleService localSubtitleService,
        MoviesService moviesService)
    {
        _openSubtitlesService = openSubtitlesService;
        _localSubtitleService = localSubtitleService;
        _moviesService = moviesService;
    }

    [HttpGet("languages")]
    public ActionResult<List<SubtitleLanguageDto>> GetLanguages()
    {
        return Ok(LocalSubtitleService.SupportedLanguages);
    }

    [HttpGet("movie/{movieId}")]
    public ActionResult<LocalSubtitlesResponse> GetMovieSubtitles(
        [FromRoute] string movieId,
        [FromQuery] string? folder)
    {
        var filePath = _moviesService.ResolveFilePathById(movieId, folder);
        if (string.IsNullOrEmpty(filePath) || !System.IO.File.Exists(filePath))
        {
            return NotFound(new { message = "Movie file not found." });
        }

        var localSubs = _localSubtitleService.GetLocalSubtitles(movieId, filePath);
        var movieHash = _localSubtitleService.ComputeMovieHash(filePath);

        return Ok(new LocalSubtitlesResponse
        {
            Subtitles = localSubs,
            MovieHash = movieHash
        });
    }

    [HttpGet("local/{subtitleId}")]
    public async Task<IActionResult> GetLocalSubtitleVtt(
        [FromRoute] string subtitleId,
        [FromQuery] string? folder,
        CancellationToken ct = default)
    {
        var safePath = _localSubtitleService.ResolveSafeLocalPath(subtitleId, folder);
        if (string.IsNullOrEmpty(safePath))
        {
            return NotFound(new { message = "Subtitle file not found." });
        }

        var vtt = await _localSubtitleService.ReadAsVttAsync(safePath, ct);
        return Content(vtt, "text/vtt; charset=utf-8");
    }

    [HttpGet("search")]
    public async Task<ActionResult<SubtitleSearchResponse>> Search(
        [FromQuery] string? query,
        [FromQuery] string language = "en",
        [FromQuery] string? movieId = null,
        [FromQuery] string? folder = null,
        [FromQuery] int? tmdbId = null,
        [FromQuery] int? year = null,
        [FromQuery] string hearingImpaired = "include",
        [FromQuery] bool customQuery = false,
        CancellationToken ct = default)
    {
        string? movieHash = null;
        string? releaseName = null;
        var resolvedTmdbId = customQuery ? null : tmdbId;
        var resolvedYear = customQuery ? null : year;
        var resolvedQuery = query;

        if (!string.IsNullOrWhiteSpace(movieId) && !string.IsNullOrWhiteSpace(folder))
        {
            var filePath = _moviesService.ResolveFilePathById(movieId, folder);
            if (!string.IsNullOrEmpty(filePath) && System.IO.File.Exists(filePath))
            {
                movieHash = _localSubtitleService.ComputeMovieHash(filePath);
                releaseName = Path.GetFileNameWithoutExtension(filePath);
            }

            if (!customQuery && (!resolvedTmdbId.HasValue || !resolvedYear.HasValue || string.IsNullOrWhiteSpace(resolvedQuery)))
            {
                var movie = await _moviesService.GetMovieById(movieId, folder);
                if (movie != null)
                {
                    resolvedTmdbId ??= movie.TmdbId;
                    resolvedYear ??= movie.Year;
                    if (string.IsNullOrWhiteSpace(resolvedQuery))
                    {
                        resolvedQuery = movie.Title;
                    }
                }
            }
        }

        var response = await _openSubtitlesService.SearchSubtitlesAsync(
            query: resolvedQuery,
            language: language,
            tmdbId: resolvedTmdbId,
            year: resolvedYear,
            movieHash: movieHash,
            hearingImpaired: hearingImpaired,
            preferredRelease: releaseName,
            ct: ct);

        return Ok(response);
    }

    [HttpPost("fetch")]
    public async Task<ActionResult<SubtitleFetchResponse>> FetchAndSave(
        [FromBody] SubtitleFetchRequest request,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(request.FileId) || string.IsNullOrWhiteSpace(request.MovieId))
        {
            return BadRequest(new { message = "fileId and movieId are required." });
        }

        var filePath = _moviesService.ResolveFilePathById(request.MovieId, request.Folder);
        if (string.IsNullOrEmpty(filePath) || !System.IO.File.Exists(filePath))
        {
            return NotFound(new { message = "Movie file not found." });
        }

        var downloaded = await _openSubtitlesService.DownloadSubtitleBytesAsync(request.FileId, ct);
        if (downloaded == null || downloaded.Bytes.Length == 0)
        {
            return StatusCode(502, new { message = "Subtitle download failed. Check your OpenSubtitles quota or try again shortly." });
        }

        var savedTrack = await _localSubtitleService.SaveSubtitleAsync(
            request.MovieId,
            filePath,
            downloaded.Bytes,
            request.Language,
            request.HearingImpaired,
            request.Forced,
            ct);

        return Ok(new SubtitleFetchResponse
        {
            Track = savedTrack,
            RemainingDownloads = downloaded.Remaining
        });
    }

    [HttpPost("download")]
    public async Task<IActionResult> Download(
        [FromBody] SubtitleDownloadRequest request,
        CancellationToken ct = default)
    {
        var downloaded = await _openSubtitlesService.DownloadSubtitleBytesAsync(request.FileId, ct);
        if (downloaded == null || downloaded.Bytes.Length == 0)
        {
            return StatusCode(502, new { message = "Subtitle download failed. The provider may be temporarily unavailable." });
        }

        var (langCode, _) = LocalSubtitleService.NormalizeLanguage(request.Language);
        var text = LocalSubtitleService.DecodeSubtitleBytes(downloaded.Bytes, langCode);

        // Opportunistically save sidecar file when movieId/folder are provided
        if (!string.IsNullOrWhiteSpace(request.MovieId) && !string.IsNullOrWhiteSpace(request.Folder))
        {
            var filePath = _moviesService.ResolveFilePathById(request.MovieId, request.Folder);
            if (!string.IsNullOrEmpty(filePath) && System.IO.File.Exists(filePath))
            {
                await _localSubtitleService.SaveSubtitleAsync(
                    request.MovieId,
                    filePath,
                    downloaded.Bytes,
                    langCode,
                    request.HearingImpaired,
                    request.Forced,
                    ct);
            }
        }

        var vtt = LocalSubtitleService.ConvertToVtt(text, langCode);
        return Content(vtt, "text/vtt; charset=utf-8");
    }
}
