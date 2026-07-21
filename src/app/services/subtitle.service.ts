import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { Observable, of, firstValueFrom } from 'rxjs';
import { environment } from '../../environment';

@Injectable({ providedIn: 'root' })
export class SubtitleService {
  private readonly apiUrl = `${environment.backendUrl}/subtitles`;

  constructor(private http: HttpClient) {}

  search(query: string, language = 'en'): Observable<{ fileId: string } | null> {
    return this.http.get<{ fileId: string } | null>(`${this.apiUrl}/search`, {
      params: { query, language },
    }).pipe(
      catchError((err) => {
        console.error('Subtitle search failed', err);
        return of(null);
      })
    );
  }

  download(fileId: string): Observable<string | null> {
    return this.http.post(`${this.apiUrl}/download`, { fileId }, { responseType: 'text' })
      .pipe(
        map((body: string) => body),
        catchError((err) => {
          console.error('Subtitle download failed', err);
          return of(null);
        })
      );
  }

  async getVttUrl(query: string, language = 'en'): Promise<string | null> {
    try {
      const searchResult = await firstValueFrom(this.search(query, language));
      const fileId = searchResult?.fileId;
      if (!fileId) {
        console.warn('No subtitle found for', query, language);
        return null;
      }

      const srt = await firstValueFrom(this.download(fileId));
      if (!srt) {
        console.warn('Subtitle download failed for fileId', fileId);
        return null;
      }

      const blob = new Blob([srt], { type: 'text/vtt' });
      return URL.createObjectURL(blob);
    } catch (err) {
      console.error('Subtitle fetch failed', err);
      return null;
    }
  }
}
