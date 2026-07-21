import { Routes } from '@angular/router';
import { Films } from './films/films';
import { Series } from './series/series';
import { FilmDetails } from './film-details/film-details';
import { Anime } from './anime/anime';
import { Settings } from './settings/settings';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'films',
    pathMatch: 'full',
  },
  {
    path: 'films',
    component: Films,
  },
  {
    path: 'film/:id',
    component: FilmDetails,
  },
  {
    path: 'series',
    component: Series,
  },
  {
    path: 'series/:id',
    component: FilmDetails,
  },
  {
    path: 'anime',
    component: Anime,
  },
  {
    path: 'anime/:id',
    component: FilmDetails,
  },
  {
    path: 'settings',
    component: Settings,
  },
  {
    path: '**',
    redirectTo: 'films',
  },
];

export default routes;
