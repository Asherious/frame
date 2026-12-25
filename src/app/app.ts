import { Component, HostListener, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ScrambleDirective } from './scramble';
import { NgClass } from '@angular/common';
import { LibraryService } from './services/library.service';
import { MovieListItem, MovieService } from './services/movie.service';

interface SearchResultItem extends MovieListItem {
  libraryId: string | null;
  libraryName: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet, FormsModule, ScrambleDirective, NgClass],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  sidebarOpen = false;
  profileOpen = false;

  showLibraryModal = false;
  newLibraryName = '';
  newLibraryFolder = '';

  contextMenuOpen = false;
  contextMenuX = 0;
  contextMenuY = 0;
  contextMenuLibraryId: string | null = null;

  searchQuery = '';
  searchOpen = false;
  searchLoading = signal(false);
  searchResults = signal<SearchResultItem[]>([]);

  constructor(
    public libraryService: LibraryService,
    private movieService: MovieService,
    private router: Router,
  ) {}

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  toggleProfile() {
    this.profileOpen = !this.profileOpen;
  }

  openNewLibraryModal() {
    this.newLibraryName = '';
    this.newLibraryFolder = '';
    this.showLibraryModal = true;
  }

  closeNewLibraryModal() {
    this.showLibraryModal = false;
  }

  createLibrary() {
    const name = this.newLibraryName.trim();
    const folder = this.newLibraryFolder.trim();
    if (!name || !folder) return;

    const lib = this.libraryService.addLibrary(name, folder);
    this.showLibraryModal = false;
    this.newLibraryName = '';
    this.newLibraryFolder = '';
    this.router.navigate(['/library', lib.id]);
  }

  openLibraryContextMenu(id: string, event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.contextMenuLibraryId = id;
    this.contextMenuX = event.clientX;
    this.contextMenuY = event.clientY;
    this.contextMenuOpen = true;
  }

  @HostListener('document:click')
  @HostListener('document:keydown.escape')
  closeOverlays() {
    this.contextMenuOpen = false;
    this.contextMenuLibraryId = null;
    this.searchOpen = false;
  }

  closeContextMenu() {
    this.contextMenuOpen = false;
    this.contextMenuLibraryId = null;
  }

  onSearchInput() {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      this.searchResults.set([]);
      this.searchOpen = false;
      this.searchLoading.set(false);
      return;
    }

    this.searchOpen = true;
    this.searchLoading.set(true);

    const sources: { libraryId: string | null; libraryName: string; folder: string }[] = [];
    const seenFolders = new Set<string>();

    const defaultFolder =
      typeof localStorage !== 'undefined' ? (localStorage.getItem('moviesFolder') ?? '').trim() : '';
    if (defaultFolder) {
      seenFolders.add(defaultFolder.toLowerCase());
      sources.push({ libraryId: null, libraryName: 'FILMS', folder: defaultFolder });
    }

    for (const lib of this.libraryService.libraries()) {
      const folder = lib.folder.trim();
      if (!folder || seenFolders.has(folder.toLowerCase())) continue;
      seenFolders.add(folder.toLowerCase());
      sources.push({ libraryId: lib.id, libraryName: lib.name, folder });
    }

    if (sources.length === 0) {
      this.searchResults.set([]);
      this.searchLoading.set(false);
      return;
    }

    const requests = sources.map((src) =>
      this.movieService.getMovies(src.folder).pipe(
        map((items) =>
          items.map((item) => ({
            ...item,
            libraryId: src.libraryId,
            libraryName: src.libraryName,
          })),
        ),
        catchError(() => of([] as SearchResultItem[])),
      ),
    );

    forkJoin(requests).subscribe((groups) => {
      const currentQuery = this.searchQuery.trim().toLowerCase();
      if (!currentQuery) {
        this.searchResults.set([]);
        this.searchLoading.set(false);
        return;
      }

      const matches = groups
        .flat()
        .filter((item) => {
          const title = (item.title ?? '').toLowerCase();
          const year = item.year ? String(item.year) : '';
          return title.includes(currentQuery) || year.includes(currentQuery);
        })
        .sort((a, b) => {
          const aStarts = a.title.toLowerCase().startsWith(currentQuery) ? 0 : 1;
          const bStarts = b.title.toLowerCase().startsWith(currentQuery) ? 0 : 1;
          if (aStarts !== bStarts) return aStarts - bStarts;
          return a.title.localeCompare(b.title);
        })
        .slice(0, 12);

      this.searchResults.set(matches);
      this.searchLoading.set(false);
    });
  }

  onSearchSubmit() {
    const first = this.searchResults()[0];
    if (first) {
      this.selectSearchResult(first);
    } else if (this.searchQuery.trim()) {
      this.onSearchInput();
    }
  }

  selectSearchResult(item: SearchResultItem) {
    this.searchOpen = false;
    this.searchQuery = '';
    this.searchResults.set([]);
    if (item.libraryId) {
      this.router.navigate(['/library', item.libraryId, item.id]);
    } else {
      this.router.navigate(['/film', item.id]);
    }
  }

  clearSearch(event: Event) {
    event.stopPropagation();
    this.searchQuery = '';
    this.searchResults.set([]);
    this.searchOpen = false;
  }

  getSearchPosterUrl(path: string | null | undefined): string {
    if (typeof path === 'string' && path.trim().length > 0) {
      return path;
    }
    return 'assets/no-poster.svg';
  }

  deleteLibraryFromMenu(event: Event) {
    event.stopPropagation();
    if (!this.contextMenuLibraryId) return;
    const id = this.contextMenuLibraryId;
    this.closeContextMenu();
    this.libraryService.removeLibrary(id);
    if (this.router.url.startsWith(`/library/${id}`)) {
      this.router.navigate(['/films']);
    }
  }

  protected readonly title = signal('frame');
}
