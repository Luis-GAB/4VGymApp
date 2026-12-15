import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GymApi } from '../services/gym-api';
import { Monitor } from '../models/gym-models';

@Component({
  imports: [CommonModule],
  selector: 'app-monitores',
  styleUrl: './monitores.scss',
  templateUrl: './monitores.html',
})

export class Monitores implements OnInit {

  private gymService = inject(GymApi);

  monitores = signal<Monitor[]>([]);
  monitoresFiltrados = signal<Monitor[]>([]);
  monitoresPagina = signal<Monitor[]>([]);
  busqueda = '';
  paginaActual = 0;
  totalPaginas = 0;

  ngOnInit() {
    this.cargarMonitores();
  }

  cargarMonitores() {
    this.gymService.listarMonitores().subscribe({
      next: monitores => {
        this.monitores.set(monitores);
        this.monitoresFiltrados.set(monitores);
        this.actualizarPagina();
      },
      error: error => console.error('Error al cargar monitores:', error)
    });
  }

  filtrarMonitores() {
    const filtrados = this.monitores().filter(monitor =>
      monitor.name.toLowerCase().includes(this.busqueda.toLowerCase()) ||
      monitor.email.toLowerCase().includes(this.busqueda.toLowerCase())
    );
    this.monitoresFiltrados.set(filtrados);
    this.paginaActual = 0;
    this.actualizarPagina();
  }

  buscarMonitores(event: Event) {
    this.busqueda = (event.target as HTMLInputElement).value;
    this.filtrarMonitores();
  }

  actualizarPagina() {
    this.totalPaginas = Math.ceil(this.monitoresFiltrados().length / 3);
    const inicio = this.paginaActual * 3;
    this.monitoresPagina.set(
      this.monitoresFiltrados().slice(inicio, inicio + 3)
    );
  }

  paginaAnterior() {
    if (this.paginaActual > 0) {
      this.paginaActual--;
      this.actualizarPagina();
    }
  }

  paginaSiguiente() {
    if (this.paginaActual < this.totalPaginas - 1) {
      this.paginaActual++;
      this.actualizarPagina();
    }
  }

}
