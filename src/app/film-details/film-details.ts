import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { MovieService, Movie } from '../services/movie.service';
import { LibraryService } from '../services/library.service';
import { ScrambleDirective } from '../scramble';
import { VideoPlayer } from '../video-player/video-player';

@Component({
  selector: 'app-film-details',
  imports: [CommonModule, ScrambleDirective, VideoPlayer],
  templateUrl: './film-details.html',
  styleUrl: './film-details.css',
})
export class FilmDetails implements OnInit, OnDestroy {
  movie = signal<Movie | null>(null);
  showPlayer = signal(false);
  activeFolder = signal<string | undefined>(undefined);
  prevDisabled = true;
  nextDisabled = false;
  private ssr = typeof document === 'undefined';
  private boundOnSliderScroll = this.onSliderScroll.bind(this);
  private boundRecalcButtons = this.recalcButtons.bind(this);
  private sliderInitialized = false;
  private routeSub?: Subscription;

  @ViewChild('castSlider') castSliderRef?: ElementRef<HTMLElement>;

  constructor(
    private movieService: MovieService,
    private libraryService: LibraryService,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) return;

      const libraryId = params.get('libraryId');
      const folder = libraryId ? this.libraryService.getById(libraryId)?.folder : undefined;
      this.activeFolder.set(folder);

      this.movieService.getMovieById(id, folder).subscribe({
        next: (movie) => this.applyMovie(movie),
        error: () => {
          const title = this.restoreTitle(id);
          this.movieService.getMovieByTitle(title, folder).subscribe({
            next: (movie) => this.applyMovie(movie),
            error: (err) => console.error('Failed to load movie:', err),
          });
        },
      });
    });
  }

  private applyMovie(movie: Movie | null): void {
    this.movie.set(movie);
    setTimeout(() => this.setupSlider(), 0);
  }

  private setupSlider(): void {
    if (this.sliderInitialized || this.ssr) return;
    const slider = this.castSliderRef?.nativeElement;
    if (!slider) return;

    slider.addEventListener('scroll', this.boundOnSliderScroll);
    slider.addEventListener('scrollend', this.boundRecalcButtons);
    window.addEventListener('resize', this.boundOnSliderScroll);
    this.sliderInitialized = true;
    this.recalcButtons();
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    if (this.ssr) return;
    const slider = this.castSliderRef?.nativeElement;
    if (slider) {
      slider.removeEventListener('scroll', this.boundOnSliderScroll);
      slider.removeEventListener('scrollend', this.boundRecalcButtons);
    }
    window.removeEventListener('resize', this.boundOnSliderScroll);
  }

  restoreTitle(urlTitle: string): string {
    return urlTitle.replace(/-/g, ' ');
  }

  getPosterUrl(path: string | null | undefined | number): string {
    if (typeof path === 'string' && path.trim().length > 0) {
      return path;
    }
    return 'assets/no-poster.svg';
  }

  getStreamUrl(id: string): string {
    return this.movieService.getStreamUrl(id, this.activeFolder());
  }

  formatRuntime(minutes: number | null): string {
    if (minutes == null) return '';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
  }

  playMovie(): void {
    this.showPlayer.set(true);
  }

  slideCast(direction: 'previous' | 'next') {
    if (this.ssr) return;
    const slider = this.castSliderRef?.nativeElement;
    if (!slider) return;

    const scrollAmount = 1812;
    slider.scrollBy({
      left: direction === 'next' ? scrollAmount : -scrollAmount,
      behavior: 'smooth',
    });
  }

  recalcButtons() {
    if (this.ssr) return;
    const slider = this.castSliderRef?.nativeElement;
    if (!slider) return;
  }

  private onSliderScroll() {
    this.recalcButtons();
  }
}
