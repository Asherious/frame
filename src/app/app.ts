import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ScrambleDirective } from './scramble';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet, ScrambleDirective, NgClass],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  sidebarOpen = false;

  profileOpen = false;

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  toggleProfile() {
    this.profileOpen = !this.profileOpen;
  }

  protected readonly title = signal('project-films');
}
