import { Injectable, signal } from '@angular/core';

export interface Library {
  id: string;
  name: string;
  folder: string;
}

const STORAGE_KEY = 'libraries';

@Injectable({ providedIn: 'root' })
export class LibraryService {
  libraries = signal<Library[]>(this.load());

  private load(): Library[] {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  addLibrary(name: string, folder: string): Library {
    const id = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const entry: Library = { id, name: name.trim().toUpperCase(), folder: folder.trim() };
    const updated = [...this.libraries().filter((l) => l.id !== id), entry];
    this.libraries.set(updated);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return entry;
  }

  getById(id: string): Library | undefined {
    return this.libraries().find((l) => l.id === id);
  }

  removeLibrary(id: string): void {
    const updated = this.libraries().filter((l) => l.id !== id);
    this.libraries.set(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  updateFolder(id: string, folder: string): void {
    const updated = this.libraries().map((l) =>
      l.id === id ? { ...l, folder: folder.trim() } : l,
    );
    this.libraries.set(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }
}
