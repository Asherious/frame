using System.IO;
using System.Text.RegularExpressions;

namespace ProjectFilms.Backend.Services;

public class ScannerService
{
    private static readonly HashSet<string> VideoExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".mp4", ".mkv", ".avi", ".mov", ".wmv", ".flv",
        ".webm", ".m4v", ".mpg", ".mpeg", ".vob"
    };

    public List<ScannedFile> ScanDirectory(string rootDir)
    {
        var results = new List<ScannedFile>();

        if (!Directory.Exists(rootDir))
        {
            return results;
        }

        Walk(rootDir, results);
        return results;
    }

    private void Walk(string currentDir, List<ScannedFile> results)
    {
        IEnumerable<string> files;
        IEnumerable<string> dirs;
        try
        {
            files = Directory.EnumerateFiles(currentDir);
            dirs = Directory.EnumerateDirectories(currentDir);
        }
        catch
        {
            return;
        }

        foreach (var file in files)
        {
            var ext = Path.GetExtension(file);
            if (VideoExtensions.Contains(ext))
            {
                results.Add(new ScannedFile
                {
                    FilePath = file,
                    FileName = Path.GetFileNameWithoutExtension(file)
                });
            }
        }

        foreach (var dir in dirs)
        {
            Walk(dir, results);
        }
    }
}

public class ScannedFile
{
    public string FilePath { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
}
