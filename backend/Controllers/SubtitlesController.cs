using System.Text;
using Microsoft.AspNetCore.Mvc;
using ProjectFilms.Backend.Services;

namespace ProjectFilms.Backend.Controllers;

[ApiController]
[Route("api/subtitles")]
public class SubtitlesController : ControllerBase
{
    private readonly OpenSubtitlesService _openSubtitlesService;

    public SubtitlesController(OpenSubtitlesService openSubtitlesService)
    {
        _openSubtitlesService = openSubtitlesService;
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string query, [FromQuery] string language = "en", CancellationToken ct = default)
    {
        var fileId = await _openSubtitlesService.SearchSubtitleAsync(query, language, ct);
        if (string.IsNullOrEmpty(fileId))
        {
            return NotFound();
        }

        return Ok(new { fileId });
    }

    [HttpPost("download")]
    public async Task<IActionResult> Download([FromBody] DownloadRequest request, CancellationToken ct = default)
    {
        var subtitle = await _openSubtitlesService.DownloadSubtitleAsync(request.FileId, ct);
        if (string.IsNullOrEmpty(subtitle))
        {
            return StatusCode(502, new { message = "Subtitle download failed. The provider may be temporarily unavailable." });
        }

        var vtt = ConvertSrtToVtt(subtitle);
        return Content(vtt, "text/vtt");
    }

    private static string ConvertSrtToVtt(string srt)
    {
        var sb = new StringBuilder();
        sb.AppendLine("WEBVTT");
        sb.AppendLine();

        var lines = srt.Replace("\r\n", "\n").Split('\n');
        foreach (var line in lines)
        {
            sb.AppendLine(line.Contains(" --> ") ? line.Replace(',', '.') : line);
        }

        return sb.ToString();
    }
}

public class DownloadRequest
{
    public string FileId { get; set; } = string.Empty;
}
