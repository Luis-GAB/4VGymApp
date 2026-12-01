import { Routes } from '@angular/router';
import { Navbar } from './navbar/navbar';
import { Actividades } from './actividades/actividades';

export const routes: Routes = [
    { path: '', redirectTo: 'navbar', pathMatch: 'full' },
    { path: 'navbar', component: Navbar },
    { path: 'actividades', component: Actividades },
];
