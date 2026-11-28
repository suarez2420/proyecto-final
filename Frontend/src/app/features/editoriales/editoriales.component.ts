import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EditorialesService } from './services/editoriales.service';
import { Editorial } from './models/editorial.model';

@Component({
  selector: 'app-editoriales',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './editoriales.component.html',
  styleUrl: './editoriales.component.css',
})
export class EditorialesComponent implements OnInit {
  editoriales: Editorial[] = [];
  editorialesFiltradas: Editorial[] = [];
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

  editorialSeleccionada: Editorial | null = null;
  mensajeConfirmacion: string = '';
  accionConfirmar: (() => void) | null = null;

  formEditorial: any = { nombre: '' };

  mostrarToast: boolean = false;
  mensajeToast: string = '';
  tipoToast: 'success' | 'warning' | 'info' = 'info';
  private toastTimeout: any;

  constructor(private editorialesService: EditorialesService) {}

  ngOnInit(): void {
    this.cargarEditoriales();
  }

  cargarEditoriales(): void {
    this.cargando = true;
    this.editorialesService
      .listar(this.filtro || undefined, this.estadoFiltro === null ? undefined : this.estadoFiltro)
      .subscribe({
        next: (data: Editorial[]) => {
          this.editoriales = data;
          this.editorialesFiltradas = data;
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
    this.cargarEditoriales();
  }

  cambiarFiltroEstado(estado: number | null): void {
    this.estadoFiltro = estado;
    this.cargarEditoriales();
  }

  get editorialesPaginadas(): Editorial[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.editorialesFiltradas.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.editorialesFiltradas.length / this.itemsPorPagina));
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
    this.formEditorial = { nombre: '' };
    this.mostrarModalCrear = true;
  }

  guardarEditorial(): void {
    if (!this.formEditorial.nombre || !this.formEditorial.nombre.trim()) {
      this.showToast('El nombre de la editorial es obligatorio', 'warning');
      return;
    }

    this.mensajeConfirmacion = '¿Está seguro de guardar esta editorial?';
    this.accionConfirmar = () => {
      this.editorialesService.crear(this.formEditorial).subscribe({
        next: () => {
          this.mostrarModalCrear = false;
          this.mostrarConfirmacion = false;
          this.showToast('Editorial creada correctamente', 'success');
          this.cargarEditoriales();
        },
        error: (err: any) => {
          this.showToast('Error: ' + (err.error?.message || 'No se pudo crear'), 'warning');
          this.mostrarConfirmacion = false;
        },
      });
    };
    this.mostrarConfirmacion = true;
  }

  abrirEditar(editorial: Editorial): void {
    this.editorialSeleccionada = editorial;
    this.formEditorial = { nombre: editorial.nombre };
    this.mostrarModalEditar = true;
  }

  guardarEdicion(): void {
    if (!this.editorialSeleccionada) return;
    if (!this.formEditorial.nombre || !this.formEditorial.nombre.trim()) {
      this.showToast('El nombre de la editorial es obligatorio', 'warning');
      return;
    }

    this.mensajeConfirmacion = '¿Está seguro de modificar esta editorial?';
    this.accionConfirmar = () => {
      this.editorialesService
        .modificar(this.editorialSeleccionada!.code, this.formEditorial)
        .subscribe({
          next: () => {
            this.mostrarModalEditar = false;
            this.mostrarConfirmacion = false;
            this.showToast('Editorial modificada correctamente', 'success');
            this.cargarEditoriales();
          },
          error: (err: any) => {
            this.showToast('Error: ' + (err.error?.message || 'No se pudo modificar'), 'warning');
            this.mostrarConfirmacion = false;
          },
        });
    };
    this.mostrarConfirmacion = true;
  }

  abrirEliminar(editorial: Editorial): void {
    this.editorialSeleccionada = editorial;
    this.mostrarModalEliminar = true;
  }

  confirmarEliminar(): void {
    if (!this.editorialSeleccionada) return;
    this.editorialesService.darDeBaja(this.editorialSeleccionada.code).subscribe({
      next: () => {
        this.mostrarModalEliminar = false;
        this.showToast('Editorial dada de baja', 'success');
        this.cargarEditoriales();
      },
      error: (err: any) => this.showToast('Error al eliminar: ' + err.message, 'warning'),
    });
  }

  abrirHabilitar(editorial: Editorial): void {
    if (editorial.estado === 1) {
      this.showToast('La editorial ya está habilitada', 'warning');
      return;
    }
    this.editorialSeleccionada = editorial;
    this.mostrarModalHabilitar = true;
  }

  confirmarHabilitar(): void {
    if (!this.editorialSeleccionada) return;
    this.editorialesService.habilitar(this.editorialSeleccionada.code).subscribe({
      next: () => {
        this.mostrarModalHabilitar = false;
        this.showToast('Editorial habilitada correctamente', 'success');
        this.cargarEditoriales();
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
