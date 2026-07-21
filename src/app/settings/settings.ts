import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-settings',
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings {
  moviesFolder = '';
  saved = false;

  constructor() {
    const stored = localStorage.getItem('moviesFolder');
    if (stored !== null) {
      this.moviesFolder = stored;
    }
  }

  save(): void {
    localStorage.setItem('moviesFolder', this.moviesFolder);
    this.saved = true;
    setTimeout(() => (this.saved = false), 2000);
  }
}
