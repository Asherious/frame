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
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { SignalRService } from '../services/signalr.service';
import {
  SubtitleLanguage,
  SubtitleService,
  SubtitleTrack,
} from '../services/subtitle.service';
import { environment } from '../../environment';

interface CueTiming {
  start: number;
  end: number;
}

@Component({
  selector: 'app-video-player',
  imports: [CommonModule, FormsModule],
  templateUrl: './video-player.html',
  styleUrl: './video-player.css',
})
export class VideoPlayer implements AfterViewInit, OnDestroy {
  @Input() id = '';
  @Input() src = '';
  @Input() title = '';
  @Input() year: number | null = null;
  @Input() tmdbId: number | null = null;
  @Input() folder: string | undefined = undefined;
  @Output() close = new EventEmitter<void>();

  @ViewChild('video') videoRef?: ElementRef<HTMLVideoElement>;
  @ViewChild('player') playerRef?: ElementRef<HTMLElement>;

  loading = signal(true);
  error = signal(false);
  errorDetails = signal<string | null>(null);
  hovering = signal(false);
  fullscreen = signal(false);

  // Inline subtitle menu state
  subtitleMenuOpen = false;
  subtitleView = signal<'main' | 'browse'>('main');
  localSubtitles = signal<SubtitleTrack[]>([]);
  activeSubtitleId = signal<string | null>(null);
  subtitleStatus = signal<string | null>(null);
  subtitleOffset = signal(0);

  // Inline OpenSubtitles browser state
  languages = signal<SubtitleLanguage[]>([]);
  searchQuery = '';
  searchLanguage = 'en';
  searchHearingImpaired: 'include' | 'exclude' | 'only' = 'include';
  searchResults = signal<SubtitleTrack[]>([]);
  searchLoading = signal(false);
  searchError = signal<string | null>(null);
  searchMovieHash = signal<string | null>(null);
  searchHasRun = signal(false);
  downloadingFileId = signal<number | null>(null);

  private syncing = false;
  private subtitlesInitialized = false;
  private statusTimer: ReturnType<typeof setTimeout> | null = null;
  private activeBlobUrl: string | null = null;
  private activeTrackElement: HTMLTrackElement | null = null;
  private originalCueTimings = new Map<VTTCue, CueTiming>();
  private unsub?: () => void;

  playing = signal(false);
  current = signal(0);
  duration = signal(0);
  volume = signal(1);
  muted = signal(false);
  seeking = false;

  constructor(
    private signalr: SignalRService,
    private subtitleService: SubtitleService,
  ) {
    this.searchLanguage = this.subtitleService.getPreferredLanguage();
    this.searchHearingImpaired = this.subtitleService.getPreferHearingImpaired()
      ? 'include'
      : 'exclude';
    this.subtitleService.getLanguages().subscribe((langs) => this.languages.set(langs));
  }

