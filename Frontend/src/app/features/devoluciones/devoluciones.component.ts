import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Importamos desde la estructura existente de prestamos
import { PrestamosService } from '../prestamos/services/prestamos.service';
import { Prestamo } from '../prestamos/models/prestamo.model';

// Importamos lo nuevo de devoluciones
import { DevolucionesService } from './services/devoluciones.service';

@Component({
  selector: 'app-devoluciones',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './devoluciones.component.html',
  styleUrl: './devoluciones.component.css',
})
export class DevolucionesComponent implements OnInit {
  prestamos: Prestamo[] = [];
  prestamoSeleccionado: Prestamo | null = null;

  // Filtros
  filtroEstudiante: string = '';
  filtroCodPres: string = '';
  filtroFechaInicio: string = '';
  filtroFechaFin: string = '';
  estadoFiltro: number = 1;

  // Libros a devolver
  librosADevolver: number[] = [];

  // Modales y notificaciones
  mostrarConfirmacion: boolean = false;
  mostrarToast: boolean = false;
  mensajeToast: string = '';
  tipoToast: 'success' | 'warning' | 'info' = 'info';
  private toastTimeout: any;

  constructor(
    private prestamosService: PrestamosService,
    private devolucionesService: DevolucionesService,
  ) {}

  ngOnInit(): void {
    this.cargarPrestamos();
  }

  cargarPrestamos(): void {
    this.prestamosService
      .listarFiltrado(
        undefined, // No enviamos estado maestro para traer todo
        this.filtroFechaInicio,
        this.filtroFechaFin,
        this.filtroEstudiante,
      )
      .subscribe((data) => {
        let filtrados = data;

        // Filtro por Nro de Préstamo
        if (this.filtroCodPres) {
          filtrados = filtrados.filter((p) => p.codip.toString().includes(this.filtroCodPres));
        }

        // Filtro Devueltos / Prestados
        if (this.estadoFiltro === 1) {
          // Prestados: Tiene al menos 1 ejemplar sin devolver
          filtrados = filtrados.filter((p) => p.detalle.some((d) => d.estado === 1));
        } else if (this.estadoFiltro === 0) {
          // Devueltos: Todos sus ejemplares ya volvieron
          filtrados = filtrados.filter(
            (p) => p.detalle.length > 0 && p.detalle.every((d) => d.estado === 0),
          );
        }

        this.prestamos = filtrados;
      });
  }

  seleccionarPrestamo(p: Prestamo): void {
    this.prestamoSeleccionado = p;
    this.librosADevolver = [];
  }

  toggleLibro(codinv: number, event: any): void {
    if (event.target.checked) {
      this.librosADevolver.push(codinv);
    } else {
      this.librosADevolver = this.librosADevolver.filter((id) => id !== codinv);
    }
  }

  abrirConfirmacion(): void {
    if (!this.prestamoSeleccionado) {
      this.showToast('Debe seleccionar un préstamo de la lista', 'warning');
      return;
    }
    if (this.librosADevolver.length === 0) {
      this.showToast('Debe marcar al menos un ejemplar para devolver', 'warning');
      return;
    }
    this.mostrarConfirmacion = true;
  }

  confirmarDevolucion(): void {
    if (!this.prestamoSeleccionado) return;

    const payload = {
      codip: this.prestamoSeleccionado.codip,
      ejemplaresDevueltos: this.librosADevolver,
      loginUsuario: 'MARIA', // Cámbialo por el usuario logueado si lo tienes en un AuthService
    };
    console.log('Payload a enviar:', payload); // 👈 AGREGA ESTO
    this.devolucionesService.registrarDevolucion(payload).subscribe({
      next: () => {
        this.showToast('Devolución registrada correctamente', 'success');
        this.mostrarConfirmacion = false;
        this.prestamoSeleccionado = null;
        this.librosADevolver = [];
        this.cargarPrestamos();
      },
      error: (err) => {
        this.showToast(
          'Error: ' + (err.error?.message || 'No se pudo registrar la devolución'),
          'warning',
        );
        this.mostrarConfirmacion = false;
      },
    });
  }

  showToast(mensaje: string, tipo: 'success' | 'warning' | 'info' = 'info'): void {
    this.mensajeToast = mensaje;
    this.tipoToast = tipo;
    this.mostrarToast = true;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => (this.mostrarToast = false), 3000);
  }
}
