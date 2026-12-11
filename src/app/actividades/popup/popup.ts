
import { Component, OnInit, computed, inject, output, signal } from '@angular/core';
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

  constructor(private gymService: GymApi) { }

  // Evento para comunicar el cierre al componente padre
  close = output<void>();

  // Estados reactivos
  activityTypes = signal<ActivityType[]>([]);
  monitors = signal<Monitor[]>([]);

  loading = signal(true);
  saving = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  // Estado de las selecciones
  selectedActivityTypeId = signal<number | null>(null);
  selectedMonitorIds = signal<number[]>([]);

  // Formulario
  activityForm = this.fb.group({
    activityTypeId: this.fb.control<number | null>(
      null,
      Validators.required
    ),

    monitorIds: this.fb.nonNullable.control<number[]>(
      [],
      Validators.required
    ),

    dateStart: ['', Validators.required],
    dateEnd: ['', Validators.required]
  });

  // Número de monitores necesarios para la actividad
  monitorLimit = computed(() => {

    const selectedId = this.selectedActivityTypeId();

    const selectedActivity = this.activityTypes().find(
      activity => Number(activity.id) === selectedId
    );

    return selectedActivity?.['number-monitors'] ?? 0;

  });

  // Monitores habilitados para el tipo de actividad seleccionado
  availableMonitors = computed(() => {

    const selectedId = this.selectedActivityTypeId();

    if (selectedId === null) {
      return [];
    }

    return this.monitors().filter(monitor =>
      monitor.activity_type_ids.includes(selectedId)
    );

  });

  // Carga inicial
  ngOnInit(): void {

    this.loading.set(true);
    this.errorMessage.set('');

    forkJoin({
      activityTypes: this.gymService.listarActivityTypes(),
      monitors: this.gymService.listarMonitores()
    }).subscribe({

      next: (data) => {
        this.activityTypes.set(data.activityTypes);
        this.monitors.set(data.monitors);
        console.log('MONITORES:', data.monitors);
        console.log('TIPO SELECCIONADO:', this.selectedActivityTypeId());

        console.table(
          data.monitors.map(m => ({
            nombre: m.name,
            actividades: m.activity_type_ids
          }))
        );

        this.loading.set(false);

        console.log('TODOS LOS DATOS CARGADOS');
      },

      error: (error) => {
        console.error('ERROR AL CARGAR EL POPUP:', error);

        this.errorMessage.set('No se pudieron cargar los datos.');
        this.loading.set(false);
      }

    });
  }

  // Cuando cambia el tipo de actividad
  onActivityTypeChange(): void {

    const selectedId = this.activityForm.controls.activityTypeId.value;

    this.selectedActivityTypeId.set(selectedId);

    this.selectedMonitorIds.set([]);

    this.activityForm.controls.monitorIds.setValue([]);

    this.errorMessage.set('');

    console.log('ID SELECCIONADO:', selectedId);
    console.log('MONITORES DISPONIBLES:', this.availableMonitors());
  }

  // Seleccionar o deseleccionar un monitor
  onMonitorChange(monitorId: number, event: Event): void {

    const checked = (event.target as HTMLInputElement).checked;
    const currentIds = this.selectedMonitorIds();

    let updatedIds: number[];

    if (checked) {

      if (currentIds.length >= this.monitorLimit()) {
        return;
      }

      updatedIds = [...currentIds, monitorId];

    } else {

      updatedIds = currentIds.filter(id => id !== monitorId);

    }

    this.selectedMonitorIds.set(updatedIds);
    this.activityForm.controls.monitorIds.setValue(updatedIds);
  }

  // Guardar actividad
  saveActivity(): void {

    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.activityForm.invalid) {
      this.activityForm.markAllAsTouched();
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

    // Comprobar número exacto de monitores
    if (formData.monitorIds.length !== this.monitorLimit()) {
      this.errorMessage.set(
        `Debes seleccionar exactamente ${this.monitorLimit()} monitor(es).`
      );
      return;
    }

    // Comprobar que los monitores están habilitados
    const validIds = this.availableMonitors().map(m => m.id);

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

      next: (response) => {
        console.log('Actividad creada:', response);

        this.successMessage.set('Actividad creada correctamente.');
        this.saving.set(false);
      },

      error: (error) => {
        console.error('Error al guardar:', error);

        this.errorMessage.set('No se pudo guardar la actividad.');
        this.saving.set(false);
      }

    });
  }

  onMonitor1Change(event: Event): void {
    const id = Number((event.target as HTMLSelectElement).value);

    const ids = this.selectedMonitorIds();

    if (id === 0) {
      this.selectedMonitorIds.set([]);
    } else {
      this.selectedMonitorIds.set([id]);
    }

    this.activityForm.controls.monitorIds.setValue(
      this.selectedMonitorIds()
    );
  }

  onMonitor2Change(event: Event): void {
    const id = Number((event.target as HTMLSelectElement).value);

    const ids = this.selectedMonitorIds();

    if (id === 0) {
      this.selectedMonitorIds.set([ids[0]]);
    } else {
      this.selectedMonitorIds.set([ids[0], id]);
    }

    this.activityForm.controls.monitorIds.setValue(
      this.selectedMonitorIds()
    );
  }
}
