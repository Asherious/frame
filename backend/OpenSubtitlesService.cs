using System.Collections.Concurrent;
using System.Net;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Options;
using Frame.Backend.Models;
using Frame.Backend.Options;

namespace Frame.Backend.Services;

public class OpenSubtitlesService
{
    private const string DefaultBaseUrl = "https://api.opensubtitles.com/api/v1";
    private const string UserAgent = "Frame v1.0";

    private readonly string _apiKey;
    private readonly string _username;
    private readonly string _password;
    private readonly IHttpClientFactory _httpClientFactory;

    private readonly SemaphoreSlim _loginLock = new(1, 1);
    private string? _token;
    private string _baseUrl = DefaultBaseUrl;
    private DateTimeOffset _tokenExpiresAt = DateTimeOffset.MinValue;
    private DateTimeOffset _nextLoginRetryAt = DateTimeOffset.MinValue;

    private static readonly ConcurrentDictionary<long, OpenSubtitlesDownloadResult> _downloadCache = new();

    public OpenSubtitlesService(IHttpClientFactory httpClientFactory, IOptions<AppOptions> options)
    {
        _httpClientFactory = httpClientFactory;
        _apiKey = options.Value.OpenSubtitlesApiKey ?? string.Empty;
        _username = options.Value.OpenSubtitlesUsername ?? string.Empty;
        _password = options.Value.OpenSubtitlesPassword ?? string.Empty;
    }

    private HttpClient CreateClient(bool includeAuth = false)
    {
        var client = _httpClientFactory.CreateClient();
        client.Timeout = TimeSpan.FromSeconds(25);
        client.DefaultRequestHeaders.TryAddWithoutValidation("Api-Key", _apiKey);
        client.DefaultRequestHeaders.TryAddWithoutValidation("User-Agent", UserAgent);
        client.DefaultRequestHeaders.TryAddWithoutValidation("Accept", "application/json");
        if (includeAuth && !string.IsNullOrEmpty(_token))
        {
            client.DefaultRequestHeaders.TryAddWithoutValidation("Authorization", $"Bearer {_token}");
        }
        return client;
    }

    public async Task<SubtitleSearchResponse> SearchSubtitlesAsync(
        string? query = null,
        string language = "en",
        int? tmdbId = null,
        int? year = null,
        string? movieHash = null,
        string hearingImpaired = "include",
        string? preferredRelease = null,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(_apiKey))
        {
            return new SubtitleSearchResponse
            {
                Error = "OpenSubtitles API key is not configured.",
                MovieHash = movieHash
            };
        }

        var (langCode, _) = LocalSubtitleService.NormalizeLanguage(language);
        var hiFilter = hearingImpaired is "only" or "exclude" or "include" ? hearingImpaired : "include";

        var merged = new Dictionary<long, SubtitleTrackDto>();
        string? lastError = null;
        int? totalCount = null;

        // Strategy 1: Exact moviehash + tmdbId (or moviehash alone) — highest accuracy, just like Plex
        if (!string.IsNullOrWhiteSpace(movieHash))
        {
            var hashParams = new SortedDictionary<string, string>(StringComparer.Ordinal)
            {
                ["hearing_impaired"] = hiFilter,
                ["languages"] = langCode,
                ["moviehash"] = movieHash.ToLowerInvariant(),
                ["type"] = "movie"
            };
            if (tmdbId.HasValue && tmdbId.Value > 0)
            {
                hashParams["tmdb_id"] = tmdbId.Value.ToString();
            }

            var (items, count, error) = await ExecuteSearchAsync(hashParams, ct);
            if (error != null) lastError = error;
            if (count.HasValue) totalCount = count;
            MergeResults(merged, items);
        }

        // Strategy 2: TMDB ID search (catches releases even when file hash has no exact match)
        if (tmdbId.HasValue && tmdbId.Value > 0 && merged.Count < 10)
        {
            var tmdbParams = new SortedDictionary<string, string>(StringComparer.Ordinal)
            {
                ["hearing_impaired"] = hiFilter,
                ["languages"] = langCode,
                ["order_by"] = "download_count",
                ["order_direction"] = "desc",
                ["tmdb_id"] = tmdbId.Value.ToString(),
                ["type"] = "movie"
            };

            var (items, count, error) = await ExecuteSearchAsync(tmdbParams, ct);
            if (error != null) lastError = error;
            if (count.HasValue && !totalCount.HasValue) totalCount = count;
            MergeResults(merged, items);
        }

