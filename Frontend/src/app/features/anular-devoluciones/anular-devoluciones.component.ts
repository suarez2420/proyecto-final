import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AnularDevolucionesService } from './services/anular-devoluciones.service';
import { DevolucionResponse } from '../devoluciones/models/devolucion.model';

@Component({
  selector: 'app-anular-devoluciones',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './anular-devoluciones.component.html',
  styleUrl: './anular-devoluciones.component.css',
})
export class AnularDevolucionesComponent implements OnInit, OnDestroy {
  devoluciones: DevolucionResponse[] = [];

  devolucionSeleccionada: DevolucionResponse | null = null;

  // FILTROS
  filtroFechaInicio: string = '';
  filtroFechaFin: string = '';
  filtroEstudiante: string = '';

  estadoFiltro: number | null = 1;

  // MODALES Y NOTIFICACIONES
  mostrarConfirmacion: boolean = false;
  mostrarToast: boolean = false;

  mensajeToast: string = '';
  tipoToast: 'success' | 'warning' | 'info' = 'info';

  cargando: boolean = false;

  private toastTimeout: ReturnType<typeof setTimeout> | undefined;

  constructor(private anularService: AnularDevolucionesService) {}

  ngOnInit(): void {
    this.cargarDevoluciones();
  }

  ngOnDestroy(): void {
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
  }

  // LISTAR DEVOLUCIONES
  cargarDevoluciones(): void {
    this.cargando = true;

    this.anularService.listar(this.estadoFiltro).subscribe({
      next: (data) => {
        this.devoluciones = data;

        this.cargando = false;

        // Limpiar selección anterior
        this.devolucionSeleccionada = null;
      },

      error: (err) => {
        console.error('Error al cargar devoluciones:', err);

        this.showToast('No se pudieron cargar las devoluciones', 'warning');

        this.cargando = false;
      },
    });
  }

  // DEVOLUCIONES FILTRADAS
  get devolucionesFiltradas(): DevolucionResponse[] {
    return this.devoluciones.filter((d) => {
      // FILTRO POR ESTUDIANTE
      const nombre = (d.nombreEstudiante || '').toLowerCase();

      const coincideEstudiante = nombre.includes(this.filtroEstudiante.trim().toLowerCase());

      // FILTRO POR FECHA INICIO
      const coincideFechaInicio = !this.filtroFechaInicio || d.fecha >= this.filtroFechaInicio;

      // FILTRO POR FECHA FIN
      const coincideFechaFin = !this.filtroFechaFin || d.fecha <= this.filtroFechaFin;

      return coincideEstudiante && coincideFechaInicio && coincideFechaFin;
    });
  }

  // CAMBIAR ESTADO
  cambiarFiltroEstado(estado: number | null): void {
    this.estadoFiltro = estado;

    this.devolucionSeleccionada = null;

    this.cargarDevoluciones();
  }

  // SELECCIONAR DEVOLUCION
  seleccionarDevolucion(d: DevolucionResponse): void {
    this.devolucionSeleccionada = d;
  }

  // ABRIR CONFIRMACION
  abrirConfirmacionAnular(): void {
    if (!this.devolucionSeleccionada) {
      this.showToast('Debe seleccionar una devolución', 'warning');

      return;
    }

    if (this.devolucionSeleccionada.estado === 0) {
      this.showToast('Esta devolución ya está anulada', 'warning');

      return;
    }

    this.mostrarConfirmacion = true;
  }

  // CONFIRMAR ANULACION
  confirmarAnular(): void {
    if (!this.devolucionSeleccionada) {
      return;
    }

    const codip = this.devolucionSeleccionada.codip;

    this.anularService.anular(codip).subscribe({
      next: () => {
        this.showToast('Devolución anulada correctamente', 'success');

        this.mostrarConfirmacion = false;

        this.devolucionSeleccionada = null;

        this.cargarDevoluciones();
      },

      error: (err) => {
        console.error('Error al anular:', err);

        this.showToast(
          'Error: ' + (err.error?.message || 'No se pudo anular la devolución'),
          'warning',
        );

        this.mostrarConfirmacion = false;
      },
    });
  }

  // MOSTRAR TOAST
  showToast(mensaje: string, tipo: 'success' | 'warning' | 'info' = 'info'): void {
    this.mensajeToast = mensaje;

    this.tipoToast = tipo;

    this.mostrarToast = true;

    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }

    this.toastTimeout = setTimeout(() => {
      this.mostrarToast = false;
    }, 3000);
  }
}
