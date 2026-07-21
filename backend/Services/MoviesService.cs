using System.Globalization;
using System.Text.RegularExpressions;
using System.Threading;
using ProjectFilms.Backend.Models;
using ProjectFilms.Backend.Services;
using ProjectFilms.Backend.Utils;

namespace ProjectFilms.Backend.Services;

public class MoviesService
{
    private readonly ScannerService _scannerService;
    private readonly TmdbService _tmdbService;
    private readonly MovieParserService _movieParserService;
    private readonly MovieCacheService _movieCacheService;

    public MoviesService(
        ScannerService scannerService,
        TmdbService tmdbService,
        MovieParserService movieParserService,
        MovieCacheService movieCacheService)
    {
        _scannerService = scannerService;
        _tmdbService = tmdbService;
        _movieParserService = movieParserService;
        _movieCacheService = movieCacheService;
    }

    private static readonly Regex NormalizeRegex = new(@"[^a-z0-9]+", RegexOptions.Compiled);

    private static string NormalizeFolder(string? folder)
    {
        if (string.IsNullOrEmpty(folder))
        {
            return string.Empty;
        }

        var normalized = folder.Replace('/', Path.DirectorySeparatorChar);
        normalized = normalized.Replace('\\', Path.DirectorySeparatorChar);
        return normalized.TrimEnd(Path.DirectorySeparatorChar);
    }

    public async Task<List<MovieListItemDto>> ScanMoviesSummary(string? folderPath = null)
    {
        var rootDir = NormalizeFolder(folderPath);

        if (string.IsNullOrEmpty(rootDir))
        {
            return new List<MovieListItemDto>();
        }

        await _movieCacheService.MigrateFromAsync(rootDir);

        var files = _scannerService.ScanDirectory(rootDir);
        var filePaths = new HashSet<string>(files.Select(f => f.FilePath));

        var cached = await _movieCacheService.GetAsync(rootDir);
        var cachedPaths = new HashSet<string>(cached.Select(m => m.FilePath));

        var missingFromCache = filePaths.Except(cachedPaths).ToList();

        var existingMatches = missingFromCache.ToDictionary(path => path, path => files.First(f => f.FilePath == path));

        using var semaphore = new SemaphoreSlim(5);
        var tasks = existingMatches.Values.Select(async file =>
        {
            await semaphore.WaitAsync();
            try
            {
                return await BuildMovie(file, rootDir, true);
            }
            finally
            {
                semaphore.Release();
            }
        });
        var built = await Task.WhenAll(tasks);

        foreach (var movie in built)
        {
            await _movieCacheService.UpsertAsync(movie, rootDir);
        }

        var results = new List<MovieDto>();
        results.AddRange(cached.Where(m => filePaths.Contains(m.FilePath)));
        results.AddRange(built);

        return results.Select(m => new MovieListItemDto
        {
            Id = m.Id,
            Title = m.Title,
            Year = m.Year,
            PosterUrl = m.PosterUrl
        }).ToList();
    }

    public async Task<List<MovieDto>> ScanMovies(string? folderPath = null)
    {
        var rootDir = NormalizeFolder(folderPath);

        if (string.IsNullOrEmpty(rootDir))
        {
            return new List<MovieDto>();
        }

        await _movieCacheService.MigrateFromAsync(rootDir);

        var files = _scannerService.ScanDirectory(rootDir);
        var filePaths = new HashSet<string>(files.Select(f => f.FilePath));

        var cached = await _movieCacheService.GetAsync(rootDir);
        var cachedPaths = new HashSet<string>(cached.Select(m => m.FilePath));

        var missingFromCache = filePaths.Except(cachedPaths).ToList();

        var existingMatches = missingFromCache.ToDictionary(path => path, path => files.First(f => f.FilePath == path));

        using var semaphore = new SemaphoreSlim(5);
        var tasks = existingMatches.Values.Select(async file =>
        {
            await semaphore.WaitAsync();
            try
            {
                return await BuildMovie(file, rootDir, true);
            }
            finally
            {
                semaphore.Release();
            }
        });
        var built = await Task.WhenAll(tasks);

        foreach (var movie in built)
        {
            await _movieCacheService.UpsertAsync(movie, rootDir);
        }

        var results = new List<MovieDto>();
        results.AddRange(cached.Where(m => filePaths.Contains(m.FilePath)));
        results.AddRange(built);
        return results;
    }

    public string? ResolveFilePathById(string id, string? folderPath = null)
    {
        var folder = NormalizeFolder(folderPath);

        if (string.IsNullOrEmpty(folder))
        {
            return null;
        }

        var files = _scannerService.ScanDirectory(folder);
        return files.FirstOrDefault(file => Base64Url.Encode(file.FilePath) == id)?.FilePath;
    }

    public async Task<MovieDto?> GetMovieById(string id, string? folderPath = null)
    {
        var folder = NormalizeFolder(folderPath);

        if (string.IsNullOrEmpty(folder))
        {
            return null;
        }

        var cached = await _movieCacheService.GetByIdAsync(id, folder);
        if (cached != null)
        {
            if (string.IsNullOrEmpty(cached.Director) && cached.TmdbId is { } cachedTmdbId)
            {
                cached.Director = await _tmdbService.GetDirector(cachedTmdbId);
                await _movieCacheService.UpsertAsync(cached, folder);
            }

            return cached;
        }

        var files = _scannerService.ScanDirectory(folder);
        var match = files.FirstOrDefault(file => Base64Url.Encode(file.FilePath) == id);

        return match is null ? null : await BuildMovie(match, folder, true);
    }

