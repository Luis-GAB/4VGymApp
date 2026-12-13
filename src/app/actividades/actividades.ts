
import { Component, signal, computed, inject } from '@angular/core';
import { Calendar } from './calendar/calendar';
import { Popup } from './popup/popup';

import { GymApi } from '../services/gym-api';
import { Activity } from '../models/gym-models';

interface Horario {
  inicio: string;
  fin: string;
}

@Component({
  imports: [Calendar, Popup],
  selector: 'app-actividades',
  styleUrl: './actividades.scss',
  templateUrl: './actividades.html',
})
export class Actividades {

  private gymService = inject(GymApi);

  textoFecha = 'Selecciona una fecha';

  fechaSeleccionada = signal<Date | null>(null);

  horarioSeleccionado = signal<Horario | null>(null);

  actividadSeleccionada = signal<Activity | null>(null);

  actividades = signal<Activity[]>([]);

  showPopup = signal(false);

  // Horarios fijos
  horarios: Horario[] = [
    { inicio: '10:00', fin: '11:30' },
    { inicio: '13:30', fin: '15:00' },
    { inicio: '17:30', fin: '19:00' }
  ];

  // Actividades del día seleccionado
  actividadesDelDia = computed(() => {

    const fecha = this.fechaSeleccionada();

    if (!fecha) {
      return [];
    }

    return this.actividades().filter(actividad => {

      const fechaActividad = new Date(actividad.date_start);

      return fechaActividad.getFullYear() === fecha.getFullYear()
        && fechaActividad.getMonth() === fecha.getMonth()
        && fechaActividad.getDate() === fecha.getDate();

    });

  });

  // Cargar actividades
  ngOnInit(): void {
    this.cargarActividades();
  }

  cargarActividades(): void {

    this.gymService.listarActividades().subscribe({

      next: (response) => {
        this.actividades.set(response.body ?? []);
        console.log('ACTIVIDADES:', this.actividades());
      },

      error: (error) => {
        console.error('Error al cargar actividades:', error);
      }

    });

  }

  // Abrir popup para crear
  openPopup(horario: Horario): void {

    this.horarioSeleccionado.set(horario);
    this.actividadSeleccionada.set(null);
    this.showPopup.set(true);

  }

  // Abrir popup para editar
  editActivity(actividad: Activity, horario: Horario): void {

    this.horarioSeleccionado.set(horario);
    this.actividadSeleccionada.set(actividad);
    this.showPopup.set(true);

  }

  // Cerrar popup y actualizar actividades
  closePopup(): void {

    this.showPopup.set(false);
    this.cargarActividades();

  }

  // Seleccionar fecha
  onDateApplied(date: Date): void {

    this.fechaSeleccionada.set(new Date(date));

    this.textoFecha = date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

  }

  // Día anterior
  diaPasado(): void {

    const fecha = this.fechaSeleccionada();

    if (fecha) {
      const nuevaFecha = new Date(fecha);
      nuevaFecha.setDate(nuevaFecha.getDate() - 1);
      this.onDateApplied(nuevaFecha);
    }

  }

  // Día siguiente
  diaSiguiente(): void {

    const fecha = this.fechaSeleccionada();

    if (fecha) {
      const nuevaFecha = new Date(fecha);
      nuevaFecha.setDate(nuevaFecha.getDate() + 1);
      this.onDateApplied(nuevaFecha);
    }

  }

  // Obtener hora
  obtenerHora(fecha: string): string {

    return new Date(fecha).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });

  }

  // Relacionar actividades con horarios
  horariosDelDia = computed(() => {

    return this.horarios.map(horario => {

      const actividad = this.actividadesDelDia().find(a =>
        this.obtenerHora(a.date_start) === horario.inicio &&
        this.obtenerHora(a.date_end) === horario.fin
      );

      return {
        ...horario,
        actividad: actividad
      };

    });

  });

}
