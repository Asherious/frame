using System.Buffers.Binary;
using System.Text;
using System.Text.RegularExpressions;
using Frame.Backend.Models;
using Frame.Backend.Utils;

namespace Frame.Backend.Services;

public class LocalSubtitleService
{
    private static readonly HashSet<string> SubtitleExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".srt", ".vtt"
    };

    private static readonly string[] SubtitleSubfolders = { "Subs", "Subtitles", "sub", "subs" };

    private static readonly Regex SrtTimestampRegex = new(
        @"(\d{1,2}:\d{2}:\d{2}),(\d{1,3})(\s*-->\s*)(\d{1,2}:\d{2}:\d{2}),(\d{1,3})",
        RegexOptions.Compiled);

    private static readonly Regex LeadingIndexRegex = new(@"^\d+_", RegexOptions.Compiled);

    private static readonly Regex AssOverrideTagRegex = new(@"\{\\[^}]*\}", RegexOptions.Compiled);

    private static readonly string FallbackCacheRoot = Path.Combine(AppContext.BaseDirectory, "subtitles-cache");

    public static readonly List<SubtitleLanguageDto> SupportedLanguages = new()
    {
        new() { Code = "en", Name = "English" },
        new() { Code = "el", Name = "Greek" },
        new() { Code = "es", Name = "Spanish" },
        new() { Code = "fr", Name = "French" },
        new() { Code = "de", Name = "German" },
        new() { Code = "it", Name = "Italian" },
        new() { Code = "pt-pt", Name = "Portuguese (PT)" },
        new() { Code = "pt-br", Name = "Portuguese (BR)" },
        new() { Code = "nl", Name = "Dutch" },
        new() { Code = "pl", Name = "Polish" },
        new() { Code = "ru", Name = "Russian" },
        new() { Code = "uk", Name = "Ukrainian" },
        new() { Code = "tr", Name = "Turkish" },
        new() { Code = "ar", Name = "Arabic" },
        new() { Code = "he", Name = "Hebrew" },
        new() { Code = "hi", Name = "Hindi" },
        new() { Code = "ja", Name = "Japanese" },
        new() { Code = "ko", Name = "Korean" },
        new() { Code = "zh-cn", Name = "Chinese (Simplified)" },
        new() { Code = "zh-tw", Name = "Chinese (Traditional)" },
        new() { Code = "sv", Name = "Swedish" },
        new() { Code = "no", Name = "Norwegian" },
        new() { Code = "da", Name = "Danish" },
        new() { Code = "fi", Name = "Finnish" },
        new() { Code = "cs", Name = "Czech" },
        new() { Code = "hu", Name = "Hungarian" },
        new() { Code = "ro", Name = "Romanian" },
        new() { Code = "bg", Name = "Bulgarian" },
        new() { Code = "hr", Name = "Croatian" },
        new() { Code = "sr", Name = "Serbian" },
    };

    private static readonly Dictionary<string, (string Code, string Name)> LanguageMap = BuildLanguageMap();

    private static Dictionary<string, (string Code, string Name)> BuildLanguageMap()
    {
        var map = new Dictionary<string, (string, string)>(StringComparer.OrdinalIgnoreCase);

        void Add(string code, string name, params string[] aliases)
        {
            map[code] = (code, name);
            map[name] = (code, name);
            foreach (var alias in aliases)
            {
                map[alias] = (code, name);
            }
        }

        Add("en", "English", "eng", "en-us", "en-gb", "english");
        Add("el", "Greek", "ell", "gre", "greek", "ελληνικά");
        Add("es", "Spanish", "spa", "es-es", "es-la", "spanish", "espanol");
        Add("fr", "French", "fre", "fra", "french", "francais");
        Add("de", "German", "ger", "deu", "german", "deutsch");
        Add("it", "Italian", "ita", "italian", "italiano");
        Add("pt-pt", "Portuguese (PT)", "pt", "por", "portuguese", "pt-pt");
        Add("pt-br", "Portuguese (BR)", "pob", "pb", "pt-br", "brazilian");
        Add("nl", "Dutch", "dut", "nld", "dutch", "nederlands");
        Add("pl", "Polish", "pol", "polish");
        Add("ru", "Russian", "rus", "russian");
        Add("uk", "Ukrainian", "ukr", "ukrainian");
        Add("tr", "Turkish", "tur", "turkish");
        Add("ar", "Arabic", "ara", "arabic");
        Add("he", "Hebrew", "heb", "hebrew");
        Add("hi", "Hindi", "hin", "hindi");
        Add("ja", "Japanese", "jpn", "japanese");
        Add("ko", "Korean", "kor", "korean");
        Add("zh-cn", "Chinese (Simplified)", "zh", "chi", "zho", "chs", "chinese", "zh-cn", "zh-hans");
        Add("zh-tw", "Chinese (Traditional)", "cht", "zh-tw", "zh-hant");
        Add("sv", "Swedish", "swe", "swedish");
        Add("no", "Norwegian", "nor", "nob", "nno", "norwegian");
        Add("da", "Danish", "dan", "danish");
        Add("fi", "Finnish", "fin", "finnish");
        Add("cs", "Czech", "cze", "ces", "czech");
        Add("hu", "Hungarian", "hun", "hungarian");
        Add("ro", "Romanian", "rum", "ron", "romanian");
        Add("bg", "Bulgarian", "bul", "bulgarian");
        Add("hr", "Croatian", "hrv", "croatian");
        Add("sr", "Serbian", "srp", "scc", "serbian");

        return map;
    }

    public static (string Code, string Name) NormalizeLanguage(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return ("en", "English");
        }

        var trimmed = raw.Trim().ToLowerInvariant().Replace('_', '-');
        if (LanguageMap.TryGetValue(trimmed, out var match))
        {
            return match;
        }

        var primary = trimmed.Split('-')[0];
        if (LanguageMap.TryGetValue(primary, out match))
        {
            return match;
        }

        return (trimmed, raw.Trim());
    }

    /// <summary>
    /// Computes the standard 64-bit OpenSubtitles moviehash (file size + sum of first 64KB and last 64KB).
    /// </summary>
    public string? ComputeMovieHash(string filePath)
    {
        const int chunkSize = 65536;
        try
        {
            var info = new FileInfo(filePath);
            if (!info.Exists || info.Length < chunkSize * 2)
            {
                return null;
            }

            ulong hash = (ulong)info.Length;
            var buffer = new byte[chunkSize];

            using var stream = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);

            ReadExactly(stream, buffer);
            hash = unchecked(hash + SumUInt64LittleEndian(buffer));

            stream.Seek(-chunkSize, SeekOrigin.End);
            ReadExactly(stream, buffer);
            hash = unchecked(hash + SumUInt64LittleEndian(buffer));

            return hash.ToString("x16");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[LocalSubtitles] MovieHash failed for {filePath}: {ex.Message}");
            return null;
        }
    }

    private static void ReadExactly(Stream stream, byte[] buffer)
    {
        var offset = 0;
        while (offset < buffer.Length)
        {
            var read = stream.Read(buffer, offset, buffer.Length - offset);
            if (read == 0)
            {
                break;
            }
            offset += read;
        }
    }

    private static ulong SumUInt64LittleEndian(byte[] buffer)
    {
        ulong sum = 0;
        for (var i = 0; i <= buffer.Length - 8; i += 8)
        {
            sum = unchecked(sum + BinaryPrimitives.ReadUInt64LittleEndian(buffer.AsSpan(i, 8)));
        }
        return sum;
    }

    public List<SubtitleTrackDto> GetLocalSubtitles(string movieId, string movieFilePath)
    {
        var results = new List<SubtitleTrackDto>();
        var seenPaths = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        var movieDir = Path.GetDirectoryName(movieFilePath);
        var movieBaseName = Path.GetFileNameWithoutExtension(movieFilePath);

        if (!string.IsNullOrEmpty(movieDir) && Directory.Exists(movieDir))
        {
            // 1. Same directory as movie
            try
            {
                foreach (var file in Directory.EnumerateFiles(movieDir))
                {
                    if (!IsSubtitleFile(file))
                    {
                        continue;
                    }

                    var subBase = Path.GetFileNameWithoutExtension(file);
                    if (subBase.Equals(movieBaseName, StringComparison.OrdinalIgnoreCase) ||
                        subBase.StartsWith(movieBaseName + ".", StringComparison.OrdinalIgnoreCase) ||
                        subBase.StartsWith(movieBaseName + "_", StringComparison.OrdinalIgnoreCase) ||
                        subBase.StartsWith(movieBaseName + " ", StringComparison.OrdinalIgnoreCase))
                    {
                        var suffix = subBase.Length > movieBaseName.Length
                            ? subBase[movieBaseName.Length..].TrimStart('.', '_', ' ', '-')
                            : string.Empty;

                        if (seenPaths.Add(Path.GetFullPath(file)))
                        {
                            results.Add(BuildLocalTrack(file, suffix, savedBesideMovie: true));
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[LocalSubtitles] Error scanning {movieDir}: {ex.Message}");
            }

            // 2. Common subtitle subfolders (Subs, Subtitles, etc.)
            var dedicatedFolder = IsDedicatedMovieFolder(movieDir, movieFilePath);
            foreach (var subDirName in SubtitleSubfolders)
            {
                var subDir = Path.Combine(movieDir, subDirName);
                if (!Directory.Exists(subDir))
                {
                    continue;
                }

                ScanSubfolder(subDir, movieBaseName, dedicatedFolder, seenPaths, results);

                // Handle nested Subs/<MovieName>/English.srt layouts common in releases
                try
                {
                    foreach (var nestedDir in Directory.EnumerateDirectories(subDir))
                    {
                        var nestedName = Path.GetFileName(nestedDir);
                        if (dedicatedFolder || nestedName.Equals(movieBaseName, StringComparison.OrdinalIgnoreCase))
                        {
                            ScanSubfolder(nestedDir, movieBaseName, dedicatedFolder: true, seenPaths, results);
                        }
                    }
                }
                catch
                {
                }
            }
        }

        // 3. Fallback cache directory (used when movie directory is read-only)
        var cacheDir = GetCacheDir(movieId);
        if (Directory.Exists(cacheDir))
        {
            try
            {
                foreach (var file in Directory.EnumerateFiles(cacheDir))
                {
                    if (!IsSubtitleFile(file))
                    {
                        continue;
                    }

                    var subBase = Path.GetFileNameWithoutExtension(file);
                    var suffix = subBase.StartsWith(movieBaseName + ".", StringComparison.OrdinalIgnoreCase)
                        ? subBase[(movieBaseName.Length + 1)..]
                        : subBase;

                    if (seenPaths.Add(Path.GetFullPath(file)))
                    {
                        results.Add(BuildLocalTrack(file, suffix, savedBesideMovie: false));
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[LocalSubtitles] Error scanning cache dir {cacheDir}: {ex.Message}");
            }
        }

        return results
            .OrderByDescending(t => t.SavedBesideMovie)
            .ThenBy(t => t.LanguageName, StringComparer.OrdinalIgnoreCase)
            .ThenBy(t => t.Forced)
            .ThenBy(t => t.HearingImpaired)
            .ThenBy(t => t.FileName, StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    private static void ScanSubfolder(
        string subDir,
        string movieBaseName,
        bool dedicatedFolder,
        HashSet<string> seenPaths,
        List<SubtitleTrackDto> results)
    {
        try
        {
            foreach (var file in Directory.EnumerateFiles(subDir))
            {
                if (!IsSubtitleFile(file))
                {
                    continue;
                }

                var subBase = Path.GetFileNameWithoutExtension(file);
                var matchesMovie = subBase.Equals(movieBaseName, StringComparison.OrdinalIgnoreCase) ||
                                   subBase.StartsWith(movieBaseName + ".", StringComparison.OrdinalIgnoreCase);

                if (!dedicatedFolder && !matchesMovie)
                {
                    continue;
                }

                var suffix = matchesMovie && subBase.Length > movieBaseName.Length
                    ? subBase[movieBaseName.Length..].TrimStart('.', '_', ' ', '-')
                    : LeadingIndexRegex.Replace(subBase, string.Empty);

                if (seenPaths.Add(Path.GetFullPath(file)))
                {
                    results.Add(BuildLocalTrack(file, suffix, savedBesideMovie: true));
                }
            }
        }
        catch
        {
        }
    }

    private static bool IsDedicatedMovieFolder(string movieDir, string movieFilePath)
    {
        try
        {
            var videoExts = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            {
                ".mp4", ".mkv", ".avi", ".mov", ".wmv", ".flv", ".webm", ".m4v", ".mpg", ".mpeg", ".vob"
            };
            var videoCount = Directory.EnumerateFiles(movieDir)
                .Count(f => videoExts.Contains(Path.GetExtension(f)));
            return videoCount <= 1;
        }
        catch
        {
            return false;
        }
    }

    private static bool IsSubtitleFile(string path) =>
        SubtitleExtensions.Contains(Path.GetExtension(path));

    private static SubtitleTrackDto BuildLocalTrack(string filePath, string suffix, bool savedBesideMovie)
    {
        var (langCode, langName, hi, forced) = ParseSuffix(suffix);
        var fileName = Path.GetFileName(filePath);
        var ext = Path.GetExtension(filePath).TrimStart('.').ToLowerInvariant();
        var label = BuildLabel(langName, hi, forced);

        return new SubtitleTrackDto
        {
            Id = Base64Url.Encode(Path.GetFullPath(filePath)),
            Source = "local",
            Label = label,
            Language = langCode,
            LanguageName = langName,
            FileName = fileName,
            Release = Path.GetFileNameWithoutExtension(filePath),
            Format = ext,
            HearingImpaired = hi,
            Forced = forced,
            MovieHashMatch = false,
            SavedBesideMovie = savedBesideMovie
        };
    }

    private static (string Code, string Name, bool HearingImpaired, bool Forced) ParseSuffix(string suffix)
    {
        if (string.IsNullOrWhiteSpace(suffix))
        {
            return ("und", "Unknown", false, false);
        }

        var tokens = suffix
            .Split(new[] { '.', '_', ' ', '-', '(', ')', '[', ']' }, StringSplitOptions.RemoveEmptyEntries);

        var hi = false;
        var forced = false;
        string? langCode = null;
        string? langName = null;

        // Check two-token language codes like pt-br, pt-pt, zh-cn, zh-tw
        var normalizedSuffix = suffix.ToLowerInvariant().Replace('_', '-');
        foreach (var candidate in new[] { "pt-br", "pt-pt", "zh-cn", "zh-tw", "en-us", "en-gb", "es-es", "es-la" })
        {
            if (normalizedSuffix.Contains(candidate, StringComparison.Ordinal))
            {
                var norm = NormalizeLanguage(candidate);
                langCode = norm.Code;
                langName = norm.Name;
                break;
            }
        }

        foreach (var rawToken in tokens)
        {
            var token = rawToken.ToLowerInvariant();
            if (token is "hi" or "sdh" or "cc")
            {
                hi = true;
                continue;
            }

            if (token == "forced")
            {
                forced = true;
                continue;
            }

            if (langCode == null && LanguageMap.TryGetValue(token, out var match))
            {
                langCode = match.Code;
                langName = match.Name;
            }
        }

        if (langCode == null || langName == null)
        {
            return ("und", "Unknown", hi, forced);
        }

        return (langCode, langName, hi, forced);
    }

    public static string BuildLabel(string langName, bool hi, bool forced)
    {
        var parts = new List<string>();
        if (hi) parts.Add("HI");
        if (forced) parts.Add("Forced");
        return parts.Count > 0 ? $"{langName} ({string.Join(", ", parts)})" : langName;
    }

    public async Task<SubtitleTrackDto> SaveSubtitleAsync(
        string movieId,
        string movieFilePath,
        byte[] rawBytes,
        string? language,
        bool hearingImpaired,
        bool forced,
        CancellationToken ct = default)
    {
        var (langCode, langName) = NormalizeLanguage(language);
        var decoded = DecodeSubtitleBytes(rawBytes, langCode);

        var movieDir = Path.GetDirectoryName(movieFilePath);
        var movieBaseName = Path.GetFileNameWithoutExtension(movieFilePath);

        var suffixParts = new List<string> { langCode };
        if (hearingImpaired) suffixParts.Add("hi");
        if (forced) suffixParts.Add("forced");
        var suffix = string.Join('.', suffixParts);
        var fileName = $"{movieBaseName}.{suffix}.srt";

        string targetPath;
        var savedBesideMovie = false;

        if (!string.IsNullOrEmpty(movieDir) && Directory.Exists(movieDir))
        {
            var sidecarPath = Path.Combine(movieDir, fileName);
            try
            {
                await File.WriteAllTextAsync(sidecarPath, decoded, new UTF8Encoding(encoderShouldEmitUTF8Identifier: false), ct);
                targetPath = Path.GetFullPath(sidecarPath);
                savedBesideMovie = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[LocalSubtitles] Cannot write beside movie ({ex.Message}); using cache dir");
                targetPath = await WriteToFallbackCacheAsync(movieId, fileName, decoded, ct);
            }
        }
        else
        {
            targetPath = await WriteToFallbackCacheAsync(movieId, fileName, decoded, ct);
        }

        Console.WriteLine($"[LocalSubtitles] Saved subtitle to {targetPath}");
        return BuildLocalTrack(targetPath, suffix, savedBesideMovie);
    }

    private static async Task<string> WriteToFallbackCacheAsync(string movieId, string fileName, string content, CancellationToken ct)
    {
        var cacheDir = GetCacheDir(movieId);
        Directory.CreateDirectory(cacheDir);
        var cachePath = Path.Combine(cacheDir, fileName);
        await File.WriteAllTextAsync(cachePath, content, new UTF8Encoding(encoderShouldEmitUTF8Identifier: false), ct);
        return Path.GetFullPath(cachePath);
    }

    private static string GetCacheDir(string movieId)
    {
        var safeId = Regex.Replace(movieId, @"[^a-zA-Z0-9_-]", "_");
        return Path.Combine(FallbackCacheRoot, safeId);
    }

    public string? ResolveSafeLocalPath(string subtitleId, string? libraryFolder)
    {
        string decodedPath;
        try
        {
            decodedPath = Path.GetFullPath(Base64Url.Decode(subtitleId));
        }
        catch
        {
            return null;
        }

        if (!IsSubtitleFile(decodedPath) || !File.Exists(decodedPath))
        {
            return null;
        }

        var inCache = IsWithinDirectory(decodedPath, FallbackCacheRoot);
        var inLibrary = !string.IsNullOrWhiteSpace(libraryFolder) && IsWithinDirectory(decodedPath, libraryFolder);

        if (!inCache && !inLibrary)
        {
            Console.WriteLine($"[LocalSubtitles] Blocked access outside library/cache: {decodedPath}");
            return null;
        }

        return decodedPath;
    }

    private static bool IsWithinDirectory(string filePath, string dirPath)
    {
        try
        {
            var fullFile = Path.GetFullPath(filePath);
            var fullDir = Path.GetFullPath(dirPath).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar)
                          + Path.DirectorySeparatorChar;
            return fullFile.StartsWith(fullDir, StringComparison.OrdinalIgnoreCase);
        }
        catch
        {
            return false;
        }
    }

    public async Task<string> ReadAsVttAsync(string filePath, CancellationToken ct = default)
    {
        var bytes = await File.ReadAllBytesAsync(filePath, ct);
        var baseName = Path.GetFileNameWithoutExtension(filePath);
        var (langCode, _, _, _) = ParseSuffix(baseName);
        var text = DecodeSubtitleBytes(bytes, langCode);
        return ConvertToVtt(text);
    }

    public static string ConvertToVtt(string raw, string? languageHint = null)
    {
        if (string.IsNullOrEmpty(raw))
        {
            return "WEBVTT\n\n";
        }

        var normalized = raw
            .TrimStart('\uFEFF')
            .Replace("\r\n", "\n")
            .Replace('\r', '\n');

        if (normalized.StartsWith("WEBVTT", StringComparison.Ordinal))
        {
            return normalized;
        }

        var sb = new StringBuilder(normalized.Length + 32);
        sb.Append("WEBVTT\n\n");

        var lines = normalized.Split('\n');
        foreach (var line in lines)
        {
            if (line.Contains("-->", StringComparison.Ordinal))
            {
                var converted = SrtTimestampRegex.Replace(line, m =>
                    $"{NormalizeTimestamp(m.Groups[1].Value)}.{m.Groups[2].Value.PadRight(3, '0')}" +
                    $"{m.Groups[3].Value}" +
                    $"{NormalizeTimestamp(m.Groups[4].Value)}.{m.Groups[5].Value.PadRight(3, '0')}");
                sb.Append(converted).Append('\n');
            }
            else
            {
                var cleaned = AssOverrideTagRegex.Replace(line, string.Empty);
                sb.Append(cleaned).Append('\n');
            }
        }

        return sb.ToString();
    }

    private static string NormalizeTimestamp(string hms)
    {
        var parts = hms.Split(':');
        return parts.Length == 3
            ? $"{parts[0].PadLeft(2, '0')}:{parts[1].PadLeft(2, '0')}:{parts[2].PadLeft(2, '0')}"
            : hms;
    }

    public static string DecodeSubtitleBytes(byte[] bytes, string? languageHint = null)
    {
        if (bytes.Length == 0)
        {
            return string.Empty;
        }

        // BOM checks
        if (bytes.Length >= 3 && bytes[0] == 0xEF && bytes[1] == 0xBB && bytes[2] == 0xBF)
        {
            return Encoding.UTF8.GetString(bytes, 3, bytes.Length - 3);
        }

        if (bytes.Length >= 2 && bytes[0] == 0xFF && bytes[1] == 0xFE)
        {
            return Encoding.Unicode.GetString(bytes, 2, bytes.Length - 2);
        }

        if (bytes.Length >= 2 && bytes[0] == 0xFE && bytes[1] == 0xFF)
        {
            return Encoding.BigEndianUnicode.GetString(bytes, 2, bytes.Length - 2);
        }

        // Strict UTF-8 check
        try
        {
            var strictUtf8 = new UTF8Encoding(encoderShouldEmitUTF8Identifier: false, throwOnInvalidBytes: true);
            return strictUtf8.GetString(bytes);
        }
        catch (DecoderFallbackException)
        {
            // Legacy ANSI subtitle encodings (very common for Greek .srt files)
            var lang = (languageHint ?? string.Empty).ToLowerInvariant();
            if (lang is "el" or "ell" or "gre" or "greek")
            {
                return DecodeSingleByte(bytes, Windows1253High);
            }

            return DecodeSingleByte(bytes, Windows1252High);
        }
    }

    private static string DecodeSingleByte(byte[] bytes, char[] highMap)
    {
        var chars = new char[bytes.Length];
        for (var i = 0; i < bytes.Length; i++)
        {
            var b = bytes[i];
            chars[i] = b < 0x80 ? (char)b : highMap[b - 0x80];
        }
        return new string(chars);
    }

    // Unicode mapping for Windows-1253 (ANSI Greek) bytes 0x80..0xFF
    private static readonly char[] Windows1253High =
    {
        // 0x80 - 0x8F
        '\u20AC', '\uFFFD', '\u201A', '\u0192', '\u201E', '\u2026', '\u2020', '\u2021',
        '\uFFFD', '\u2030', '\uFFFD', '\u2039', '\uFFFD', '\uFFFD', '\uFFFD', '\uFFFD',
        // 0x90 - 0x9F
        '\uFFFD', '\u2018', '\u2019', '\u201C', '\u201D', '\u2022', '\u2013', '\u2014',
        '\uFFFD', '\u2122', '\uFFFD', '\u203A', '\uFFFD', '\uFFFD', '\uFFFD', '\uFFFD',
        // 0xA0 - 0xAF
        '\u00A0', '\u0385', '\u0386', '\u00A3', '\u00A4', '\u00A5', '\u00A6', '\u00A7',
        '\u00A8', '\u00A9', '\uFFFD', '\u00AB', '\u00AC', '\u00AD', '\u00AE', '\u2015',
        // 0xB0 - 0xBF
        '\u00B0', '\u00B1', '\u00B2', '\u00B3', '\u0384', '\u00B5', '\u00B6', '\u00B7',
        '\u0388', '\u0389', '\u038A', '\u00BB', '\u038C', '\u00BD', '\u038E', '\u038F',
        // 0xC0 - 0xCF
        '\u0390', '\u0391', '\u0392', '\u0393', '\u0394', '\u0395', '\u0396', '\u0397',
        '\u0398', '\u0399', '\u039A', '\u039B', '\u039C', '\u039D', '\u039E', '\u039F',
        // 0xD0 - 0xDF
        '\u03A0', '\u03A1', '\uFFFD', '\u03A3', '\u03A4', '\u03A5', '\u03A6', '\u03A7',
        '\u03A8', '\u03A9', '\u03AA', '\u03AB', '\u03AC', '\u03AD', '\u03AE', '\u03AF',
        // 0xE0 - 0xEF
        '\u03B0', '\u03B1', '\u03B2', '\u03B3', '\u03B4', '\u03B5', '\u03B6', '\u03B7',
        '\u03B8', '\u03B9', '\u03BA', '\u03BB', '\u03BC', '\u03BD', '\u03BE', '\u03BF',
        // 0xF0 - 0xFF
        '\u03C0', '\u03C1', '\u03C2', '\u03C3', '\u03C4', '\u03C5', '\u03C6', '\u03C7',
        '\u03C8', '\u03C9', '\u03CA', '\u03CB', '\u03CC', '\u03CD', '\u03CE', '\uFFFD',
    };

    // Unicode mapping for Windows-1252 (ANSI Western European) bytes 0x80..0xFF
    private static readonly char[] Windows1252High =
    {
        // 0x80 - 0x8F
        '\u20AC', '\uFFFD', '\u201A', '\u0192', '\u201E', '\u2026', '\u2020', '\u2021',
        '\u02C6', '\u2030', '\u0160', '\u2039', '\u0152', '\uFFFD', '\u017D', '\uFFFD',
        // 0x90 - 0x9F
        '\uFFFD', '\u2018', '\u2019', '\u201C', '\u201D', '\u2022', '\u2013', '\u2014',
        '\u02DC', '\u2122', '\u0161', '\u203A', '\u0153', '\uFFFD', '\u017E', '\u0178',
        // 0xA0 - 0xFF identical to Latin-1
        '\u00A0', '\u00A1', '\u00A2', '\u00A3', '\u00A4', '\u00A5', '\u00A6', '\u00A7',
        '\u00A8', '\u00A9', '\u00AA', '\u00AB', '\u00AC', '\u00AD', '\u00AE', '\u00AF',
        '\u00B0', '\u00B1', '\u00B2', '\u00B3', '\u00B4', '\u00B5', '\u00B6', '\u00B7',
        '\u00B8', '\u00B9', '\u00BA', '\u00BB', '\u00BC', '\u00BD', '\u00BE', '\u00BF',
        '\u00C0', '\u00C1', '\u00C2', '\u00C3', '\u00C4', '\u00C5', '\u00C6', '\u00C7',
        '\u00C8', '\u00C9', '\u00CA', '\u00CB', '\u00CC', '\u00CD', '\u00CE', '\u00CF',
        '\u00D0', '\u00D1', '\u00D2', '\u00D3', '\u00D4', '\u00D5', '\u00D6', '\u00D7',
        '\u00D8', '\u00D9', '\u00DA', '\u00DB', '\u00DC', '\u00DD', '\u00DE', '\u00DF',
        '\u00E0', '\u00E1', '\u00E2', '\u00E3', '\u00E4', '\u00E5', '\u00E6', '\u00E7',
        '\u00E8', '\u00E9', '\u00EA', '\u00EB', '\u00EC', '\u00ED', '\u00EE', '\u00EF',
        '\u00F0', '\u00F1', '\u00F2', '\u00F3', '\u00F4', '\u00F5', '\u00F6', '\u00F7',
        '\u00F8', '\u00F9', '\u00FA', '\u00FB', '\u00FC', '\u00FD', '\u00FE', '\u00FF',
    };
}
