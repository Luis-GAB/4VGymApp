import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { GymApi } from '../../services/gym-api';
import { ActivityType, Monitor, ActivityNew } from '../../models/gym-models';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  selector: 'app-popup',
  styleUrl: './popup.scss',
  templateUrl: './popup.html',
})

export class Popup implements OnInit {

  private fb = inject(FormBuilder);
  private gymService = inject(GymApi);

  // Datos recibidos del componente padre
  fecha = input<Date | null>(null);
  horaInicio = input<string | null>(null);
  horaFin = input<string | null>(null);

  // Evento para cerrar el popup
  close = output<void>();

  // Datos de la API
  activityTypes = signal<ActivityType[]>([]);
  monitors = signal<Monitor[]>([]);

  // Estados
  loading = signal(true);
  saving = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  // Selecciones
  selectedActivityTypeId = signal<number | null>(null);
  selectedMonitorIds = signal<number[]>([]);

  // Formulario
  activityForm = this.fb.group({
    activityTypeId: this.fb.control<number | null>(null, Validators.required),
    monitorIds: this.fb.nonNullable.control<number[]>([], Validators.required),
    dateStart: ['', Validators.required],
    dateEnd: ['', Validators.required]
  });

  // Número de monitores necesarios
  monitorLimit = computed(() => {
    const selectedId = this.selectedActivityTypeId();
    const activity = this.activityTypes().find(activity => activity.id === selectedId);
    return activity?.['number-monitors'] ?? 0;
  });

  // Monitores disponibles para la actividad
  availableMonitors = computed(() => {
    const selectedId = this.selectedActivityTypeId();

    if (selectedId === null) return [];

    return this.monitors().filter(monitor =>
      monitor.activity_type_ids.includes(selectedId)
    );
  });

  // Convierte una fecha y una hora en formato datetime-local
  private convertirFecha(fecha: Date, hora: string): string {
    const [horas, minutos] = hora.split(':').map(Number);
    const nuevaFecha = new Date(fecha);

    nuevaFecha.setHours(horas, minutos, 0, 0);

    const pad = (numero: number) =>
      String(numero).padStart(2, '0');

    return `${nuevaFecha.getFullYear()}-${pad(nuevaFecha.getMonth() + 1)}-${pad(nuevaFecha.getDate())}T${pad(nuevaFecha.getHours())}:${pad(nuevaFecha.getMinutes())}`;
  }

  // Carga los tipos de actividad y los monitores
  ngOnInit(): void {
    const fecha = this.fecha();
    const inicio = this.horaInicio();
    const fin = this.horaFin();

    if (fecha && inicio && fin) {
      this.activityForm.patchValue({
        dateStart: this.convertirFecha(fecha, inicio),
        dateEnd: this.convertirFecha(fecha, fin)
      });
    }

    forkJoin({
      activityTypes: this.gymService.listarActivityTypes(),
      monitors: this.gymService.listarMonitores()
    }).subscribe({
      next: (data) => {
        this.activityTypes.set(data.activityTypes);
        this.monitors.set(data.monitors);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error al cargar los datos:', error);
        this.errorMessage.set('No se pudieron cargar los datos.');
        this.loading.set(false);
      }
    });
  }

  // Actualiza la selección al cambiar el tipo de actividad
  onActivityTypeChange(): void {
    const selectedId = this.activityForm.controls.activityTypeId.value;

    this.selectedActivityTypeId.set(selectedId);
    this.selectedMonitorIds.set([]);

    this.activityForm.controls.monitorIds.setValue([]);

    this.errorMessage.set('');
  }

  // Selecciona o deselecciona un monitor
  onMonitorChange(monitorId: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const currentIds = this.selectedMonitorIds();

    let updatedIds: number[];

    if (checked) {
      if (currentIds.length >= this.monitorLimit()) return;
      updatedIds = [...currentIds, monitorId];
    } else {
      updatedIds = currentIds.filter(id => id !== monitorId);
    }

    this.selectedMonitorIds.set(updatedIds);
    this.activityForm.controls.monitorIds.setValue(updatedIds);
  }

  // Selecciona el primer monitor
  onMonitor1Change(event: Event): void {
    const id = Number((event.target as HTMLSelectElement).value);

    const ids = id === 0 ? [] : [id];

    this.selectedMonitorIds.set(ids);
    this.activityForm.controls.monitorIds.setValue(ids);
  }

  onMonitor2Change(event: Event): void {
    const id = Number((event.target as HTMLSelectElement).value);
    const ids = this.selectedMonitorIds();

    const updatedIds = id === 0
      ? ids.slice(0, 1)
      : [...ids.slice(0, 1), id];

    this.selectedMonitorIds.set(updatedIds);
    this.activityForm.controls.monitorIds.setValue(updatedIds);
  }

  // Guarda la actividad
  saveActivity(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.activityForm.invalid) {
      this.activityForm.markAllAsTouched();
      this.errorMessage.set(
        'Completa los datos necesarios y selecciona los monitores.'
      );
      return;
    }

    const formData = this.activityForm.getRawValue();

    if (
      formData.activityTypeId === null ||
      !formData.dateStart ||
      !formData.dateEnd
    ) {
      return;
    }

    if (formData.monitorIds.length !== this.monitorLimit()) {
      this.errorMessage.set(
        `Debes seleccionar exactamente ${this.monitorLimit()} monitor(es).`
      );
      return;
    }

    const validIds = this.availableMonitors().map(monitor => monitor.id);

    if (!formData.monitorIds.every(id => validIds.includes(id))) {
      this.errorMessage.set('Has seleccionado monitores no permitidos.');
      return;
    }

    const start = new Date(formData.dateStart);
    const end = new Date(formData.dateEnd);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      this.errorMessage.set('Las fechas introducidas no son válidas.');
      return;
    }

    if (end <= start) {
      this.errorMessage.set(
        'La fecha de finalización debe ser posterior al inicio.'
      );
      return;
    }

    const newActivity: ActivityNew = {
      activity_type_id: formData.activityTypeId,
      monitors_id: formData.monitorIds,
      date_start: start.toISOString(),
      date_end: end.toISOString()
    };

    this.saving.set(true);

    this.gymService.anadirActividad(newActivity).subscribe({
      next: () => {
        this.saving.set(false);
        this.close.emit();
      },
      error: (error) => {
        console.error('ERROR COMPLETO AL GUARDAR:', error);
        console.error('RESPUESTA DEL SERVIDOR:', error.error);
        console.error('ESTADO HTTP:', error.status);

        this.errorMessage.set(
          `Error al guardar. Código: ${error.status}. ${error.error?.message ?? error.message}`
        );

        this.saving.set(false);
      }
    });
  }
}
