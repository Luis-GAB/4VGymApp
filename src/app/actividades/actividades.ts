import { Component } from '@angular/core';
import { Calendar } from './calendar/calendar';

@Component({
  imports: [Calendar],
  selector: 'app-actividades',
  styleUrl: './actividades.scss',
  templateUrl: './actividades.html',
})
export class Actividades {

  activityText: string = 'Selecciona una fecha';

  onDateApplied(date: Date): void {
    this.activityText = date.toLocaleDateString('es-ES');
  }

}
