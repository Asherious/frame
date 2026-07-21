using System.Data;
using System.Text.Json;
using Microsoft.Data.Sqlite;
using ProjectFilms.Backend.Models;

namespace ProjectFilms.Backend.Services;

public class MovieCacheService
{
    private readonly string _dbPath;
    private bool _migrated;

    public MovieCacheService()
    {
        var folder = AppContext.BaseDirectory;

        Directory.CreateDirectory(folder);
        _dbPath = Path.Combine(folder, "movies-cache.db");
        Initialize();
    }

    private void Initialize()
    {
        using var connection = new SqliteConnection($"Data Source={_dbPath}");
        connection.Open();

        using var cmd = connection.CreateCommand();
        cmd.CommandText = @"
CREATE TABLE IF NOT EXISTS Movies (
    Id TEXT PRIMARY KEY,
    Folder TEXT NOT NULL,
    FilePath TEXT NOT NULL,
    FileName TEXT NOT NULL,
    FileSize INTEGER NOT NULL,
    LastWriteTime TEXT NOT NULL,
    Data TEXT NOT NULL,
    UpdatedAt TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS CacheMeta (
    Key TEXT PRIMARY KEY,
    Value TEXT NOT NULL
);";
        cmd.ExecuteNonQuery();
    }

    public async Task MigrateFromAsync(string moviesFolder)
    {
        if (_migrated)
        {
            return;
        }

        var oldFolder = Path.GetDirectoryName(moviesFolder);
        if (string.IsNullOrEmpty(oldFolder))
        {
            return;
        }

        var oldDbPath = Path.Combine(oldFolder, "movies-cache.db");
        if (!File.Exists(oldDbPath))
        {
            _migrated = true;
            return;
        }

        if (File.Exists(_dbPath))
        {
            using var checkConnection = new SqliteConnection($"Data Source={_dbPath}");
            await checkConnection.OpenAsync();
            using var countCmd = checkConnection.CreateCommand();
            countCmd.CommandText = "SELECT COUNT(*) FROM Movies;";
            var count = Convert.ToInt32(await countCmd.ExecuteScalarAsync());
            if (count > 0)
            {
                _migrated = true;
                return;
            }
        }

        try
        {
            File.Copy(oldDbPath, _dbPath, true);

            using var newConnection = new SqliteConnection($"Data Source={_dbPath}");
            await newConnection.OpenAsync();
            using var writeCmd = newConnection.CreateCommand();
            writeCmd.CommandText = @"
UPDATE Movies SET Folder = @folder WHERE Folder <> @folder;";

            writeCmd.Parameters.AddWithValue("@folder", NormalizeFolder(moviesFolder));
            await writeCmd.ExecuteNonQueryAsync();
        }
        catch
        {
        }
        finally
        {
            _migrated = true;
        }
    }

    public async Task ClearAsync()
    {
        using var connection = new SqliteConnection($"Data Source={_dbPath}");
        await connection.OpenAsync();
        using var cmd = connection.CreateCommand();
        cmd.CommandText = "DELETE FROM Movies;";
        await cmd.ExecuteNonQueryAsync();
    }

    public async Task UpsertAsync(MovieDto movie, string folder)
    {
        using var connection = new SqliteConnection($"Data Source={_dbPath}");
        await connection.OpenAsync();
        using var cmd = connection.CreateCommand();
        cmd.CommandText = @"
INSERT INTO Movies (Id, Folder, FilePath, FileName, FileSize, LastWriteTime, Data, UpdatedAt)
VALUES (@id, @folder, @path, @name, @size, @lastWrite, @data, @updated)
ON CONFLICT(Id) DO UPDATE SET
    Data = @data,
    UpdatedAt = @updated;";

        var info = new FileInfo(movie.FilePath);
        var data = JsonSerializer.Serialize(movie);
        cmd.Parameters.AddWithValue("@id", movie.Id);
        cmd.Parameters.AddWithValue("@folder", NormalizeFolder(folder));
        cmd.Parameters.AddWithValue("@path", movie.FilePath);
        cmd.Parameters.AddWithValue("@name", movie.FileName);
        cmd.Parameters.AddWithValue("@size", info.Length);
        cmd.Parameters.AddWithValue("@lastWrite", info.LastWriteTimeUtc.ToString("o"));
        cmd.Parameters.AddWithValue("@data", data);
        cmd.Parameters.AddWithValue("@updated", DateTime.UtcNow.ToString("o"));
        await cmd.ExecuteNonQueryAsync();
    }

    public async Task<List<MovieDto>> GetAsync(string folder)
    {
        using var connection = new SqliteConnection($"Data Source={_dbPath}");
        await connection.OpenAsync();
        using var cmd = connection.CreateCommand();
        cmd.CommandText = "SELECT Data FROM Movies WHERE Folder = @folder";
        cmd.Parameters.AddWithValue("@folder", NormalizeFolder(folder));

        var results = new List<MovieDto>();
        using var reader = await cmd.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            var json = reader.GetString(0);
            var movie = JsonSerializer.Deserialize<MovieDto>(json);
            if (movie != null)
            {
                results.Add(movie);
            }
        }

        return results;
    }

    public async Task<MovieDto?> GetByIdAsync(string id, string folder)
    {
        using var connection = new SqliteConnection($"Data Source={_dbPath}");
        await connection.OpenAsync();
        using var cmd = connection.CreateCommand();
        cmd.CommandText = "SELECT Data FROM Movies WHERE Id = @id AND Folder = @folder";
        cmd.Parameters.AddWithValue("@id", id);
        cmd.Parameters.AddWithValue("@folder", NormalizeFolder(folder));

        var json = await cmd.ExecuteScalarAsync() as string;
        if (string.IsNullOrEmpty(json))
        {
            return null;
        }

        var movie = JsonSerializer.Deserialize<MovieDto>(json);
        if (movie == null || !File.Exists(movie.FilePath))
        {
            return null;
        }
        return movie;
    }

    public async Task<MovieDto?> GetByTitleAsync(string title, string folder)
    {
        using var connection = new SqliteConnection($"Data Source={_dbPath}");
        await connection.OpenAsync();
        using var cmd = connection.CreateCommand();
        cmd.CommandText = "SELECT Data FROM Movies WHERE Folder = @folder";
        cmd.Parameters.AddWithValue("@folder", NormalizeFolder(folder));

        var decoded = Normalize(title);
        using var reader = await cmd.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            var json = reader.GetString(0);
            var movie = JsonSerializer.Deserialize<MovieDto>(json);
            if (movie == null || !File.Exists(movie.FilePath))
            {
                continue;
            }

            var parsedTitle = movie.Title;
            if (Normalize(parsedTitle) == decoded)
            {
                return movie;
            }
        }

        return null;
    }

    private static string NormalizeFolder(string s)
    {
        s = s.Replace('/', Path.DirectorySeparatorChar);
        s = s.Replace('\\', Path.DirectorySeparatorChar);
        s = s.TrimEnd(Path.DirectorySeparatorChar);
        return s;
    }

    private static string Normalize(string s)
    {
        s = s.ToLowerInvariant();
        s = System.Text.RegularExpressions.Regex.Replace(s, @"[^a-z0-9]+", " ");
        s = s.Trim();
        return s;
    }
}
