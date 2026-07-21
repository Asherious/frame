import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';
import { environment } from '../../environment';

export interface CastMember {
  name: string;
  character: string;
  profileUrl: string | null;
}

export interface Movie {
  id: string;
  filePath: string;
  fileName: string;
  title: string;
  year: number | null;
  tmdbId: number | null;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  voteAverage: number | null;
  releaseDate: string | null;
  director: string | null;
  genres: string[] | null;
  runtime: number | null;
  cast: CastMember[] | null;
}

export interface MovieListItem {
  id: string;
  title: string;
  year: number | null;
  posterUrl: string | null;
}

function getMoviesFolder(): string {
  if (typeof localStorage !== 'undefined') {
    const stored = localStorage.getItem('moviesFolder');
    if (stored !== null && stored.trim().length > 0) {
      return stored.trim();
    }
  }
  return '';
}

@Injectable({
  providedIn: 'root',
})
export class MovieService {
  private cachedMovies$: Observable<MovieListItem[]> | null = null;
  private cachedFolder: string | null = null;

  constructor(private http: HttpClient) {}

  getMovies(): Observable<MovieListItem[]> {
    const folder = getMoviesFolder();
    if (this.cachedMovies$ && this.cachedFolder === folder) {
      return this.cachedMovies$;
    }
    this.cachedFolder = folder;
    this.cachedMovies$ = this.http
      .get<MovieListItem[]>(
        `${environment.backendUrl}/movies?folder=${encodeURIComponent(folder)}`,
      )
      .pipe(shareReplay(1));
    return this.cachedMovies$;
  }

  getMovieById(id: string): Observable<Movie> {
    return this.http.get<Movie>(
      `${environment.backendUrl}/movies/${encodeURIComponent(id)}?folder=${encodeURIComponent(getMoviesFolder())}`,
    );
  }

  getMovieByTitle(title: string) {
    return this.http.get<Movie>(
      `${environment.backendUrl}/movies/title/${encodeURIComponent(title)}?folder=${encodeURIComponent(getMoviesFolder())}`,
    );
  }

  getMovieByDirector(director: string) {
    return this.http.get<Movie[]>(
      `${environment.backendUrl}/movies/director/${encodeURIComponent(director)}?folder=${encodeURIComponent(getMoviesFolder())}`,
    );
  }

  getStreamUrl(id: string): string {
    return `${environment.backendUrl}/movies/${encodeURIComponent(id)}/stream?folder=${encodeURIComponent(getMoviesFolder())}`;
  }
}
