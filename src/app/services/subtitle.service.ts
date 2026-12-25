import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, firstValueFrom } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environment';

export interface SubtitleLanguage {
  code: string;
  name: string;
}

export interface SubtitleTrack {
  id: string;
  source: 'local' | 'opensubtitles';
  label: string;
  language: string;
  languageName: string;
  fileName: string;
  release: string;
  format: string;
  hearingImpaired: boolean;
  forced: boolean;
  movieHashMatch: boolean;
  downloadCount: number;
  ratings: number;
  uploader?: string | null;
  aiTranslated: boolean;
  machineTranslated: boolean;
  fps?: number | null;
  fileId?: number | null;
  savedBesideMovie: boolean;
}

export interface SubtitleSearchResponse {
  results: SubtitleTrack[];
  movieHash?: string | null;
  totalCount?: number | null;
  error?: string | null;
}

export interface LocalSubtitlesResponse {
  subtitles: SubtitleTrack[];
  movieHash?: string | null;
}

export interface SubtitleFetchResponse {
  track: SubtitleTrack;
  remainingDownloads?: number | null;
}

export interface SubtitleSearchOptions {
  query?: string;
  language?: string;
  movieId?: string;
  folder?: string;
  tmdbId?: number | null;
  year?: number | null;
  hearingImpaired?: 'include' | 'exclude' | 'only';
  customQuery?: boolean;
}

export interface SubtitleFetchOptions {
  fileId: string;
  movieId: string;
  folder?: string;
  language: string;
  hearingImpaired?: boolean;
  forced?: boolean;
  fileName?: string;
}

