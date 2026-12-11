import { Service } from '@angular/core';
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable, ReplaySubject } from 'rxjs';
import { Activity, ActivityType, Monitor, ActivityNew } from '../models/gym-models';

@Injectable({
  providedIn: 'root'
})

@Service()
export class GymApi {

  static readonly urlActivityTypes = 'http://localhost:3000/activity-types';

  static readonly urlMonitors = 'http://localhost:3000/monitors';

  static readonly urlActivities = 'http://localhost:3000/activities';

  updateSubject: ReplaySubject<any> = new ReplaySubject();

  changesOnActivities: Observable<any> =
    this.updateSubject.asObservable();


  constructor(private http: HttpClient) { }


  // LISTAR TIPOS DE ACTIVIDAD
  listarActivityTypes(): Observable<HttpResponse<ActivityType[]>> {
    return this.http
    .get<ActivityType[]>(GymApi.urlActivityTypes, { observe: 'response' } );
  }

  // LISTAR MONITORES
  listarMonitores(): Observable<HttpResponse<Monitor[]>> {
    return this.http
    .get<Monitor[]>(GymApi.urlMonitors, { observe: 'response' });
  }

  // LISTAR ACTIVIDADES
  listarActividades(): Observable<HttpResponse<Activity[]>> {
    return this.http
    .get<Activity[]>(GymApi.urlActivities, { observe: 'response' });
  }

  // AÑADIR ACTIVIDAD
  anadirActividad(
    actividad: ActivityNew
  ): Observable<Activity> {

    return this.http.post<Activity>(
      GymApi.urlActivities,
      actividad
    );

  }


  // NOTIFICAR ACTUALIZACIONES
  notifyUpdateActivity(data: any) {

    this.updateSubject.next(data);

  }

}
