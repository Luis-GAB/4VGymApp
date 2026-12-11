import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { GymApi } from '../../services/gym-api';

import {
  ActivityType,
  Monitor,
  Activity,
  ActivityNew
} from '../../models/gym-models';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  selector: 'app-popup',
  styleUrl: './popup.scss',
  templateUrl: './popup.html',
})

export class Popup implements OnInit {

  private fb = inject(FormBuilder);

  // Arrays donde guardaremos los datos de la API
  activities: Activity[] = [];

  activityTypes: ActivityType[] = [];

  monitors: Monitor[] = [];

  constructor(private gymService: GymApi) {}

  loading = true;
  saving = false;

  errorMessage = '';
  successMessage = '';

  // Formulario del Popup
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

  // Cargar los datos al iniciar el componente
  ngOnInit(): void {

    forkJoin({

      activities: this.gymService.listarActividades(),
      activityTypes: this.gymService.listarActivityTypes(),
      monitors: this.gymService.listarMonitores()

    }).subscribe({

      next: (data) => {

        this.activities = data.activities.body ?? [];
        this.activityTypes = data.activityTypes.body ?? [];
        this.monitors = data.monitors.body ?? [];

        console.log('Actividades:', this.activities);
        console.log('Tipos de actividad:', this.activityTypes);
        console.log('Monitores:', this.monitors);
        this.loading = false;

      },

      error: (error) => {

        console.error('Error al cargar los datos:', error);
        this.errorMessage = 'Error al cargar los datos de la API.';
        this.loading = false;

      }

    });

  }

  // Guardar una actividad
  saveActivity(): void {

    if (this.activityForm.invalid) {
      this.activityForm.markAllAsTouched();
      return;
    }

    const formData = this.activityForm.getRawValue();

    if (
      !formData.activityTypeId ||
      !formData.dateStart ||
      !formData.dateEnd
    ) {
      return;
    }

    const start = new Date(formData.dateStart);
    const end = new Date(formData.dateEnd);

    if (end <= start) {
      this.errorMessage = 'La fecha de finalización debe ser posterior al inicio.';
      return;
    }

    // Construimos el objeto con el formato de OpenAPI
    const newActivity: ActivityNew = {

      activity_type_id: formData.activityTypeId,
      monitors_id: formData.monitorIds,
      date_start: start.toISOString(),
      date_end: end.toISOString()

    };

    this.saving = true;
    this.errorMessage = '';

    // Enviar actividad al backend
    this.gymService.anadirActividad(newActivity).subscribe({

      next: (response) => {

        console.log('Actividad creada:', response);

        this.successMessage = 'Actividad creada correctamente.';

        this.saving = false;

        this.activityForm.reset({
          activityTypeId: null,
          monitorIds: [],
          dateStart: '',
          dateEnd: ''
        });

      },

      error: (error) => {

        console.error('Error al crear actividad:', error);
        this.errorMessage = 'No se pudo crear la actividad.';
        this.saving = false;

      }

    });

  }

}