const DEFAULT_LANGUAGES: SubtitleLanguage[] = [
  { code: 'en', name: 'English' },
  { code: 'el', name: 'Greek' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt-pt', name: 'Portuguese (PT)' },
  { code: 'pt-br', name: 'Portuguese (BR)' },
  { code: 'nl', name: 'Dutch' },
  { code: 'pl', name: 'Polish' },
  { code: 'ru', name: 'Russian' },
  { code: 'uk', name: 'Ukrainian' },
  { code: 'tr', name: 'Turkish' },
  { code: 'ar', name: 'Arabic' },
  { code: 'he', name: 'Hebrew' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh-cn', name: 'Chinese (Simplified)' },
  { code: 'zh-tw', name: 'Chinese (Traditional)' },
  { code: 'sv', name: 'Swedish' },
  { code: 'no', name: 'Norwegian' },
  { code: 'da', name: 'Danish' },
  { code: 'fi', name: 'Finnish' },
  { code: 'cs', name: 'Czech' },
  { code: 'hu', name: 'Hungarian' },
  { code: 'ro', name: 'Romanian' },
  { code: 'bg', name: 'Bulgarian' },
  { code: 'hr', name: 'Croatian' },
  { code: 'sr', name: 'Serbian' },
];

function getMoviesFolder(): string {
  if (typeof localStorage !== 'undefined') {
    const stored = localStorage.getItem('moviesFolder');
    if (stored !== null && stored.trim().length > 0) {
      return stored.trim();
    }
  }
  return '';
}

@Injectable({ providedIn: 'root' })
export class SubtitleService {
  private readonly apiUrl = `${environment.backendUrl}/subtitles`;

  constructor(private http: HttpClient) {}

  getPreferredLanguage(): string {
    if (typeof localStorage === 'undefined') return 'en';
    return localStorage.getItem('subtitleLanguage')?.trim() || 'en';
  }

  setPreferredLanguage(lang: string): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('subtitleLanguage', lang);
    }
  }

  getAutoFetchEnabled(): boolean {
    if (typeof localStorage === 'undefined') return true;
    const raw = localStorage.getItem('autoFetchSubtitles');
    return raw === null ? true : raw === 'true';
  }

  setAutoFetchEnabled(enabled: boolean): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('autoFetchSubtitles', String(enabled));
    }
  }

  getPreferHearingImpaired(): boolean {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem('preferHearingImpaired') === 'true';
  }

  setPreferHearingImpaired(enabled: boolean): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('preferHearingImpaired', String(enabled));
    }
  }

  getLanguages(): Observable<SubtitleLanguage[]> {
    return this.http.get<SubtitleLanguage[]>(`${this.apiUrl}/languages`).pipe(
      catchError(() => of(DEFAULT_LANGUAGES)),
    );
  }

  private resolveFolder(folder?: string): string {
    return folder !== undefined && folder.trim().length > 0 ? folder.trim() : getMoviesFolder();
  }

  getLocalSubtitles(movieId: string, folder?: string): Observable<LocalSubtitlesResponse> {
    const params = new HttpParams().set('folder', this.resolveFolder(folder));
    return this.http
      .get<LocalSubtitlesResponse>(`${this.apiUrl}/movie/${encodeURIComponent(movieId)}`, {
        params,
      })
      .pipe(
        catchError((err) => {
          console.error('Failed to load local subtitles', err);
          return of({ subtitles: [] });
        }),
      );
  }

  getLocalSubtitleVtt(subtitleId: string, folder?: string): Observable<string | null> {
    const params = new HttpParams().set('folder', this.resolveFolder(folder));
    return this.http
      .get(`${this.apiUrl}/local/${encodeURIComponent(subtitleId)}`, {
        params,
        responseType: 'text',
      })
      .pipe(
        catchError((err) => {
          console.error('Failed to load local subtitle VTT', err);
          return of(null);
        }),
      );
  }

  searchOnline(options: SubtitleSearchOptions): Observable<SubtitleSearchResponse> {
    let params = new HttpParams().set('language', options.language || this.getPreferredLanguage());
    const folder = this.resolveFolder(options.folder);

    if (options.query) params = params.set('query', options.query);
    if (options.movieId) params = params.set('movieId', options.movieId);
    if (folder) params = params.set('folder', folder);
    if (options.tmdbId) params = params.set('tmdbId', String(options.tmdbId));
    if (options.year) params = params.set('year', String(options.year));
    if (options.hearingImpaired) params = params.set('hearingImpaired', options.hearingImpaired);
    if (options.customQuery) params = params.set('customQuery', 'true');

    return this.http.get<SubtitleSearchResponse>(`${this.apiUrl}/search`, { params }).pipe(
      catchError((err) => {
        console.error('Subtitle search failed', err);
        return of({
          results: [],
          error: err?.error?.message || 'Subtitle search failed. Is the backend running?',
        });
      }),
    );
  }

  fetchAndSave(options: SubtitleFetchOptions): Observable<SubtitleFetchResponse | null> {
    return this.http
      .post<SubtitleFetchResponse>(`${this.apiUrl}/fetch`, {
        fileId: options.fileId,
        movieId: options.movieId,
        folder: this.resolveFolder(options.folder),
        language: options.language,
        hearingImpaired: !!options.hearingImpaired,
        forced: !!options.forced,
        fileName: options.fileName,
      })
      .pipe(
        catchError((err) => {
          console.error('Subtitle fetch failed', err);
          return of(null);
        }),
      );
  }

  async getLocalVttBlobUrl(subtitleId: string, folder?: string): Promise<string | null> {
    const vtt = await firstValueFrom(this.getLocalSubtitleVtt(subtitleId, folder));
    if (!vtt) return null;
    const blob = new Blob([vtt], { type: 'text/vtt;charset=utf-8' });
    return URL.createObjectURL(blob);
  }

  async getVttUrl(
    query: string,
    language = 'en',
    movieId?: string,
    tmdbId?: number | null,
    year?: number | null,
  ): Promise<string | null> {
    try {
      const searchResult = await firstValueFrom(
        this.searchOnline({
          query,
          language,
          movieId,
          tmdbId,
          year,
          hearingImpaired: this.getPreferHearingImpaired() ? 'include' : 'exclude',
        }),
      );

      const best = searchResult.results[0];
      if (!best?.fileId) {
        console.warn('No subtitle found for', query, language);
        return null;
      }

      if (movieId) {
        const fetched = await firstValueFrom(
          this.fetchAndSave({
            fileId: String(best.fileId),
            movieId,
            language: best.language || language,
            hearingImpaired: best.hearingImpaired,
            forced: best.forced,
            fileName: best.fileName,
          }),
        );
        if (fetched?.track?.id) {
          return this.getLocalVttBlobUrl(fetched.track.id);
        }
      }

      const vtt = await firstValueFrom(
        this.http
          .post(
            `${this.apiUrl}/download`,
            {
              fileId: String(best.fileId),
              language: best.language || language,
              movieId,
              folder: getMoviesFolder(),
              hearingImpaired: best.hearingImpaired,
              forced: best.forced,
            },
            { responseType: 'text' },
          )
          .pipe(
            map((body: string) => body),
            catchError((err) => {
              console.error('Subtitle download failed', err);
              return of(null);
            }),
          ),
      );
      if (!vtt) return null;

      const blob = new Blob([vtt], { type: 'text/vtt;charset=utf-8' });
      return URL.createObjectURL(blob);
    } catch (err) {
      console.error('Subtitle fetch failed', err);
      return null;
    }
  }
}
