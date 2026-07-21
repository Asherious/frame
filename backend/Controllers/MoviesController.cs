using Microsoft.AspNetCore.Mvc;
using ProjectFilms.Backend.Models;
using ProjectFilms.Backend.Services;

namespace ProjectFilms.Backend.Controllers;

[ApiController]
[Route("api/movies")]
public class MoviesController : ControllerBase
{
    private readonly MoviesService _moviesService;

    public MoviesController(MoviesService moviesService)
    {
        _moviesService = moviesService;
    }

    [HttpGet]
    public async Task<ActionResult<List<MovieListItemDto>>> Scan([FromQuery] string? folder)
    {
        var movies = await _moviesService.ScanMoviesSummary(folder);
        return Ok(movies);
    }

    [HttpGet("title/{title}")]
    public async Task<ActionResult<MovieDto?>> GetByTitle(
        [FromRoute] string title,
        [FromQuery] string? folder)
    {
        var movie = await _moviesService.GetMovieByTitle(title, folder);
        return Ok(movie);
    }

    [HttpGet("{id}/stream")]
    public IActionResult Stream(
        [FromRoute] string id,
        [FromQuery] string? folder)
    {
        var filePath = _moviesService.ResolveFilePathById(id, folder);

        if (string.IsNullOrEmpty(filePath) || !System.IO.File.Exists(filePath))
        {
            Console.WriteLine($"[Stream] NotFound id={id} folder={folder}");
            return NotFound();
        }

        Console.WriteLine($"[Stream] Serving filePath={filePath}");
        return PhysicalFile(filePath, GetContentType(filePath), enableRangeProcessing: true);
    }

    private static string GetContentType(string filePath)
    {
        var extension = Path.GetExtension(filePath).ToLowerInvariant();
        return extension switch
        {
            ".mp4" or ".m4v" => "video/mp4",
            ".webm" => "video/webm",
            ".ogv" or ".ogg" => "video/ogg",
            ".mov" => "video/quicktime",
            ".avi" => "video/x-msvideo",
            ".wmv" => "video/x-ms-wmv",
            ".flv" => "video/x-flv",
            ".mkv" => "video/x-matroska",
            ".mpeg" or ".mpg" or ".vob" => "video/mpeg",
            _ => "application/octet-stream"
        };
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<MovieDto?>> GetById(
        [FromRoute] string id,
        [FromQuery] string? folder)
    {
        var movie = await _moviesService.GetMovieById(id, folder);
        return Ok(movie);
    }
}
