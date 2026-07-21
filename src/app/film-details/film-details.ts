import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  signal,
  ChangeDetectorRef,
} from '@angular/core';
import { MovieService, Movie } from '../services/movie.service';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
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
  prevDisabled = true;
  nextDisabled = false;
  private ssr = typeof document === 'undefined';
  private boundOnSliderScroll = this.onSliderScroll.bind(this);
  private boundRecalcButtons = this.recalcButtons.bind(this);
  private sliderInitialized = false;

  @ViewChild('castSlider') castSliderRef?: ElementRef<HTMLElement>;

  constructor(
    private movieService: MovieService,
    private route: ActivatedRoute,
    private router: Router,
    private cd: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.movieService.getMovieById(id).subscribe({
      next: (movie) => this.applyMovie(movie),
      error: () => {
        const title = this.restoreTitle(id);
        this.movieService.getMovieByTitle(title).subscribe({
          next: (movie) => this.applyMovie(movie),
          error: (err) => console.error('Failed to load movie:', err),
        });
      },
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
    return this.movieService.getStreamUrl(id);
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
    const maxScroll = Math.max(0, slider.scrollWidth - slider.clientWidth);
    const left = slider.scrollLeft;
  }

  private onSliderScroll() {
    this.recalcButtons();
  }
}
