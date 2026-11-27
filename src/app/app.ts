import { Component, signal } from '@angular/core';
import { Navbar } from './navbar/navbar';
//import { RouterOutlet } from '@angular/router';

@Component({
  imports: [ Navbar],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('4VGymApp');
}
