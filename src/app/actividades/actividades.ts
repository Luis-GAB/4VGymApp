import { Component, signal } from '@angular/core';
import { Calendar } from './calendar/calendar';
import { FormsModule } from '@angular/forms';
import { Popup } from './popup/popup';

@Component({
  imports: [Calendar, FormsModule, Popup],
  selector: 'app-actividades',
  styleUrl: './actividades.scss',
  templateUrl: './actividades.html',
})
export class Actividades {

  textoFecha: string = 'Selecciona una fecha';
  fechaSeleccionada: Date | null = null;
  //showPopup = false;
  tipoActividad = '';

  showPopup = signal(false);

  openPopup(): void {
    this.showPopup.set(true);
  }

  closePopup(): void {
    this.showPopup.set(false);
  }


  saveActivity(): void {
    this.closePopup();
  }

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
