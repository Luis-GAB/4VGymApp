import { Component, signal } from '@angular/core';
import { Navbar } from './navbar/navbar';
import { Actividades } from './actividades/actividades';
//import { RouterOutlet } from '@angular/router';

@Component({
  imports: [ Navbar, Actividades ],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('4VGymApp');
}
