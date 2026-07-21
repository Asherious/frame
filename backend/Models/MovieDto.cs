namespace ProjectFilms.Backend.Models;

public class MovieDto
{
    public string Id { get; set; } = string.Empty;
    public string FilePath { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public int? Year { get; set; }
    public int? TmdbId { get; set; }
    public string Overview { get; set; } = string.Empty;
    public string? PosterUrl { get; set; }
    public string? BackdropUrl { get; set; }
    public double? VoteAverage { get; set; }
    public string? ReleaseDate { get; set; }
    public string? Director { get; set; }
    public List<string>? Genres { get; set; }
    public int? Runtime { get; set; }
    public List<CastMember>? Cast { get; set; }
}

public class MovieListItemDto
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public int? Year { get; set; }
    public string? PosterUrl { get; set; }
}

public class CastMember
{
    public string Name { get; set; } = string.Empty;
    public string Character { get; set; } = string.Empty;
    public string? ProfileUrl { get; set; }
}