  ngAfterViewInit(): void {
    const video = this.videoRef?.nativeElement as HTMLVideoElement | null;
    const player = this.playerRef?.nativeElement as HTMLElement | null;

    if (video && player) {
      const anyVideo = video as any;
      const anyPlayer = player as any;
      anyVideo.requestFullscreen = () =>
        (anyPlayer.requestFullscreen || anyPlayer.webkitRequestFullscreen)?.call(anyPlayer);
      anyVideo.webkitRequestFullscreen = () =>
        (anyPlayer.webkitRequestFullscreen || anyPlayer.requestFullscreen)?.call(anyPlayer);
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
    const onPlayEvent = () =>
      this.signalr.isConnected() && this.signalr.sendTimeUpdate(this.id, video.currentTime, true);
    const onPauseEvent = () =>
      this.signalr.isConnected() && this.signalr.sendTimeUpdate(this.id, video.currentTime, false);
    const onSeekedEvent = () =>
      this.signalr.isConnected() && this.signalr.sendSeek(this.id, video.currentTime);

    video.addEventListener('timeupdate', tick);
    video.addEventListener('play', onPlayEvent);
    video.addEventListener('pause', onPauseEvent);
    video.addEventListener('seeked', onSeekedEvent);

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

    this.unsub = () => {
      sub.unsubscribe();
      seekSub.unsubscribe();
      video.removeEventListener('timeupdate', tick);
      video.removeEventListener('play', onPlayEvent);
      video.removeEventListener('pause', onPauseEvent);
      video.removeEventListener('seeked', onSeekedEvent);
    };
  }

  ngOnDestroy(): void {
    if (this.statusTimer) {
      clearTimeout(this.statusTimer);
    }
    this.clearActiveTrack();
    if (this.id) {
      this.signalr.leaveGroup(this.id);
    }
    this.signalr.disconnect();
    this.unsub?.();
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
    if (this.subtitleMenuOpen) {
      this.subtitleMenuOpen = false;
      this.subtitleView.set('main');
      return;
    }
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
    if (!this.subtitlesInitialized) {
      this.subtitlesInitialized = true;
      void this.initializeSubtitles();
    }
  }

  onPlaying(): void {
    this.loading.set(false);
    this.playing.set(true);
    if (!this.subtitlesInitialized) {
      this.subtitlesInitialized = true;
      void this.initializeSubtitles();
    }
  }

  private async initializeSubtitles(): Promise<void> {
    if (!this.id) return;

    const localRes = await firstValueFrom(
      this.subtitleService.getLocalSubtitles(this.id, this.folder),
    );
    const localTracks = localRes.subtitles ?? [];
    this.localSubtitles.set(localTracks);

    // 1. Auto-load local/saved subtitle matching preferred language
    const preferredLang = this.subtitleService.getPreferredLanguage();
    const matchingLocal = localTracks.find(
      (t) => t.language.toLowerCase() === preferredLang.toLowerCase(),
    );
    if (matchingLocal) {
      await this.activateLocalTrack(matchingLocal);
      return;
    }

    // 2. Fallback: auto-fetch best match from OpenSubtitles if enabled
    if (!this.subtitleService.getAutoFetchEnabled() || !this.title) {
      return;
    }

    const preferHi = this.subtitleService.getPreferHearingImpaired();
    const searchRes = await firstValueFrom(
      this.subtitleService.searchOnline({
        query: this.title,
        language: preferredLang,
        movieId: this.id,
        folder: this.folder,
        tmdbId: this.tmdbId,
        year: this.year,
        hearingImpaired: preferHi ? 'include' : 'exclude',
      }),
    );

    const best = searchRes.results[0];
    if (!best?.fileId) {
      return;
    }

    const fetched = await firstValueFrom(
      this.subtitleService.fetchAndSave({
        fileId: String(best.fileId),
        movieId: this.id,
        folder: this.folder,
        language: best.language || preferredLang,
        hearingImpaired: best.hearingImpaired,
        forced: best.forced,
        fileName: best.fileName,
      }),
    );

    if (fetched?.track) {
      this.upsertLocalTrack(fetched.track);
      await this.activateLocalTrack(fetched.track);
      this.flashStatus(`Loaded ${fetched.track.label}`);
    }
  }

  private upsertLocalTrack(track: SubtitleTrack): void {
    const existing = this.localSubtitles().filter((t) => t.id !== track.id);
    this.localSubtitles.set([track, ...existing]);
  }

  async activateLocalTrack(track: SubtitleTrack): Promise<void> {
    const video = this.videoRef?.nativeElement;
    if (!video) return;

    this.subtitleMenuOpen = false;
    this.subtitleView.set('main');

    const blobUrl = await this.subtitleService.getLocalVttBlobUrl(track.id, this.folder);
    if (!blobUrl) {
      this.flashStatus('Failed to load subtitle file');
      return;
    }

    this.clearActiveTrack();
    this.activeBlobUrl = blobUrl;
    this.subtitleOffset.set(0);

    const trackElement = document.createElement('track');
    trackElement.kind = 'captions';
    trackElement.label = track.label;
    trackElement.srclang = track.language || 'und';
    trackElement.src = blobUrl;
    trackElement.default = true;

    const enableTrack = () => {
      for (let i = 0; i < video.textTracks.length; i++) {
        video.textTracks[i].mode = 'disabled';
      }
      if (trackElement.track) {
        trackElement.track.mode = 'showing';
        this.snapshotOriginalCueTimings(trackElement.track);
      }
    };

    trackElement.addEventListener('load', enableTrack, { once: true });
    video.appendChild(trackElement);
    this.activeTrackElement = trackElement;

    enableTrack();
    setTimeout(enableTrack, 100);

    this.activeSubtitleId.set(track.id);
    this.flashStatus(`Subtitles: ${track.label}`);
  }

  disableSubtitles(): void {
    this.subtitleMenuOpen = false;
    this.subtitleView.set('main');
    this.clearActiveTrack();
    this.activeSubtitleId.set(null);
    this.subtitleOffset.set(0);
    this.flashStatus('Subtitles off');
  }

  private clearActiveTrack(): void {
    const video = this.videoRef?.nativeElement;
    if (video) {
      for (let i = 0; i < video.textTracks.length; i++) {
        video.textTracks[i].mode = 'disabled';
      }
      video.querySelectorAll('track').forEach((t) => t.remove());
    }
    if (this.activeBlobUrl) {
      URL.revokeObjectURL(this.activeBlobUrl);
      this.activeBlobUrl = null;
    }
    this.activeTrackElement = null;
    this.originalCueTimings.clear();
  }

  private snapshotOriginalCueTimings(textTrack: TextTrack): void {
    this.originalCueTimings.clear();
    const cues = textTrack.cues;
    if (!cues) return;
    for (let i = 0; i < cues.length; i++) {
      const cue = cues[i] as VTTCue;
      this.originalCueTimings.set(cue, { start: cue.startTime, end: cue.endTime });
    }
  }

  adjustOffset(deltaSeconds: number): void {
    const next = Math.round((this.subtitleOffset() + deltaSeconds) * 10) / 10;
    this.applyOffset(next);
  }

  resetOffset(): void {
    this.applyOffset(0);
  }

  private applyOffset(offsetSeconds: number): void {
    this.subtitleOffset.set(offsetSeconds);
    const track = this.activeTrackElement?.track;
    const cues = track?.cues;
    if (!cues) return;

    if (this.originalCueTimings.size === 0) {
      this.snapshotOriginalCueTimings(track);
    }

    for (let i = 0; i < cues.length; i++) {
      const cue = cues[i] as VTTCue;
      const base = this.originalCueTimings.get(cue);
      if (!base) continue;
      cue.startTime = Math.max(0, base.start + offsetSeconds);
      cue.endTime = Math.max(cue.startTime + 0.1, base.end + offsetSeconds);
    }
  }

  toggleSubtitles(): void {
    this.subtitleMenuOpen = !this.subtitleMenuOpen;
    if (this.subtitleMenuOpen) {
      this.subtitleView.set('main');
    }
  }

  openBrowseView(language: string | null = null): void {
    if (language) {
      this.searchLanguage = language;
    } else if (!this.searchLanguage) {
      this.searchLanguage = this.subtitleService.getPreferredLanguage();
    }
    this.searchQuery = this.title || '';
    this.subtitleView.set('browse');
    this.runOnlineSearch();
  }

  backToMainSubtitleMenu(): void {
    this.subtitleView.set('main');
  }

  runOnlineSearch(): void {
    const trimmed = this.searchQuery.trim();
    const isCustom =
      trimmed.length > 0 &&
      this.title.trim().length > 0 &&
      trimmed.toLowerCase() !== this.title.trim().toLowerCase();

    this.searchLoading.set(true);
    this.searchError.set(null);
    this.searchHasRun.set(true);

    this.subtitleService
      .searchOnline({
        query: trimmed || this.title,
        language: this.searchLanguage,
        movieId: this.id,
        folder: this.folder,
        tmdbId: isCustom ? null : this.tmdbId,
        year: isCustom ? null : this.year,
        hearingImpaired: this.searchHearingImpaired,
        customQuery: isCustom,
      })
      .subscribe((res) => {
        this.searchLoading.set(false);
        this.searchMovieHash.set(res.movieHash ?? null);
        this.searchResults.set(res.results ?? []);
        if (res.error) {
          this.searchError.set(res.error);
        }
      });
  }

  selectOnlineSubtitle(item: SubtitleTrack): void {
    if (!item.fileId || this.downloadingFileId() !== null) return;

    this.downloadingFileId.set(item.fileId);
    this.searchError.set(null);

    this.subtitleService
      .fetchAndSave({
        fileId: String(item.fileId),
        movieId: this.id,
        folder: this.folder,
        language: item.language || this.searchLanguage,
        hearingImpaired: item.hearingImpaired,
        forced: item.forced,
        fileName: item.fileName,
      })
      .subscribe(async (fetched) => {
        this.downloadingFileId.set(null);
        if (!fetched?.track) {
          this.searchError.set('Download failed. Check your quota or try another result.');
          return;
        }
        this.upsertLocalTrack(fetched.track);
        await this.activateLocalTrack(fetched.track);
        if (fetched.remainingDownloads != null) {
          this.flashStatus(
            `Saved ${fetched.track.label} (${fetched.remainingDownloads} downloads left today)`,
          );
        }
      });
  }

  getLanguageLabel(code: string): string {
    return this.languages().find((l) => l.code === code)?.name ?? code.toUpperCase();
  }

  formatDownloads(count: number): string {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(count >= 10000 ? 0 : 1)}k`;
    }
    return String(count);
  }

  private flashStatus(message: string): void {
    this.subtitleStatus.set(message);
    if (this.statusTimer) {
      clearTimeout(this.statusTimer);
    }
    this.statusTimer = setTimeout(() => this.subtitleStatus.set(null), 2500);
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

  formatOffset(seconds: number): string {
    const sign = seconds > 0 ? '+' : '';
    return `${sign}${seconds.toFixed(1)}s`;
  }
}
