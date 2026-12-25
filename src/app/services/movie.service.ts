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
  private cachedMovies = new Map<string, Observable<MovieListItem[]>>();

  constructor(private http: HttpClient) {}

  private resolveFolder(folder?: string): string {
    return folder !== undefined && folder.trim().length > 0 ? folder.trim() : getMoviesFolder();
  }

  getMovies(folder?: string): Observable<MovieListItem[]> {
    const resolved = this.resolveFolder(folder);
    const existing = this.cachedMovies.get(resolved);
    if (existing) {
      return existing;
    }
    const request$ = this.http
      .get<MovieListItem[]>(
        `${environment.backendUrl}/movies?folder=${encodeURIComponent(resolved)}`,
      )
      .pipe(shareReplay(1));
    this.cachedMovies.set(resolved, request$);
    return request$;
  }

  getMovieById(id: string, folder?: string): Observable<Movie> {
    const resolved = this.resolveFolder(folder);
    return this.http.get<Movie>(
      `${environment.backendUrl}/movies/${encodeURIComponent(id)}?folder=${encodeURIComponent(resolved)}`,
    );
  }

  getMovieByTitle(title: string, folder?: string) {
    const resolved = this.resolveFolder(folder);
    return this.http.get<Movie>(
      `${environment.backendUrl}/movies/title/${encodeURIComponent(title)}?folder=${encodeURIComponent(resolved)}`,
    );
  }

  getMovieByDirector(director: string, folder?: string) {
    const resolved = this.resolveFolder(folder);
    return this.http.get<Movie[]>(
      `${environment.backendUrl}/movies/director/${encodeURIComponent(director)}?folder=${encodeURIComponent(resolved)}`,
    );
  }

  getStreamUrl(id: string, folder?: string): string {
    const resolved = this.resolveFolder(folder);
    return `${environment.backendUrl}/movies/${encodeURIComponent(id)}/stream?folder=${encodeURIComponent(resolved)}`;
  }

  invalidateCache(folder?: string): void {
    const resolved = this.resolveFolder(folder);
    this.cachedMovies.delete(resolved);
  }
}
