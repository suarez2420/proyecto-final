import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RolesService } from './services/roles.service';
import { Rol } from './models/rol.model';
type ToastType = 'success' | 'warning' | 'info';
@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './roles.html',
  styleUrl: './roles.css',
})
export class RolesComponent implements OnInit {
  roles: Rol[] = [];
  rolesPaginados: Rol[] = [];

  // Filtros
  filtro: string = '';
  estadoFiltro: number | null = 1;

  // Paginación
  paginaActual: number = 1;
  elementosPorPagina: number = 15;
  totalPaginas: number = 0;
  paginasArray: number[] = [];

  // Modales
  mostrarModalCrear: boolean = false;
  mostrarModalEditar: boolean = false;
  mostrarModalEliminar: boolean = false;
  mostrarModalHabilitar: boolean = false;

  // Variables de Confirmación Genérica
  mostrarConfirmacion: boolean = false;
  mensajeConfirmacion: string = '';
  accionConfirmar: (() => void) | null = null;

  // Variables de datos
  rolSeleccionado: Rol | null = null;
  rolParaHabilitar: Rol | null = null;
  formRol: any = { nombre: '' };

  // Toast
  mostrarToast: boolean = false;
  mensajeToast: string = '';
  tipoToast: ToastType = 'info';
  private toastTimeout: any;

  constructor(private rolesService: RolesService) {}

  ngOnInit(): void {
    this.cargarRoles();
  }

  cargarRoles(): void {
    this.rolesService.listar(this.filtro, this.estadoFiltro).subscribe((data) => {
      this.roles = data;
      this.actualizarPaginacion();
    });
  }

  buscar(): void {
    this.paginaActual = 1;
    this.cargarRoles();
  }

  cambiarFiltroEstado(estado: number | null): void {
    this.estadoFiltro = estado;
    this.paginaActual = 1;
    this.cargarRoles();
  }

  actualizarPaginacion(): void {
    this.totalPaginas = Math.ceil(this.roles.length / this.elementosPorPagina);
    this.paginasArray = Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
    if (this.paginaActual > this.totalPaginas && this.totalPaginas > 0) {
      this.paginaActual = this.totalPaginas;
    }
    const inicio = (this.paginaActual - 1) * this.elementosPorPagina;
    this.rolesPaginados = this.roles.slice(inicio, inicio + this.elementosPorPagina);
  }

  cambiarPagina(n: number): void {
    if (n >= 1 && n <= this.totalPaginas) {
      this.paginaActual = n;
      this.actualizarPaginacion();
    }
  }

  // --- CREAR ---
  abrirCrear(): void {
    this.formRol = { nombre: '' };
    this.mostrarModalCrear = true;
  }

  guardarCrear(): void {
    if (!this.formRol.nombre.trim()) {
      this.showToast('El nombre es obligatorio', 'warning');
      return;
    }
    this.mensajeConfirmacion = '¿Seguro de crear este Rol?';
    this.accionConfirmar = () => {
      this.rolesService.crear(this.formRol).subscribe({
        next: () => {
          this.showToast('Rol creado correctamente', 'success');
          this.mostrarModalCrear = false;
          this.cargarRoles();
        },
        error: () => this.showToast('Error al crear', 'warning'),
      });
    };
    this.mostrarConfirmacion = true;
  }

  // --- EDITAR ---
  abrirEditar(r: Rol): void {
    this.rolSeleccionado = r;
    this.formRol = { nombre: r.nombre }; // Copiamos el nombre actual
    this.mostrarModalEditar = true;
  }

  guardarEditar(): void {
    if (!this.formRol.nombre.trim()) {
      this.showToast('El nombre es obligatorio', 'warning');
      return;
    }
    this.mensajeConfirmacion = '¿Seguro de modificar este Rol?';
    this.accionConfirmar = () => {
      this.rolesService.modificar(this.rolSeleccionado!.codr, this.formRol).subscribe({
        next: () => {
          this.showToast('Rol modificado correctamente', 'success');
          this.mostrarModalEditar = false;
          this.cargarRoles();
        },
        error: () => this.showToast('Error al modificar', 'warning'),
      });
    };
    this.mostrarConfirmacion = true;
  }

  abrirEliminar(r: Rol): void {
    if (r.estado === 0) {
      this.showToast('El rol ya se encuentra dado de baja', 'info');
      return;
    }
    this.rolSeleccionado = r;
    this.mostrarModalEliminar = true;
  }

  confirmarEliminar(): void {
    this.rolesService.darDeBaja(this.rolSeleccionado!.codr).subscribe({
      next: () => {
        this.showToast('Rol dado de baja', 'success');
        this.mostrarModalEliminar = false;
        this.cargarRoles();
      },
      error: () => this.showToast('Error al dar de baja', 'warning'),
    });
  }

  abrirHabilitar(r: Rol): void {
    // 1. Verificamos si el rol ya está activo
    if (r.estado === 1) {
      this.showToast('El rol ya se encuentra habilitado', 'info');
      return; // Detenemos la ejecución
    }

    // 2. Si está de baja (estado === 0), abrimos el modal de confirmación
    this.rolParaHabilitar = r;
    this.mostrarModalHabilitar = true;
  }

  confirmarHabilitar(): void {
    if (!this.rolParaHabilitar) return;

    this.rolesService.habilitar(this.rolParaHabilitar.codr).subscribe({
      next: () => {
        this.showToast('Rol habilitado correctamente', 'success');
        this.mostrarModalHabilitar = false;
        this.cargarRoles();
      },
      error: () => this.showToast('Error al habilitar el rol', 'warning'),
    });
  }

  // --- CONFIRMACIÓN GENÉRICA (Para Crear y Editar) ---
  confirmarAccion(): void {
    if (this.accionConfirmar) {
      this.accionConfirmar();
    }
    this.mostrarConfirmacion = false;
    this.accionConfirmar = null;
  }

  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.accionConfirmar = null;
  }

  // --- TOAST ---
  showToast(mensaje: string, tipo: ToastType = 'info'): void {
    this.mensajeToast = mensaje;
    this.tipoToast = tipo;
    this.mostrarToast = true;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => (this.mostrarToast = false), 3000);
  }
}
