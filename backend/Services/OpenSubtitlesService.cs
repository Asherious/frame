using System.Collections.Concurrent;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Options;
using ProjectFilms.Backend.Models;
using ProjectFilms.Backend.Options;

namespace ProjectFilms.Backend.Services;

public class OpenSubtitlesService
{
    private readonly string _apiKey = string.Empty;
    private readonly string _username = string.Empty;
    private readonly string _password = string.Empty;
    private readonly string _userAgent = "ProjectFilms/1.0";
    private readonly IHttpClientFactory _httpClientFactory;
    private string? _token;
    private bool _loginAttempted;
    private static readonly ConcurrentDictionary<string, string> _downloadCache = new();

    public OpenSubtitlesService(IHttpClientFactory httpClientFactory, IOptions<AppOptions> options)
    {
        _httpClientFactory = httpClientFactory;
        _apiKey = options.Value.OpenSubtitlesApiKey ?? "";
        _username = options.Value.OpenSubtitlesUsername ?? "";
        _password = options.Value.OpenSubtitlesPassword ?? "";
    }

    public async Task<string?> SearchSubtitleAsync(string query, string language = "en", CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(_apiKey))
        {
            Console.WriteLine("[OpenSubtitles] Missing API key");
            return null;
        }

        var client = _httpClientFactory.CreateClient();
        client.DefaultRequestHeaders.Add("Api-Key", _apiKey);
        client.DefaultRequestHeaders.Add("User-Agent", _userAgent);

        var url = $"https://api.opensubtitles.com/api/v1/subtitles?query={Uri.EscapeDataString(query)}&languages={language}";
        Console.WriteLine($"[OpenSubtitles] Searching: {url}");
        var response = await client.GetAsync(url, ct);
        if (!response.IsSuccessStatusCode)
        {
            var body = await response.Content.ReadAsStringAsync(ct);
            Console.WriteLine($"[OpenSubtitles] Search failed: {(int)response.StatusCode} {response.ReasonPhrase} body={body}");
            return null;
        }

        var json = await response.Content.ReadAsStringAsync(ct);
        Console.WriteLine($"[OpenSubtitles] Search response: {json.Substring(0, Math.Min(500, json.Length))}");
        
        using var doc = JsonDocument.Parse(json);
        if (!doc.RootElement.TryGetProperty("data", out var dataElement) || dataElement.GetArrayLength() == 0)
        {
            Console.WriteLine("[OpenSubtitles] No data in response");
            return null;
        }

        var first = dataElement[0];
        string? fileId = null;

        if (first.TryGetProperty("attributes", out var attributesElement))
        {
            if (attributesElement.TryGetProperty("files", out var filesElement) &&
                filesElement.ValueKind == JsonValueKind.Array &&
                filesElement.GetArrayLength() > 0 &&
                filesElement[0].TryGetProperty("file_id", out var fileIdElement))
            {
                fileId = fileIdElement.ValueKind == JsonValueKind.Number
                    ? fileIdElement.GetInt64().ToString()
                    : fileIdElement.GetString();
            }
            else if (attributesElement.TryGetProperty("subtitle_id", out var subtitleIdElement))
            {
                fileId = subtitleIdElement.GetString();
            }
        }

        if (string.IsNullOrEmpty(fileId) && first.TryGetProperty("id", out var idElement))
        {
            fileId = idElement.GetString();
        }