        // Strategy 3: Query (+ optional year) fallback when user typed a custom query or TMDB returned nothing
        if (!string.IsNullOrWhiteSpace(query) && merged.Count == 0)
        {
            var queryParams = new SortedDictionary<string, string>(StringComparer.Ordinal)
            {
                ["hearing_impaired"] = hiFilter,
                ["languages"] = langCode,
                ["order_by"] = "download_count",
                ["order_direction"] = "desc",
                ["query"] = query.Trim(),
                ["type"] = "movie"
            };
            if (year.HasValue && year.Value > 1900)
            {
                queryParams["year"] = year.Value.ToString();
            }

            var (items, count, error) = await ExecuteSearchAsync(queryParams, ct);
            if (error != null) lastError = error;
            if (count.HasValue && !totalCount.HasValue) totalCount = count;
            MergeResults(merged, items);

            // Final fallback without year filter if still empty
            if (merged.Count == 0 && year.HasValue)
            {
                queryParams.Remove("year");
                var (retryItems, retryCount, retryError) = await ExecuteSearchAsync(queryParams, ct);
                if (retryError != null) lastError = retryError;
                if (retryCount.HasValue) totalCount = retryCount;
                MergeResults(merged, retryItems);
            }
        }

        // When user explicitly searches by custom query alongside TMDB, also run query search if TMDB didn't match well
        var releaseTokens = TokenizeRelease(preferredRelease);
        var sorted = merged.Values
            .OrderByDescending(t => t.MovieHashMatch)
            .ThenBy(t => t.MachineTranslated)
            .ThenBy(t => t.AiTranslated)
            .ThenBy(t => t.Forced)
            .ThenByDescending(t => ScoreReleaseOverlap(t.Release, releaseTokens))
            .ThenByDescending(t => t.Ratings)
            .ThenByDescending(t => t.DownloadCount)
            .Take(50)
            .ToList();

