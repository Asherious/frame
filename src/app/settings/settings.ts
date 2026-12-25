import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SubtitleLanguage, SubtitleService } from '../services/subtitle.service';
import { LibraryService } from '../services/library.service';
import { MovieService } from '../services/movie.service';

@Component({
  selector: 'app-settings',
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings implements OnInit {
  moviesFolder = '';
  saved = false;

  libraryFolders: Record<string, string> = {};
  librarySaved: Record<string, boolean> = {};

  subtitleLanguage = 'en';
  autoFetchSubtitles = true;
  preferHearingImpaired = false;
  subtitleSaved = false;
  languages = signal<SubtitleLanguage[]>([]);

  constructor(
    private subtitleService: SubtitleService,
    public libraryService: LibraryService,
    private movieService: MovieService,
  ) {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('moviesFolder');
      if (stored !== null) {
        this.moviesFolder = stored;
      }
    }

    for (const lib of this.libraryService.libraries()) {
      this.libraryFolders[lib.id] = lib.folder;
    }

    this.subtitleLanguage = this.subtitleService.getPreferredLanguage();
    this.autoFetchSubtitles = this.subtitleService.getAutoFetchEnabled();
    this.preferHearingImpaired = this.subtitleService.getPreferHearingImpaired();
  }

  ngOnInit(): void {
    this.subtitleService.getLanguages().subscribe((langs) => this.languages.set(langs));
  }

  save(): void {
    localStorage.setItem('moviesFolder', this.moviesFolder);
    this.movieService.invalidateCache(this.moviesFolder);
    this.saved = true;
    setTimeout(() => (this.saved = false), 2000);
  }

  saveLibrary(id: string): void {
    const folder = (this.libraryFolders[id] ?? '').trim();
    this.libraryService.updateFolder(id, folder);
    this.movieService.invalidateCache(folder);
    this.librarySaved[id] = true;
    setTimeout(() => (this.librarySaved[id] = false), 2000);
  }

  saveSubtitles(): void {
    this.subtitleService.setPreferredLanguage(this.subtitleLanguage);
    this.subtitleService.setAutoFetchEnabled(this.autoFetchSubtitles);
    this.subtitleService.setPreferHearingImpaired(this.preferHearingImpaired);
    this.subtitleSaved = true;
    setTimeout(() => (this.subtitleSaved = false), 2000);
  }
}
