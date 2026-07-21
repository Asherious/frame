using System.Text.RegularExpressions;

namespace ProjectFilms.Backend.Services;

public class MovieParserService
{
    private static readonly Regex YearRegex = new(@"\b(19\d{2}|20\d{2})\b", RegexOptions.Compiled);
    private static readonly Regex TagsRegex = new(
        @"\b(720p|1080p|2160p|4k|h\.264|x264|x265|hevc|bluray|dvdrip|webrip|web-dl|brrip|proper|repack|extended|unrated|directors\.cut|hdr|10bit|dts|ac3|aac|remux|truehd|atmos|multi|complete|remastered|restored|limited|hc|readnfo|dubbed|subbed|internal|cam|ts|tc|scr|rerip|subs|dual|audio|retail)\b",
        RegexOptions.Compiled | RegexOptions.IgnoreCase);
    private static readonly Regex WhitespaceRegex = new(@"\s+", RegexOptions.Compiled);

    public ParsedMovie Parse(string fileName)
    {
        var cleaned = WhitespaceRegex
            .Replace(fileName.Replace('.', ' ').Replace('_', ' '), " ")
            .Trim();

        var yearMatch = YearRegex.Match(cleaned);
        int? year = yearMatch.Success ? int.Parse(yearMatch.Groups[1].Value) : null;

        if (yearMatch.Success)
        {
            var index = cleaned.LastIndexOf(yearMatch.Value, StringComparison.Ordinal);
            cleaned = cleaned[..index].Trim();
        }

        cleaned = WhitespaceRegex.Replace(TagsRegex.Replace(cleaned, " "), " ").Trim();

        cleaned = new string(cleaned
            .Where(c => c != '(' && c != ')' && c != '[' && c != ']' && c != '{' && c != '}')
            .ToArray())
            .Trim();

        var title = string.IsNullOrEmpty(cleaned) ? fileName : cleaned;
        return new ParsedMovie { Title = title, Year = year };
    }
}

public class ParsedMovie
{
    public string Title { get; set; } = string.Empty;
    public int? Year { get; set; }
}
