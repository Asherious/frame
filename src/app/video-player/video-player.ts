import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  Output,
  ViewChild,
  signal,
} from '@angular/core';
import { SignalRService } from '../services/signalr.service';
import { SubtitleService } from '../services/subtitle.service';
import { environment } from '../../environment';

@Component({
  selector: 'app-video-player',
  imports: [],
  templateUrl: './video-player.html',
  styleUrl: './video-player.css',
})
export class VideoPlayer implements AfterViewInit, OnDestroy {
  @Input() id = '';
  @Input() src = '';
  @Input() title = '';
  @Output() close = new EventEmitter<void>();

  @ViewChild('video') videoRef?: ElementRef<HTMLVideoElement>;
  @ViewChild('player') playerRef?: ElementRef<HTMLElement>;

  loading = signal(true);
  error = signal(false);
  errorDetails = signal<string | null>(null);
  hovering = signal(false);
  fullscreen = signal(false);
  subtitleMenuOpen = false;
  private syncing = false;

  playing = signal(false);
  current = signal(0);
  duration = signal(0);
  volume = signal(1);
  muted = signal(false);
  seeking = false;

  constructor(private signalr: SignalRService, private subtitleService: SubtitleService) {}

  ngAfterViewInit(): void {
    const video = this.videoRef?.nativeElement as HTMLVideoElement | null;
    const player = this.playerRef?.nativeElement as HTMLElement | null;

    if (video && player) {
      const anyVideo = video as any;
      const anyPlayer = player as any;
      anyVideo.requestFullscreen = () => anyPlayer.requestFullscreen();
      anyVideo.webkitRequestFullscreen = () => anyPlayer.webkitRequestFullscreen();
    }

    if (!this.id || !video) return;

    this.signalr.connect(environment.backendUrl).then(() => {
      this.signalr.joinGroup(this.id);
    });

    const tick = () => {
      if (!this.syncing && this.signalr.isConnected()) {
        this.signalr.sendTimeUpdate(this.id, video.currentTime, !video.paused);
      }
    };

    video.addEventListener('timeupdate', tick);
    video.addEventListener('play', () =>
      this.signalr.isConnected() && this.signalr.sendTimeUpdate(this.id, video.currentTime, true),
    );
    video.addEventListener('pause', () =>
      this.signalr.isConnected() && this.signalr.sendTimeUpdate(this.id, video.currentTime, false),
    );
    video.addEventListener('seeked', () =>
      this.signalr.isConnected() && this.signalr.sendSeek(this.id, video.currentTime),
    );

    const sub = this.signalr.onTimeUpdate.subscribe(({ position, isPlaying }) => {
      if (Math.abs(video.currentTime - position) > 1) {
        this.syncing = true;
        video.currentTime = position;
        if (isPlaying && video.paused) {
          video.play();
        } else if (!isPlaying && !video.paused) {
          video.pause();
        }
        setTimeout(() => (this.syncing = false), 500);
      }
    });

    const seekSub = this.signalr.onSeek.subscribe(({ position }) => {
      if (Math.abs(video.currentTime - position) > 1) {
        this.syncing = true;
        video.currentTime = position;
        setTimeout(() => (this.syncing = false), 500);
      }
    });

    (this as any)._unsub = () => {
      sub.unsubscribe();
      seekSub.unsubscribe();
      video.removeEventListener('timeupdate', tick);
      video.removeEventListener('play', () =>
        this.signalr.sendTimeUpdate(this.id, video.currentTime, true),
      );
      video.removeEventListener('pause', () =>
        this.signalr.sendTimeUpdate(this.id, video.currentTime, false),
      );
      video.removeEventListener('seeked', () => this.signalr.sendSeek(this.id, video.currentTime));
    };
  }

  ngOnDestroy(): void {
    if (this.id) {
      this.signalr.leaveGroup(this.id);
    }
    this.signalr.disconnect();
    const unsub = (this as any)._unsub;
    if (typeof unsub === 'function') unsub();
  }

  @HostListener('document:fullscreenchange')
  @HostListener('document:webkitfullscreenchange')
  onFullscreenChange() {
    const fullscreenElement = (document.fullscreenElement ||
      (document as any).webkitFullscreenElement) as HTMLElement | null;

    this.fullscreen.set(this.playerRef?.nativeElement === fullscreenElement);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.close.emit();
  }

  onLoadedMetadata(): void {
    const video = this.videoRef?.nativeElement as HTMLVideoElement | null;
    if (!video) return;
    video.style.width = '100%';
    video.style.height = '100%';
    if (isFinite(video.duration)) {
      this.duration.set(video.duration);
    }
  }

