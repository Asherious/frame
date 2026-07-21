namespace ProjectFilms.Backend.Models;

public class OpenSubtitlesSearchResult
{
    public List<SubtitleAttribute>? Data { get; set; }
}

public class SubtitleAttribute
{
    public string? Id { get; set; }
    public string? Type { get; set; }
    public SubtitleInfo? Attributes { get; set; }
}

public class SubtitleInfo
{
    public string? SubtitleId { get; set; }
    public string? Language { get; set; }
    public string? Release { get; set; }
}

public class OpenSubtitlesLoginRequest
{
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}
