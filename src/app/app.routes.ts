import { Routes } from '@angular/router';
import { Navbar } from './navbar/navbar';

export const routes: Routes = [
    { path: '', redirectTo: 'navbar', pathMatch: 'full' },
    { path: 'navbar', component: Navbar },
];
