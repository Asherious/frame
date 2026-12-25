import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { MovieService, MovieListItem } from '../services/movie.service';
import { LibraryService } from '../services/library.service';

@Component({
  selector: 'app-films',
  imports: [CommonModule, RouterLink, NgClass],
  templateUrl: './films.html',
  styleUrl: './films.css',
})
export class Films implements OnInit, OnDestroy {
  movies = signal<MovieListItem[]>([]);
  sortedMovies = signal<MovieListItem[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  libraryName = signal('FILMS');
  activeLibraryId = signal<string | null>(null);
  titleDropdownOpen = false;
  yearDropdownOpen = false;
  sortField: 'title' | 'year' = 'title';
  sortAscending = true;

  private routeSub?: Subscription;
  private activeFolder?: string;

  constructor(
    private movieService: MovieService,
    private libraryService: LibraryService,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const libraryId = params.get('libraryId');
      if (libraryId) {
        const lib = this.libraryService.getById(libraryId);
        this.activeLibraryId.set(libraryId);
        this.libraryName.set(lib?.name ?? libraryId.toUpperCase());
        this.activeFolder = lib?.folder;
      } else {
        this.activeLibraryId.set(null);
        this.libraryName.set('FILMS');
        this.activeFolder = undefined;
      }
      this.loadMovies();
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  loadMovies(): void {
    this.loading.set(true);
    this.error.set(null);
    this.movieService.getMovies(this.activeFolder).subscribe({
      next: (response) => {
        this.movies.set(response);
        this.applySort();
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load movies', err);
        this.error.set('Failed to load movies. Please check your folder selection.');
        this.loading.set(false);
      },
    });
  }

  getPosterUrl(path: string | null | undefined | number): string {
    if (typeof path === 'string' && path.trim().length > 0) {
      return path;
    }
    return 'assets/no-poster.svg';
  }

  measureMarquee(event: MouseEvent): void {
    const card = event.currentTarget as HTMLElement;
    const viewport = card.querySelector<HTMLElement>('.marquee-viewport');
    const title = card.querySelector<HTMLElement>('.marquee-track > .scramble-target');
    if (!viewport || !title) {
      return;
    }

    const overflow = title.scrollWidth - viewport.clientWidth;
    if (overflow > 0) {
      const speed = 40;
      card.style.setProperty('--marquee-duration', `${title.scrollWidth / speed}s`);
      card.classList.add('marquee-active');
    } else {
      card.classList.remove('marquee-active');
    }
  }

  toggleTitleDropdown(): void {
    this.titleDropdownOpen = !this.titleDropdownOpen;
  }

  closeTitleDropdown(): void {
    this.titleDropdownOpen = false;
  }

  sortTitleAscending(): void {
    this.sortField = 'title';
    this.sortAscending = true;
    this.applySort();
    this.closeTitleDropdown();
  }

  sortTitleDescending(): void {
    this.sortField = 'title';
    this.sortAscending = false;
    this.applySort();
    this.closeTitleDropdown();
  }

  toggleYearDropdown(): void {
    this.yearDropdownOpen = !this.yearDropdownOpen;
  }

  closeYearDropdown(): void {
    this.yearDropdownOpen = false;
  }

  sortYearAscending(): void {
    this.sortField = 'year';
    this.sortAscending = true;
    this.applySort();
    this.closeYearDropdown();
  }

  sortYearDescending(): void {
    this.sortField = 'year';
    this.sortAscending = false;
    this.applySort();
    this.closeYearDropdown();
  }

  trackById(_index: number, movie: MovieListItem): string {
    return movie.id;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;

    if (!img.src.endsWith('/assets/no-poster.svg')) {
      img.src = 'assets/no-poster.svg';
    }
    // handled in template via (error) binding fallback
  }

  private applySort(): void {
    const list = [...this.movies()];
    list.sort((a, b) => {
      let cmp = 0;
      if (this.sortField === 'title') {
        const titleA = String(a.title ?? '').toLowerCase();
        const titleB = String(b.title ?? '').toLowerCase();
        cmp = titleA < titleB ? -1 : titleA > titleB ? 1 : 0;
      } else {
        const yearA = Number(a.year ?? 0);
        const yearB = Number(b.year ?? 0);
        cmp = yearA - yearB;
      }
      return this.sortAscending ? cmp : -cmp;
    });
    this.sortedMovies.set(list);
  }
}
