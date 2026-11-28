import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AreasService } from './services/areas.service'; // 👈 Ruta corregida
import { Area } from './models/area.model'; // 👈 Ruta corregida

@Component({
  selector: 'app-areas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './areas.component.html',
  styleUrl: './areas.component.css',
})
export class AreasComponent implements OnInit {
  areas: Area[] = [];
  areasFiltradas: Area[] = [];
  cargando: boolean = false;

  filtro: string = '';
  estadoFiltro: number | null = 1;

  paginaActual: number = 1;
  itemsPorPagina: number = 10;

  mostrarModalCrear: boolean = false;
  mostrarModalEditar: boolean = false;
  mostrarModalEliminar: boolean = false;
  mostrarModalHabilitar: boolean = false;
  mostrarConfirmacion: boolean = false;

  areaSeleccionada: Area | null = null;
  mensajeConfirmacion: string = '';
  accionConfirmar: (() => void) | null = null;

  formArea: any = { nombre: '', };
  mostrarToast: boolean = false;
  mensajeToast: string = '';
  tipoToast: 'success' | 'warning' | 'info' = 'info';
  private toastTimeout: any;

  constructor(private areasService: AreasService) {}

  ngOnInit(): void {
    this.cargarAreas();
  }

  cargarAreas(): void {
    this.cargando = true;
    this.areasService
      .listar(this.filtro || undefined, this.estadoFiltro === null ? undefined : this.estadoFiltro)
      .subscribe({
        next: (data: Area[]) => {

          this.areas = data;
          this.areasFiltradas = data;
          this.paginaActual = 1;
          this.cargando = false;
        },
        error: (err: any) => {
          // 👈 TIPO CORREGIDO
          console.error('Error:', err);
          this.cargando = false;
        },
      });
  }

  buscar(): void {
    this.cargarAreas();
  }

  cambiarFiltroEstado(estado: number | null): void {
    this.estadoFiltro = estado;
    this.cargarAreas();
  }

  get areasPaginadas(): Area[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.areasFiltradas.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.areasFiltradas.length / this.itemsPorPagina));
  }

  get paginasArray(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  cambiarPagina(p: number): void {
    if (p >= 1 && p <= this.totalPaginas) this.paginaActual = p;
  }

  showToast(mensaje: string, tipo: 'success' | 'warning' | 'info' = 'info'): void {
    this.mensajeToast = mensaje;
    this.tipoToast = tipo;
    this.mostrarToast = true;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => (this.mostrarToast = false), 3000);
  }

  abrirCrear(): void {
    this.formArea = { nombre: '' ,observacion: ''};
    this.mostrarModalCrear = true;
  }

  guardarArea(): void {
    if (!this.formArea.nombre || !this.formArea.nombre.trim()) {
      this.showToast('El nombre del área es obligatorio', 'warning');
      return;
    }

    this.mensajeConfirmacion = '¿Está seguro de guardar esta área?';
    this.accionConfirmar = () => {
      this.areasService.crear(this.formArea).subscribe({
        next: () => {
          this.mostrarModalCrear = false;
          this.mostrarConfirmacion = false;
          this.showToast('Área creada correctamente', 'success');
          this.cargarAreas();
        },
        error: (err: any) => {
          // 👈 TIPO CORREGIDO
          this.showToast('Error: ' + (err.error?.message || 'No se pudo crear'), 'warning');
          this.mostrarConfirmacion = false;
        },
      });
    };
    this.mostrarConfirmacion = true;
  }

  abrirEditar(area: Area): void {
    this.areaSeleccionada = area;
    this.formArea = { nombre: area.nombre};
    this.mostrarModalEditar = true;
  }

  guardarEdicion(): void {
    if (!this.areaSeleccionada) return;
    if (!this.formArea.nombre || !this.formArea.nombre.trim()) {
      this.showToast('El nombre del área es obligatorio', 'warning');
      return;
    }

    this.mensajeConfirmacion = '¿Está seguro de modificar esta área?';
    this.accionConfirmar = () => {
      this.areasService.modificar(this.areaSeleccionada!.coda, this.formArea).subscribe({
        next: () => {
          this.mostrarModalEditar = false;
          this.mostrarConfirmacion = false;
          this.showToast('Área modificada correctamente', 'success');
          this.cargarAreas();
        },
        error: (err: any) => {
          // 👈 TIPO CORREGIDO
          this.showToast('Error: ' + (err.error?.message || 'No se pudo modificar'), 'warning');
          this.mostrarConfirmacion = false;
        },
      });
    };
    this.mostrarConfirmacion = true;
  }

  abrirEliminar(area: Area): void {
    this.areaSeleccionada = area;
    this.mostrarModalEliminar = true;
  }

  confirmarEliminar(): void {
    if (!this.areaSeleccionada) return;
    this.areasService.darDeBaja(this.areaSeleccionada.coda).subscribe({
      next: () => {
        this.mostrarModalEliminar = false;
        this.showToast('Área dada de baja', 'success');
        this.cargarAreas();
      },
      error: (err: any) => this.showToast('Error al eliminar: ' + err.message, 'warning'), // 👈 TIPO CORREGIDO
    });
  }

  abrirHabilitar(area: Area): void {
    if (area.estado === 1) {
      this.showToast('El área ya está habilitada', 'warning');
      return;
    }
    this.areaSeleccionada = area;
    this.mostrarModalHabilitar = true;
  }

  confirmarHabilitar(): void {
    if (!this.areaSeleccionada) return;
    this.areasService.habilitar(this.areaSeleccionada.coda).subscribe({
      next: () => {
        this.mostrarModalHabilitar = false;
        this.showToast('Área habilitada correctamente', 'success');
        this.cargarAreas();
      },
      error: (err: any) => this.showToast('Error al habilitar: ' + err.message, 'warning'), // 👈 TIPO CORREGIDO
    });
  }

  confirmarAccion(): void {
    if (this.accionConfirmar) this.accionConfirmar();
  }

  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.accionConfirmar = null;
  }
}
