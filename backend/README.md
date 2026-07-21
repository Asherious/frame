# Project Films Backend (C# / ASP.NET Core)

C# port of the original NestJS backend. It scans a movie folder, matches files
against TMDB, and exposes metadata over a REST API. The public API contract is
unchanged from the NestJS version so the existing Angular frontend keeps working.

## Requirements

- .NET 8 SDK

## Configuration

Settings live in `appsettings.json` (override via environment variables, e.g.
`PORT`, `App__MoviesFolder`, `App__TmdbApiKey`).

```json
{
  "App": {
    "Port": 3001,
    "MoviesFolder": "C:/Movies",
    "TmdbApiKey": "your-key"
  }
}
```

## Run

```bash
dotnet run --project backend/ProjectFilms.Backend.csproj
```

The API listens on `http://localhost:3001` with the `api` global prefix.

## Endpoints

| Method | Route                         | Description                         |
|--------|-------------------------------|-------------------------------------|
| GET    | `/api/movies?folder=`         | Scan a folder and list all movies   |
| GET    | `/api/movies/title/{title}`   | Find a movie by (decoded) title     |
| GET    | `/api/movies/{id}`            | Find a movie by its base64url id    |

## Project layout

```
Controllers/MoviesController.cs      -> movies controller (api/movies)
Services/ScannerService.cs           -> recursive video file scanner
Services/MovieParserService.cs       -> filename -> title/year parser
Services/TmdbService.cs              -> TMDB HTTP client (search, credits)
Services/MoviesService.cs            -> orchestrates scan + metadata
Models/                              -> DTOs and TMDB response models
Options/AppOptions.cs                -> bound config section
Utils/Base64Url.cs                   -> base64url id encode/decode
```

## Notes

- `voteAverage` is always `null`, matching the original NestJS implementation
  (TMDB returns it but the original never populated the field).
- `TmdbService.GetMovieDetails` is kept for parity (unused by the controllers).
