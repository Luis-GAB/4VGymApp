import { Routes } from '@angular/router';
import { Actividades } from './actividades/actividades';
import { Monitores } from './monitores/monitores';

export const routes: Routes = [
    { path: '', redirectTo: 'actividades', pathMatch: 'full' },
    { path: 'actividades', component: Actividades },
    { path: 'monitores', component: Monitores }
    //{ path: 'navbar', component: Navbar },
];