        return new SubtitleSearchResponse
        {
            Results = sorted,
            MovieHash = movieHash,
            TotalCount = totalCount ?? sorted.Count,
            Error = sorted.Count == 0 ? lastError : null
        };
    }

    private static void MergeResults(Dictionary<long, SubtitleTrackDto> target, List<SubtitleTrackDto> incoming)
    {
        foreach (var item in incoming)
        {
            if (item.FileId is not { } fid)
            {
                continue;
            }

            if (target.TryGetValue(fid, out var existing))
            {
                if (item.MovieHashMatch && !existing.MovieHashMatch)
                {
                    target[fid] = item;
                }
            }
            else
            {
                target[fid] = item;
            }
        }
    }

    private async Task<(List<SubtitleTrackDto> Items, int? TotalCount, string? Error)> ExecuteSearchAsync(
        SortedDictionary<string, string> queryParams,
        CancellationToken ct)
    {
        var qs = string.Join("&", queryParams.Select(kv =>
            $"{Uri.EscapeDataString(kv.Key)}={Uri.EscapeDataString(kv.Value)}"));
        var url = $"{_baseUrl}/subtitles?{qs}";

        Console.WriteLine($"[OpenSubtitles] Searching: {url}");

        try
        {
            var client = CreateClient();
            var response = await client.GetAsync(url, ct);
            var body = await response.Content.ReadAsStringAsync(ct);

            if (!response.IsSuccessStatusCode)
            {
                Console.WriteLine($"[OpenSubtitles] Search failed: {(int)response.StatusCode} {response.ReasonPhrase} body={Truncate(body, 300)}");
                return (new List<SubtitleTrackDto>(), null, $"OpenSubtitles search failed ({(int)response.StatusCode}).");
            }

            using var doc = JsonDocument.Parse(body);
            int? totalCount = doc.RootElement.TryGetProperty("total_count", out var tcEl) && tcEl.ValueKind == JsonValueKind.Number
                ? tcEl.GetInt32()
                : null;

            if (!doc.RootElement.TryGetProperty("data", out var dataElement) || dataElement.ValueKind != JsonValueKind.Array)
            {
                return (new List<SubtitleTrackDto>(), totalCount, null);
            }

            var items = new List<SubtitleTrackDto>();
            foreach (var entry in dataElement.EnumerateArray())
            {
                var parsed = ParseSearchItem(entry);
                if (parsed != null)
                {
                    items.Add(parsed);
                }
            }

            return (items, totalCount, null);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[OpenSubtitles] Search threw: {ex.Message}");
            return (new List<SubtitleTrackDto>(), null, "Could not reach OpenSubtitles. Check your network connection.");
        }
    }

    private static SubtitleTrackDto? ParseSearchItem(JsonElement item)
    {
        if (!item.TryGetProperty("attributes", out var attrs) || attrs.ValueKind != JsonValueKind.Object)
        {
            return null;
        }

        long? fileId = null;
        var fileName = string.Empty;

        if (attrs.TryGetProperty("files", out var filesEl) &&
            filesEl.ValueKind == JsonValueKind.Array &&
            filesEl.GetArrayLength() > 0)
        {
            var firstFile = filesEl[0];
            if (firstFile.TryGetProperty("file_id", out var fidEl))
            {
                if (fidEl.ValueKind == JsonValueKind.Number && fidEl.TryGetInt64(out var numId))
                {
                    fileId = numId;
                }
                else if (fidEl.ValueKind == JsonValueKind.String && long.TryParse(fidEl.GetString(), out var strId))
                {
                    fileId = strId;
                }
            }

            if (firstFile.TryGetProperty("file_name", out var fnEl) && fnEl.ValueKind == JsonValueKind.String)
            {
                fileName = fnEl.GetString() ?? string.Empty;
            }
        }

        if (!fileId.HasValue)
        {
            return null;
        }

        var rawLang = GetString(attrs, "language") ?? "en";
        var (langCode, langName) = LocalSubtitleService.NormalizeLanguage(rawLang);
        var release = GetString(attrs, "release") ?? fileName;
        var hi = GetBool(attrs, "hearing_impaired");
        var forced = GetBool(attrs, "foreign_parts_only");
        var hashMatch = GetBool(attrs, "moviehash_match");
        var aiTranslated = GetBool(attrs, "ai_translated");
        var machineTranslated = GetBool(attrs, "machine_translated");
        var downloadCount = GetInt(attrs, "download_count");
        var ratings = GetDouble(attrs, "ratings");
        var fps = attrs.TryGetProperty("fps", out var fpsEl) && fpsEl.ValueKind == JsonValueKind.Number
            ? fpsEl.GetDouble()
            : (double?)null;

        string? uploader = null;
        if (attrs.TryGetProperty("uploader", out var uploaderEl) && uploaderEl.ValueKind == JsonValueKind.Object)
        {
            uploader = GetString(uploaderEl, "name");
        }

        return new SubtitleTrackDto
        {
            Id = $"os:{fileId.Value}",
            Source = "opensubtitles",
            Label = LocalSubtitleService.BuildLabel(langName, hi, forced),
            Language = langCode,
            LanguageName = langName,
            FileName = string.IsNullOrEmpty(fileName) ? $"{release}.srt" : fileName,
            Release = string.IsNullOrEmpty(release) ? fileName : release,
            Format = "srt",
            HearingImpaired = hi,
            Forced = forced,
            MovieHashMatch = hashMatch,
            DownloadCount = downloadCount,
            Ratings = ratings,
            Uploader = uploader,
            AiTranslated = aiTranslated,
            MachineTranslated = machineTranslated,
            Fps = fps,
            FileId = fileId.Value,
            SavedBesideMovie = false
        };
    }

    public async Task<string?> SearchSubtitleAsync(string query, string language = "en", CancellationToken ct = default)
    {
        var result = await SearchSubtitlesAsync(query: query, language: language, ct: ct);
        return result.Results.FirstOrDefault()?.FileId?.ToString();
    }

    public async Task<OpenSubtitlesDownloadResult?> DownloadSubtitleBytesAsync(string fileIdStr, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(_apiKey) || !long.TryParse(fileIdStr, out var fileId))
        {
            Console.WriteLine($"[OpenSubtitles] Missing API key or invalid fileId: {fileIdStr}");
            return null;
        }

        if (_downloadCache.TryGetValue(fileId, out var cached))
        {
            Console.WriteLine($"[OpenSubtitles] Cache hit for fileId: {fileId}");
            return cached;
        }

        if (!await EnsureLoggedInAsync(forceRefresh: false, ct))
        {
            Console.WriteLine("[OpenSubtitles] Not authenticated; downloads require a logged-in account");
            return null;
        }

        const int maxAttempts = 4;
        var retriedAuth = false;

        for (var attempt = 1; attempt <= maxAttempts; attempt++)
        {
            try
            {
                var (result, statusCode, retryAfter) = await TryDownloadBytesAsync(fileId, ct);
                if (result != null)
                {
                    _downloadCache[fileId] = result;
                    return result;
                }

                // Token expired — re-login once and retry immediately
                if (statusCode == HttpStatusCode.Unauthorized && !retriedAuth)
                {
                    retriedAuth = true;
                    Console.WriteLine("[OpenSubtitles] Token rejected (401); re-authenticating...");
                    if (await EnsureLoggedInAsync(forceRefresh: true, ct))
                    {
                        continue;
                    }
                    return null;
                }

                var code = (int?)statusCode ?? 0;
                var retryable = code == 429 || code >= 500;
                if (!retryable)
                {
                    Console.WriteLine($"[OpenSubtitles] Download failed with non-retryable status {code}");
                    return null;
                }

                if (attempt < maxAttempts)
                {
                    var delay = retryAfter ?? Math.Min(30, attempt * attempt * 3);
                    Console.WriteLine($"[OpenSubtitles] Transient upstream error ({code}); retrying in {delay}s (attempt {attempt}/{maxAttempts})...");
                    await Task.Delay(TimeSpan.FromSeconds(delay), ct);
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[OpenSubtitles] Download attempt {attempt} threw: {ex.Message}");
                if (attempt < maxAttempts)
                {
                    await Task.Delay(TimeSpan.FromSeconds(attempt * 3), ct);
                }
            }
        }

        Console.WriteLine("[OpenSubtitles] Download failed after retries");
        return null;
    }

    public async Task<string?> DownloadSubtitleAsync(string fileId, string? languageHint = null, CancellationToken ct = default)
    {
        var result = await DownloadSubtitleBytesAsync(fileId, ct);
        if (result == null)
        {
            return null;
        }

        return LocalSubtitleService.DecodeSubtitleBytes(result.Bytes, languageHint);
    }

    private async Task<bool> EnsureLoggedInAsync(bool forceRefresh, CancellationToken ct)
    {
        if (!forceRefresh && !string.IsNullOrEmpty(_token) && DateTimeOffset.UtcNow < _tokenExpiresAt)
        {
            return true;
        }

        if (string.IsNullOrWhiteSpace(_username) || string.IsNullOrWhiteSpace(_password))
        {
            return false;
        }

        await _loginLock.WaitAsync(ct);
        try
        {
            if (!forceRefresh && !string.IsNullOrEmpty(_token) && DateTimeOffset.UtcNow < _tokenExpiresAt)
            {
                return true;
            }

            if (!forceRefresh && DateTimeOffset.UtcNow < _nextLoginRetryAt)
            {
                return false;
            }

            var client = CreateClient(includeAuth: false);
            var url = $"{DefaultBaseUrl}/login";
            var payload = new { username = _username, password = _password };
            var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
            var response = await client.PostAsync(url, content, ct);
            var body = await response.Content.ReadAsStringAsync(ct);

            if (!response.IsSuccessStatusCode)
            {
                Console.WriteLine($"[OpenSubtitles] Login failed: {(int)response.StatusCode} {response.ReasonPhrase} body={Truncate(body, 300)}");
                _token = null;
                _nextLoginRetryAt = DateTimeOffset.UtcNow.AddSeconds(15);
                return false;
            }

            using var doc = JsonDocument.Parse(body);
            if (doc.RootElement.TryGetProperty("token", out var tokenEl) && tokenEl.ValueKind == JsonValueKind.String)
            {
                _token = tokenEl.GetString();
                _tokenExpiresAt = DateTimeOffset.UtcNow.AddHours(20);
                _nextLoginRetryAt = DateTimeOffset.MinValue;

                if (doc.RootElement.TryGetProperty("base_url", out var baseUrlEl) && baseUrlEl.ValueKind == JsonValueKind.String)
                {
                    var host = baseUrlEl.GetString();
                    if (!string.IsNullOrWhiteSpace(host))
                    {
                        var normalized = host.Trim().TrimEnd('/');
                        if (!normalized.StartsWith("http", StringComparison.OrdinalIgnoreCase))
                        {
                            normalized = $"https://{normalized}";
                        }
                        if (!normalized.EndsWith("/api/v1", StringComparison.OrdinalIgnoreCase))
                        {
                            normalized = $"{normalized}/api/v1";
                        }
                        _baseUrl = normalized;
                    }
                }

                Console.WriteLine($"[OpenSubtitles] Logged in successfully (baseUrl={_baseUrl})");
                return !string.IsNullOrEmpty(_token);
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[OpenSubtitles] Login threw: {ex.Message}");
            _nextLoginRetryAt = DateTimeOffset.UtcNow.AddSeconds(15);
        }
        finally
        {
            _loginLock.Release();
        }

        return false;
    }

    private async Task<(OpenSubtitlesDownloadResult? Result, HttpStatusCode? StatusCode, int? RetryAfterSeconds)> TryDownloadBytesAsync(
        long fileId,
        CancellationToken ct)
    {
        var client = CreateClient(includeAuth: true);
        var url = $"{_baseUrl}/download";
        var payload = new { file_id = fileId };
        var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
        Console.WriteLine($"[OpenSubtitles] Requesting download link for fileId: {fileId}");

        var response = await client.PostAsync(url, content, ct);
        var body = await response.Content.ReadAsStringAsync(ct);

        if (!response.IsSuccessStatusCode)
        {
            Console.WriteLine($"[OpenSubtitles] Download failed: {(int)response.StatusCode} {response.ReasonPhrase} body={Truncate(body, 300)}");
            int? retryAfter = response.Headers.RetryAfter?.Delta is { } delta
                ? (int)delta.TotalSeconds
                : null;
            return (null, response.StatusCode, retryAfter);
        }

        using var doc = JsonDocument.Parse(body);
        if (!doc.RootElement.TryGetProperty("link", out var linkEl) || linkEl.ValueKind != JsonValueKind.String)
        {
            return (null, response.StatusCode, null);
        }

        var downloadLink = linkEl.GetString();
        if (string.IsNullOrEmpty(downloadLink))
        {
            return (null, response.StatusCode, null);
        }

        var remaining = doc.RootElement.TryGetProperty("remaining", out var remEl) && remEl.ValueKind == JsonValueKind.Number
            ? remEl.GetInt32()
            : (int?)null;
        var fileName = GetString(doc.RootElement, "file_name");

        Console.WriteLine($"[OpenSubtitles] Downloading file (remaining={remaining})");
        var fileClient = _httpClientFactory.CreateClient();
        fileClient.Timeout = TimeSpan.FromSeconds(25);
        fileClient.DefaultRequestHeaders.TryAddWithoutValidation("User-Agent", UserAgent);
        var bytes = await fileClient.GetByteArrayAsync(downloadLink, ct);
        Console.WriteLine($"[OpenSubtitles] Downloaded {bytes.Length} bytes");

        return (new OpenSubtitlesDownloadResult
        {
            Bytes = bytes,
            FileName = fileName,
            Remaining = remaining
        }, response.StatusCode, null);
    }

    private static HashSet<string> TokenizeRelease(string? release)
    {
        if (string.IsNullOrWhiteSpace(release))
        {
            return new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        }

        var ignored = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { "mp4", "mkv", "avi", "the", "and", "of" };
        return release
            .Split(new[] { '.', '_', ' ', '-', '[', ']', '(', ')' }, StringSplitOptions.RemoveEmptyEntries)
            .Where(t => t.Length >= 2 && !ignored.Contains(t))
            .ToHashSet(StringComparer.OrdinalIgnoreCase);
    }

    private static int ScoreReleaseOverlap(string? candidateRelease, HashSet<string> targetTokens)
    {
        if (targetTokens.Count == 0 || string.IsNullOrWhiteSpace(candidateRelease))
        {
            return 0;
        }

        var candidateTokens = TokenizeRelease(candidateRelease);
        return candidateTokens.Count(t => targetTokens.Contains(t));
    }

    private static string? GetString(JsonElement el, string prop) =>
        el.TryGetProperty(prop, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;

    private static bool GetBool(JsonElement el, string prop) =>
        el.TryGetProperty(prop, out var v) && v.ValueKind == JsonValueKind.True;

    private static int GetInt(JsonElement el, string prop) =>
        el.TryGetProperty(prop, out var v) && v.ValueKind == JsonValueKind.Number && v.TryGetInt32(out var n) ? n : 0;

    private static double GetDouble(JsonElement el, string prop) =>
        el.TryGetProperty(prop, out var v) && v.ValueKind == JsonValueKind.Number ? v.GetDouble() : 0;

    private static string Truncate(string s, int max) =>
        s.Length <= max ? s : s[..max];
}
