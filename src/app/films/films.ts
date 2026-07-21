import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MovieService, MovieListItem } from '../services/movie.service';

@Component({
  selector: 'app-films',
  imports: [CommonModule, RouterLink, NgClass],
  templateUrl: './films.html',
  styleUrl: './films.css',
})
export class Films implements OnInit {
  movies = signal<MovieListItem[]>([]);
  sortedMovies = signal<MovieListItem[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  titleDropdownOpen = false;
  yearDropdownOpen = false;
  sortField: 'title' | 'year' = 'title';
  sortAscending = true;

  constructor(private movieService: MovieService) {}

  ngOnInit(): void {
    this.movieService.getMovies().subscribe({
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

  onImageError(): void {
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