    public async Task<MovieDto?> GetMovieByTitle(string title, string? folderPath = null)
    {
        var folder = NormalizeFolder(folderPath);

        if (string.IsNullOrEmpty(folder))
        {
            return null;
        }

        var cached = await _movieCacheService.GetByTitleAsync(title, folder);
        if (cached != null)
        {
            return cached;
        }

        var files = _scannerService.ScanDirectory(folder);
        var match = files.FirstOrDefault(file =>
        {
            var dir = Path.GetDirectoryName(file.FilePath) ?? string.Empty;
            var folderName = Path.GetFileName(dir);
            var useFolder = !string.IsNullOrEmpty(folderName) && folderName != Path.GetFileName(folder);
            var parsedTitle = _movieParserService.Parse(useFolder ? folderName : file.FileName).Title;
            return Normalize(parsedTitle) == Normalize(title);
        });

        return match is null ? null : await BuildMovie(match, folder, true);
    }

    private async Task<MovieDto> BuildMovie(ScannedFile file, string rootDir, bool includeDirector = false)
    {
        var dir = Path.GetDirectoryName(file.FilePath) ?? string.Empty;
        var folderName = Path.GetFileName(dir);
        var useFolder = !string.IsNullOrEmpty(folderName) && folderName != Path.GetFileName(rootDir);
        var parsed = _movieParserService.Parse(useFolder ? folderName : file.FileName);
        var title = parsed.Title;
        var year = parsed.Year;

        string? overview = string.Empty;
        string? posterUrl = null;
        string? backdropUrl = null;
        string? releaseDate = null;
        string? director = null;
        int? tmdbId = null;
        List<string>? genres = null;
        int? duration = null;
        List<CastMember>? cast = null;

        var results = await _tmdbService.SearchMovies(title, year);

        if (results.Count == 0 && year.HasValue)
        {
            results = await _tmdbService.SearchMovies(title);
        }

        TmdbMovie? tmdbResult = null;
        if (results.Count > 0)
        {
            var yearMatches = year.HasValue
                ? results.Where(m =>
                {
                    var movieYear = string.IsNullOrEmpty(m.ReleaseDate)
                        ? (int?)null
                        : DateTime.Parse(m.ReleaseDate, CultureInfo.InvariantCulture).Year;
                    return movieYear == year.Value;
                }).ToList()
                : new List<TmdbMovie>();

            TmdbMovie? Pick(List<TmdbMovie> list) => list.FirstOrDefault(m => !string.IsNullOrEmpty(m.PosterPath)) ?? list.FirstOrDefault();

            tmdbResult = Pick(yearMatches.Count > 0 ? yearMatches : results) ?? Pick(results);
        }

        if (tmdbResult is not null)
        {
            var details = await _tmdbService.GetMovieDetails(tmdbResult.Id);
            if (details is not null)
            {
                overview = details.Overview;
                posterUrl = _tmdbService.GetImageUrl(details.PosterPath);
                backdropUrl = _tmdbService.GetImageUrl(details.BackdropPath, "w780");
                releaseDate = string.IsNullOrEmpty(details.ReleaseDate) ? null : details.ReleaseDate;
                tmdbId = details.Id;
                genres = details.Genres?.Select(g => g.Name).ToList();
                duration = details.Runtime;
                cast = details.Credits?.Cast
                    .Where(c => !string.IsNullOrEmpty(c.Name))
                    .Select(c => new CastMember
                    {
                        Name = c.Name,
                        Character = c.Character,
                        ProfileUrl = _tmdbService.GetImageUrl(c.ProfilePath, "w185")
                    })
                    .ToList();
            }
            else
            {
                overview = tmdbResult.Overview;
                posterUrl = _tmdbService.GetImageUrl(tmdbResult.PosterPath);
                backdropUrl = _tmdbService.GetImageUrl(tmdbResult.BackdropPath, "w780");
                releaseDate = string.IsNullOrEmpty(tmdbResult.ReleaseDate) ? null : tmdbResult.ReleaseDate;
                tmdbId = tmdbResult.Id;
            }
        }

        if (includeDirector && tmdbId is { } id)
        {
            director = await _tmdbService.GetDirector(id);
        }

        var finalYear = tmdbResult is not null
            ? (string.IsNullOrEmpty(tmdbResult.ReleaseDate)
                ? year
                : DateTime.Parse(tmdbResult.ReleaseDate, CultureInfo.InvariantCulture).Year)
            : year;

        var movie = new MovieDto
        {
            Id = Base64Url.Encode(file.FilePath),
            FilePath = file.FilePath,
            FileName = file.FileName,
            Title = tmdbResult?.Title ?? title,
            Year = finalYear,
            TmdbId = tmdbId,
            Overview = overview ?? string.Empty,
            PosterUrl = posterUrl,
            BackdropUrl = backdropUrl,
            VoteAverage = null,
            ReleaseDate = releaseDate,
            Director = director,
            Genres = genres,
            Runtime = duration,
            Cast = cast
        };

        await _movieCacheService.UpsertAsync(movie, rootDir);
        return movie;
    }

    private static string Normalize(string s)
    {
        s = s.ToLowerInvariant();
        s = System.Text.RegularExpressions.Regex.Replace(s, @"[^a-z0-9]+", " ");
        s = s.Trim();
        return s;
    }
}
