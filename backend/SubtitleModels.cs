namespace Frame.Backend.Models;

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

public class SubtitleLanguageDto
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
}

public class SubtitleTrackDto
{
    public string Id { get; set; } = string.Empty;
    public string Source { get; set; } = string.Empty; // "local" | "opensubtitles"
    public string Label { get; set; } = string.Empty;
    public string Language { get; set; } = "en";
    public string LanguageName { get; set; } = "English";
    public string FileName { get; set; } = string.Empty;
    public string Release { get; set; } = string.Empty;
    public string Format { get; set; } = "srt";
    public bool HearingImpaired { get; set; }
    public bool Forced { get; set; }
    public bool MovieHashMatch { get; set; }
    public int DownloadCount { get; set; }
    public double Ratings { get; set; }
    public string? Uploader { get; set; }
    public bool AiTranslated { get; set; }
    public bool MachineTranslated { get; set; }
    public double? Fps { get; set; }
    public long? FileId { get; set; }
    public bool SavedBesideMovie { get; set; }
}

public class SubtitleSearchResponse
{
    public List<SubtitleTrackDto> Results { get; set; } = new();
    public string? MovieHash { get; set; }
    public int? TotalCount { get; set; }
    public string? Error { get; set; }
}

public class LocalSubtitlesResponse
{
    public List<SubtitleTrackDto> Subtitles { get; set; } = new();
    public string? MovieHash { get; set; }
}

public class SubtitleFetchRequest
{
    public string FileId { get; set; } = string.Empty;
    public string MovieId { get; set; } = string.Empty;
    public string Folder { get; set; } = string.Empty;
    public string Language { get; set; } = "en";
    public bool HearingImpaired { get; set; }
    public bool Forced { get; set; }
    public string? FileName { get; set; }
}

public class SubtitleFetchResponse
{
    public SubtitleTrackDto Track { get; set; } = new();
    public int? RemainingDownloads { get; set; }
}

public class SubtitleDownloadRequest
{
    public string FileId { get; set; } = string.Empty;
    public string? Language { get; set; }
    public string? MovieId { get; set; }
    public string? Folder { get; set; }
    public bool HearingImpaired { get; set; }
    public bool Forced { get; set; }
}

public class OpenSubtitlesDownloadResult
{
    public byte[] Bytes { get; set; } = Array.Empty<byte>();
    public string? FileName { get; set; }
    public int? Remaining { get; set; }
}