  onPlaying(): void {
    this.loading.set(false);
    this.playing.set(true);
  }

  onPause(): void {
    this.playing.set(false);
  }

  onWaiting(): void {
    this.loading.set(true);
  }

  onCanPlay() {
    this.loading.set(false);
  }

  onError() {
    this.loading.set(false);
    this.error.set(true);
    const video = this.videoRef?.nativeElement as HTMLVideoElement | null;
    if (video) {
      const code = video.error?.code ?? null;
      const msg = code !== null ? `Error code: ${code}` : '';
      const ext = this.src.split('.').pop()?.toUpperCase() ?? '';
      this.errorDetails.set(
        msg || ext ? `${ext ? ext + ' format' : ''}${msg ? ' — ' + msg : ''}`.trim() : null,
      );
    }
  }

  onTimeUpdate(): void {
    const video = this.videoRef?.nativeElement as HTMLVideoElement | null;
    if (!video || this.seeking) return;
    this.current.set(video.currentTime);
    if (isFinite(video.duration)) {
      this.duration.set(video.duration);
    }
  }

  onVolumeChange(): void {
    const video = this.videoRef?.nativeElement as HTMLVideoElement | null;
    if (!video) return;
    this.volume.set(video.volume);
    this.muted.set(video.muted);
  }

  togglePlay(): void {
    const video = this.videoRef?.nativeElement as HTMLVideoElement | null;
    if (!video) return;
    if (video.paused) {
      void video.play();
    } else {
      video.pause();
    }
  }

  toggleMute(): void {
    const video = this.videoRef?.nativeElement as HTMLVideoElement | null;
    if (!video) return;
    video.muted = !video.muted;
  }

  onSeekInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.current.set(value);
    const video = this.videoRef?.nativeElement as HTMLVideoElement | null;
    if (video) video.currentTime = value;
  }

  onSeekStart(): void {
    this.seeking = true;
  }

  onSeekEnd(): void {
    this.seeking = false;
  }

  onVolumeInput(event: Event): void {
    const video = this.videoRef?.nativeElement as HTMLVideoElement | null;
    if (!video) return;
    const value = Number((event.target as HTMLInputElement).value);
    video.volume = value;
    if (value > 0 && video.muted) video.muted = false;
  }

  toggleFullscreen(): void {
    const player = this.playerRef?.nativeElement as HTMLElement | null;
    if (!player) return;
    const doc = document as any;
    const fsElement = doc.fullscreenElement || doc.webkitFullscreenElement;
    const anyPlayer = player as any;
    if (fsElement) {
      (doc.exitFullscreen || doc.webkitExitFullscreen)?.call(doc);
    } else {
      (anyPlayer.requestFullscreen || anyPlayer.webkitRequestFullscreen)?.call(anyPlayer);
    }
  }

  controlsVisible(): boolean {
    return this.hovering() || !this.playing() || this.subtitleMenuOpen;
  }

  formatTime(seconds: number): string {
    if (!isFinite(seconds) || seconds < 0) seconds = 0;
    const total = Math.floor(seconds);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
    const ss = String(s).padStart(2, '0');
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  toggleSubtitles(): void {
    this.subtitleMenuOpen = !this.subtitleMenuOpen;
  }

  async loadSubtitles(language: string): Promise<void> {
    const video = this.videoRef?.nativeElement as HTMLVideoElement | null;
    if (!video || !this.title) return;

    this.subtitleMenuOpen = false;
    const vttUrl = await this.subtitleService.getVttUrl(this.title, language);
    console.log('Subtitle result for', this.title, language, vttUrl);
    if (!vttUrl) return;

    this.removeExistingTracks(video);

    const trackElement = document.createElement('track');
    trackElement.kind = 'captions';
    trackElement.label = language === 'en' ? 'English' : 'Greek';
    trackElement.srclang = language;
    trackElement.src = vttUrl;
    trackElement.default = true;

    const videoWrapper = (video as any).parentElement;
    if (videoWrapper) {
      videoWrapper.appendChild(trackElement);
    }

    const track = video.textTracks[0];
    if (track) {
      track.mode = 'showing';
    }
  }

  private removeExistingTracks(video: HTMLVideoElement): void {
    const tracks = video.querySelectorAll('track');
    tracks.forEach(t => {
      const src = t.getAttribute('src');
      if (src?.startsWith('blob:')) {
        URL.revokeObjectURL(src);
      }
      t.remove();
    });
  }
}
