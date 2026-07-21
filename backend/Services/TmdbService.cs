using System.Net;
using System.Text.Json;
using Microsoft.Extensions.Options;
using ProjectFilms.Backend.Models;
using ProjectFilms.Backend.Options;

namespace ProjectFilms.Backend.Services;

public class TmdbService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly AppOptions _options;

    private const string BaseUrl = "https://api.themoviedb.org/3";
    private const string ImageBaseUrl = "https://image.tmdb.org/t/p";
    private const int MaxRetries = 3;

    public TmdbService(IHttpClientFactory httpClientFactory, IOptions<AppOptions> options)
    {
        _httpClientFactory = httpClientFactory;
        _options = options.Value;
    }

    private HttpClient Client => _httpClientFactory.CreateClient();

    private string ApiKey => _options.TmdbApiKey;

    private async Task<string?> SendWithRetryAsync(string url)
    {
        for (var attempt = 0; attempt <= MaxRetries; attempt++)
        {
            try
            {
                var response = await Client.GetAsync(url);
                if (response.StatusCode == (HttpStatusCode)429)
                {
                    if (attempt < MaxRetries)
                    {
                        var delay = TimeSpan.FromSeconds(Math.Pow(2, attempt));
                        await Task.Delay(delay);
                        continue;
                    }
                }

                if (!response.IsSuccessStatusCode)
                {
                    return null;
                }

                return await response.Content.ReadAsStringAsync();
            }
            catch
            {
                if (attempt < MaxRetries)
                {
                    await Task.Delay(TimeSpan.FromSeconds(Math.Pow(2, attempt)));
                    continue;
                }
                return null;
            }
        }

        return null;
    }

    public async Task<List<TmdbMovie>> SearchMovies(string query, int? year = null)
    {
        if (string.IsNullOrEmpty(query) || string.IsNullOrEmpty(ApiKey))
        {
            return new List<TmdbMovie>();
        }

        try
        {
            var url = $"{BaseUrl}/search/movie?api_key={ApiKey}&query={Uri.EscapeDataString(query)}&include_adult=false";
            if (year.HasValue)
            {
                url += $"&primary_release_year={year.Value}";
            }

            var content = await SendWithRetryAsync(url);
            if (string.IsNullOrEmpty(content))
            {
                return new List<TmdbMovie>();
            }

            var data = JsonSerializer.Deserialize<TmdbSearchResponse>(content,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            return data?.Results ?? new List<TmdbMovie>();
        }
        catch
        {
            return new List<TmdbMovie>();
        }
    }

    public async Task<TmdbMovie?> GetMovieDetails(int movieId)
    {
        if (string.IsNullOrEmpty(ApiKey))
        {
            return null;
        }

        try
        {
            var url = $"{BaseUrl}/movie/{movieId}?api_key={ApiKey}&append_to_response=credits";
            var content = await SendWithRetryAsync(url);
            if (string.IsNullOrEmpty(content))
            {
                return null;
            }

            return JsonSerializer.Deserialize<TmdbMovie>(content,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
        }
        catch
        {
            return null;
        }
    }

    public async Task<string?> GetDirector(int movieId)
    {
        if (string.IsNullOrEmpty(ApiKey) || movieId == 0)
        {
            return null;
        }

        try
        {
            var url = $"{BaseUrl}/movie/{movieId}/credits?api_key={ApiKey}";
            var content = await SendWithRetryAsync(url);
            if (string.IsNullOrEmpty(content))
            {
                return null;
            }

            var data = JsonSerializer.Deserialize<TmdbCrewResponse>(content,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            var director = data?.Crew.FirstOrDefault(c => c.Job == "Director");
            return director?.Name;
        }
        catch
        {
            return null;
        }
    }

    public string? GetImageUrl(string? path, string size = "w500")
    {
        if (string.IsNullOrEmpty(path))
        {
            return null;
        }

        return $"{ImageBaseUrl}/{size}{path}";
    }
}
