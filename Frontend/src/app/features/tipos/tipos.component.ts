import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TiposService } from './services/tipos.service';
import { Tipo } from './models/tipo.model';

@Component({
  selector: 'app-tipos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tipos.component.html',
  styleUrl: './tipos.component.css',
})
export class TiposComponent implements OnInit {
  tipos: Tipo[] = [];
  tiposFiltrados: Tipo[] = [];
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

  tipoSeleccionado: Tipo | null = null;
  mensajeConfirmacion: string = '';
  accionConfirmar: (() => void) | null = null;

  formTipo: any = { nombre: '', sw: 0 };

  mostrarToast: boolean = false;
  mensajeToast: string = '';
  tipoToast: 'success' | 'warning' | 'info' = 'info';
  private toastTimeout: any;

  constructor(private tiposService: TiposService) {}

  ngOnInit(): void {
    this.cargarTipos();
  }

  cargarTipos(): void {
    this.cargando = true;
    this.tiposService
      .listar(this.filtro || undefined, this.estadoFiltro === null ? undefined : this.estadoFiltro)
      .subscribe({
        next: (data: Tipo[]) => {
          this.tipos = data;
          this.tiposFiltrados = data;
          this.paginaActual = 1;
          this.cargando = false;
        },
        error: (err: any) => {
          console.error('Error:', err);
          this.cargando = false;
        },
      });
  }

  buscar(): void {
    this.cargarTipos();
  }

  cambiarFiltroEstado(estado: number | null): void {
    this.estadoFiltro = estado;
    this.cargarTipos();
  }

  get tiposPaginados(): Tipo[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.tiposFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.tiposFiltrados.length / this.itemsPorPagina));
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
    this.formTipo = { nombre: '', sw: 0 };
    this.mostrarModalCrear = true;
  }

  guardarTipo(): void {
    if (!this.formTipo.nombre || !this.formTipo.nombre.trim()) {
      this.showToast('El nombre del tipo es obligatorio', 'warning');
      return;
    }

    this.mensajeConfirmacion = '¿Está seguro de guardar este tipo?';
    this.accionConfirmar = () => {
      this.tiposService.crear(this.formTipo).subscribe({
        next: () => {
          this.mostrarModalCrear = false;
          this.mostrarConfirmacion = false;
          this.showToast('Tipo creado correctamente', 'success');
          this.cargarTipos();
        },
        error: (err: any) => {
          this.showToast('Error: ' + (err.error?.message || 'No se pudo crear'), 'warning');
          this.mostrarConfirmacion = false;
        },
      });
    };
    this.mostrarConfirmacion = true;
  }

  abrirEditar(tipo: Tipo): void {
    this.tipoSeleccionado = tipo;
    this.formTipo = { nombre: tipo.nombre, sw: tipo.sw };
    this.mostrarModalEditar = true;
  }

  guardarEdicion(): void {
    if (!this.tipoSeleccionado) return;
    if (!this.formTipo.nombre || !this.formTipo.nombre.trim()) {
      this.showToast('El nombre del tipo es obligatorio', 'warning');
      return;
    }

    this.mensajeConfirmacion = '¿Está seguro de modificar este tipo?';
    this.accionConfirmar = () => {
      this.tiposService.modificar(this.tipoSeleccionado!.coditipo, this.formTipo).subscribe({
        next: () => {
          this.mostrarModalEditar = false;
          this.mostrarConfirmacion = false;
          this.showToast('Tipo modificado correctamente', 'success');
          this.cargarTipos();
        },
        error: (err: any) => {
          this.showToast('Error: ' + (err.error?.message || 'No se pudo modificar'), 'warning');
          this.mostrarConfirmacion = false;
        },
      });
    };
    this.mostrarConfirmacion = true;
  }

  abrirEliminar(tipo: Tipo): void {
    this.tipoSeleccionado = tipo;
    this.mostrarModalEliminar = true;
  }

  confirmarEliminar(): void {
    if (!this.tipoSeleccionado) return;
    this.tiposService.darDeBaja(this.tipoSeleccionado.coditipo).subscribe({
      next: () => {
        this.mostrarModalEliminar = false;
        this.showToast('Tipo dado de baja', 'success');
        this.cargarTipos();
      },
      error: (err: any) => this.showToast('Error al eliminar: ' + err.message, 'warning'),
    });
  }

  abrirHabilitar(tipo: Tipo): void {
    if (tipo.estado === 1) {
      this.showToast('El tipo ya está habilitado', 'warning');
      return;
    }
    this.tipoSeleccionado = tipo;
    this.mostrarModalHabilitar = true;
  }

  confirmarHabilitar(): void {
    if (!this.tipoSeleccionado) return;
    this.tiposService.habilitar(this.tipoSeleccionado.coditipo).subscribe({
      next: () => {
        this.mostrarModalHabilitar = false;
        this.showToast('Tipo habilitado correctamente', 'success');
        this.cargarTipos();
      },
      error: (err: any) => this.showToast('Error al habilitar: ' + err.message, 'warning'),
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
