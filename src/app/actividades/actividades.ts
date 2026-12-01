import { Component } from '@angular/core';
import { Calendar } from './calendar/calendar';

@Component({
  imports: [Calendar],
  selector: 'app-actividades',
  styleUrl: './actividades.scss',
  templateUrl: './actividades.html',
})
export class Actividades {

  textoFecha: string = 'Selecciona una fecha';
  fechaSeleccionada: Date | null = null;

  onDateApplied(date: Date): void {
    this.fechaSeleccionada = date;
    this.textoFecha = date.toLocaleDateString('es-ES');
  }

  diaPasado(): void {
    if (this.fechaSeleccionada) {
      this.fechaSeleccionada.setDate(this.fechaSeleccionada.getDate() - 1);
    }
    this.textoFecha = this.fechaSeleccionada?.toLocaleDateString('es-ES') || 'Selecciona una fecha';
  }

  diaSiguiente(): void {
    if (this.fechaSeleccionada) {
      this.fechaSeleccionada.setDate(this.fechaSeleccionada.getDate() + 1);
    }
    this.textoFecha = this.fechaSeleccionada?.toLocaleDateString('es-ES') || 'Selecciona una fecha';
  }

}
