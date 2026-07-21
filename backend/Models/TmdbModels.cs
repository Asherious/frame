using System.Text.Json.Serialization;

namespace ProjectFilms.Backend.Models;

public class TmdbMovie
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string OriginalTitle { get; set; } = string.Empty;
    public string Overview { get; set; } = string.Empty;
    [JsonPropertyName("release_date")]
    public string ReleaseDate { get; set; } = string.Empty;
    [JsonPropertyName("poster_path")]
    public string? PosterPath { get; set; }
    [JsonPropertyName("backdrop_path")]
    public string? BackdropPath { get; set; }
    public TmdbCredits? Credits { get; set; }
    public List<int>? GenreIds { get; set; }
    public List<TmdbGenre>? Genres { get; set; }
    public int? Runtime { get; set; }
}

public class TmdbCredits
{
    public List<TmdbCrewMember> Crew { get; set; } = new();
    public List<TmdbCastMember> Cast { get; set; } = new();
}

public class TmdbCastMember
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Character { get; set; } = string.Empty;
    [JsonPropertyName("profile_path")]
    public string? ProfilePath { get; set; }
}

public class TmdbGenre
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
}

public class TmdbCrewMember
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Job { get; set; } = string.Empty;
}

public class TmdbSearchResponse
{
    public int Page { get; set; }
    public List<TmdbMovie> Results { get; set; } = new();
    [JsonPropertyName("total_pages")]
    public int TotalPages { get; set; }
    [JsonPropertyName("total_results")]
    public int TotalResults { get; set; }
}

public class TmdbCrewResponse
{
    public List<TmdbCrewMember> Crew { get; set; } = new();
}
