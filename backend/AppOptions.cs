namespace ProjectFilms.Backend.Options;

public class AppOptions
{
    public int Port { get; set; } = 3001;
    public string TmdbApiKey { get; set; } = "5ab8a19de48ba068d13dd05d95e40b97";
    public string OpenSubtitlesApiKey { get; set; } = string.Empty;
    public string OpenSubtitlesUsername { get; set; } = string.Empty;
    public string OpenSubtitlesPassword { get; set; } = string.Empty;
}