        Console.WriteLine($"[OpenSubtitles] Found fileId: {fileId}");
        return fileId;
    }

    public async Task<string?> DownloadSubtitleAsync(string fileId, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(_apiKey) || string.IsNullOrEmpty(fileId))
        {
            Console.WriteLine("[OpenSubtitles] Missing API key or fileId");
            return null;
        }

        if (!await EnsureLoggedInAsync(ct))
        {
            Console.WriteLine("[OpenSubtitles] Not authenticated; downloads require a logged-in account");
            return null;
        }

        if (_downloadCache.TryGetValue(fileId, out var cached))
        {
            Console.WriteLine($"[OpenSubtitles] Cache hit for fileId: {fileId}");
            return cached;
        }

        const int maxAttempts = 4;
        for (var attempt = 1; attempt <= maxAttempts; attempt++)
        {
            try
            {
                var (subtitle, retryable, retryAfter) = await TryDownloadAsync(fileId, ct);
                if (subtitle != null)
                {
                    _downloadCache[fileId] = subtitle;
                    return subtitle;
                }

                if (!retryable)
                {
                    Console.WriteLine("[OpenSubtitles] Download failed with a permanent error; not retrying");
                    return null;
                }

                if (attempt < maxAttempts)
                {
                    var delay = retryAfter ?? Math.Min(30, attempt * attempt * 3);
                    Console.WriteLine($"[OpenSubtitles] Transient upstream error (429/5xx); retrying in {delay}s (attempt {attempt}/{maxAttempts})...");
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

        Console.WriteLine("[OpenSubtitles] Download failed after retries (upstream may be temporarily unavailable)");
        return null;
    }

    private async Task<bool> EnsureLoggedInAsync(CancellationToken ct)
    {
        if (!string.IsNullOrEmpty(_token))
        {
            return true;
        }

        if (_loginAttempted || string.IsNullOrWhiteSpace(_username) || string.IsNullOrWhiteSpace(_password))
        {
            return false;
        }

        _loginAttempted = true;

        try
        {
            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Add("Api-Key", _apiKey);
            client.DefaultRequestHeaders.Add("User-Agent", _userAgent);

            var url = "https://api.opensubtitles.com/api/v1/login";
            var payload = new { username = _username, password = _password };
            var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
            var response = await client.PostAsync(url, content, ct);
            if (!response.IsSuccessStatusCode)
            {
                var body = await response.Content.ReadAsStringAsync(ct);
                Console.WriteLine($"[OpenSubtitles] Login failed: {(int)response.StatusCode} {response.ReasonPhrase} body={body}");
                return false;
            }

            var json = await response.Content.ReadAsStringAsync(ct);
            using var doc = JsonDocument.Parse(json);
            if (doc.RootElement.TryGetProperty("token", out var tokenElement))
            {
                _token = tokenElement.GetString();
                Console.WriteLine("[OpenSubtitles] Logged in successfully");
                return !string.IsNullOrEmpty(_token);
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[OpenSubtitles] Login threw: {ex.Message}");
        }

        return false;
    }

    private async Task<(string? Subtitle, bool Retryable, int? RetryAfterSeconds)> TryDownloadAsync(string fileId, CancellationToken ct = default)
    {
        var client = _httpClientFactory.CreateClient();
        client.DefaultRequestHeaders.Add("Api-Key", _apiKey);
        client.DefaultRequestHeaders.Add("User-Agent", _userAgent);

        if (!string.IsNullOrEmpty(_token))
        {
            client.DefaultRequestHeaders.Add("Authorization", $"Bearer {_token}");
        }

        var url = "https://api.opensubtitles.com/api/v1/download";
        var payload = new { file_id = fileId };
        var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
        Console.WriteLine($"[OpenSubtitles] Downloading fileId: {fileId}");
        var response = await client.PostAsync(url, content, ct);
        if (!response.IsSuccessStatusCode)
        {
            var body = await response.Content.ReadAsStringAsync(ct);
            Console.WriteLine($"[OpenSubtitles] Download failed: {(int)response.StatusCode} {response.ReasonPhrase} body={body}");

            var status = (int)response.StatusCode;
            var retryable = status == 429 || status >= 500;
            int? retryAfter = response.Headers.RetryAfter?.Delta is { } delta
                ? (int)delta.TotalSeconds
                : null;

            return (null, retryable, retryAfter);
        }

        var json = await response.Content.ReadAsStringAsync(ct);
        Console.WriteLine($"[OpenSubtitles] Download response: {json.Substring(0, Math.Min(500, json.Length))}");
        using var doc = JsonDocument.Parse(json);
        if (doc.RootElement.TryGetProperty("link", out var linkElement))
        {
            var downloadLink = linkElement.GetString();
            if (!string.IsNullOrEmpty(downloadLink))
            {
                Console.WriteLine($"[OpenSubtitles] Downloading from: {downloadLink}");
                var subtitleContent = await client.GetStringAsync(downloadLink, ct);
                Console.WriteLine($"[OpenSubtitles] Downloaded {subtitleContent.Length} chars");
                return (subtitleContent, false, null);
            }
        }

        return (null, false, null);
    }

    public async Task<string?> GetSubtitleAsync(string query, string language = "en", CancellationToken ct = default)
    {
        var fileId = await SearchSubtitleAsync(query, language, ct);
        if (string.IsNullOrEmpty(fileId))
        {
            return null;
        }

        return await DownloadSubtitleAsync(fileId, ct);
    }
}
