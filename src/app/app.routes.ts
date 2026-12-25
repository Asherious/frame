import { Routes } from '@angular/router';
import { Films } from './films/films';
import { FilmDetails } from './film-details/film-details';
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
    path: 'library/:libraryId',
    component: Films,
  },
  {
    path: 'library/:libraryId/:id',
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
