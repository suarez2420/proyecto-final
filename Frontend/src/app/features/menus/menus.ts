import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MenuService } from '../../core/services/menu.service';
import { Menu } from '../../core/models/menu.model';

type ToastType = 'success' | 'warning' | 'info';

@Component({
  selector: 'app-menus',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './menus.html',
  styleUrl: './menus.css', // Si no tienes CSS, puedes borrar esta línea o crear el archivo vacío
})
export class MenusComponent implements OnInit {
  menus: Menu[] = [];
  menusPaginados: Menu[] = [];

  // Filtros
  filtro: string = '';
  estadoFiltro: number | null = 1;

  // Paginación (B-16 pide 10 elementos por página)
  paginaActual: number = 1;
  elementosPorPagina: number = 10;
  totalPaginas: number = 0;
  paginasArray: number[] = [];

  // Modales
  mostrarModalCrear: boolean = false;
  mostrarModalEditar: boolean = false;
  mostrarModalEliminar: boolean = false;
  mostrarModalHabilitar: boolean = false;

  mostrarConfirmacion: boolean = false;
  mensajeConfirmacion: string = '';
  accionConfirmar: (() => void) | null = null;

  menuSeleccionado: Menu | null = null;
  menuParaHabilitar: Menu | null = null;
  formMenu: any = { nombre: '' };

  // Toast
  mostrarToast: boolean = false;
  mensajeToast: string = '';
  tipoToast: ToastType = 'info';
  private toastTimeout: any;

  constructor(private menuService: MenuService) {}

  ngOnInit(): void {
    this.cargarMenus();
  }

  cargarMenus(): void {
    this.menuService.listar(this.filtro, this.estadoFiltro).subscribe({
      next: (data) => {
        this.menus = data;
        this.actualizarPaginacion();
      },
      error: (err) => this.showToast('Error al cargar menús', 'warning'),
    });
  }

  buscar(): void {
    this.paginaActual = 1;
    this.cargarMenus();
  }

  cambiarFiltroEstado(estado: number | null): void {
    this.estadoFiltro = estado;
    this.paginaActual = 1;
    this.cargarMenus();
  }

  actualizarPaginacion(): void {
    this.totalPaginas = Math.ceil(this.menus.length / this.elementosPorPagina);
    this.paginasArray = Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
    if (this.paginaActual > this.totalPaginas && this.totalPaginas > 0) {
      this.paginaActual = this.totalPaginas;
    }
    const inicio = (this.paginaActual - 1) * this.elementosPorPagina;
    this.menusPaginados = this.menus.slice(inicio, inicio + this.elementosPorPagina);
  }

  cambiarPagina(n: number): void {
    if (n >= 1 && n <= this.totalPaginas) {
      this.paginaActual = n;
      this.actualizarPaginacion();
    }
  }

  // --- CREAR ---
  abrirCrear(): void {
    this.formMenu = { nombre: '' };
    this.mostrarModalCrear = true;
  }

  guardarCrear(): void {
    if (!this.formMenu.nombre.trim()) {
      this.showToast('El nombre es obligatorio', 'warning');
      return;
    }
    this.mensajeConfirmacion = '¿Seguro de crear este Menú?';
    this.accionConfirmar = () => {
      this.menuService.crear(this.formMenu).subscribe({
        next: () => {
          this.showToast('Menú creado correctamente', 'success');
          this.mostrarModalCrear = false;
          this.cargarMenus();
        },
        error: () => this.showToast('Error al crear', 'warning'),
      });
    };
    this.mostrarConfirmacion = true;
  }

  // --- EDITAR ---
  abrirEditar(m: Menu): void {
    this.menuSeleccionado = m;
    this.formMenu = { nombre: m.nombre };
    this.mostrarModalEditar = true;
  }

  guardarEditar(): void {
    if (!this.formMenu.nombre.trim()) {
      this.showToast('El nombre es obligatorio', 'warning');
      return;
    }
    this.mensajeConfirmacion = '¿Seguro de modificar este Menú?';
    this.accionConfirmar = () => {
      this.menuService.modificar(this.menuSeleccionado!.codM, this.formMenu).subscribe({
        next: () => {
          this.showToast('Menú modificado correctamente', 'success');
          this.mostrarModalEditar = false;
          this.cargarMenus();
        },
        error: () => this.showToast('Error al modificar', 'warning'),
      });
    };
    this.mostrarConfirmacion = true;
  }

  abrirEliminar(m: Menu): void {
    if (m.estado === 0) {
      this.showToast('El menú ya se encuentra dado de baja', 'info');
      return;
    }
    this.menuSeleccionado = m;
    this.mostrarModalEliminar = true;
  }

  confirmarEliminar(): void {
    this.menuService.darDeBaja(this.menuSeleccionado!.codM).subscribe({
      next: () => {
        this.showToast('Menú dado de baja', 'success');
        this.mostrarModalEliminar = false;
        this.cargarMenus();
      },
      error: () => this.showToast('Error al dar de baja', 'warning'),
    });
  }

  abrirHabilitar(m: Menu): void {
    // Si el menú ya está activo, mostramos un aviso
    if (m.estado === 1) {
      this.showToast('El menú ya se encuentra habilitado', 'info'); // O 'success'
      return;
    }

    // Si está de baja, abrimos el modal
    this.menuParaHabilitar = m;
    this.mostrarModalHabilitar = true;
  }
  // Se ejecuta cuando das clic en "Aceptar" en el modal de Habilitar
  confirmarHabilitar(): void {
    if (!this.menuParaHabilitar) return;

    this.menuService.habilitar(this.menuParaHabilitar.codM).subscribe({
      next: () => {
        this.showToast('Menú habilitado correctamente', 'success');
        this.mostrarModalHabilitar = false;
        this.cargarMenus(); // Refresca la tabla
      },
      error: () => this.showToast('Error al habilitar el menú', 'warning'),
    });
  }

  // --- CONFIRMACIÓN GENÉRICA ---
  confirmarAccion(): void {
    if (this.accionConfirmar) this.accionConfirmar();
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
