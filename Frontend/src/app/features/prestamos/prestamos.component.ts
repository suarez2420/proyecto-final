import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrestamosService } from './services/prestamos.service';
import { PersonasService } from '../personal/services/personas.service';
import { EjemplaresService } from '../ejemplares/services/ejemplares.service';
import { Prestamo } from './models/prestamo.model';
import { Persona } from '../../core/models/persona.model';
import { Ejemplar } from '../ejemplares/models/ejemplar.model';
@Component({
  selector: 'app-prestamos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './prestamos.component.html',
  styleUrl: './prestamos.component.css',
})
export class PrestamosComponent implements OnInit {
  prestamos: Prestamo[] = [];
  estudiantes: Persona[] = [];
  ejemplaresDisponibles: Ejemplar[] = [];

  prestamoSeleccionado: Prestamo | null = null;
  mostrarModalCrear: boolean = false;
  mostrarConfirmacion: boolean = false;
  mensajeConfirmacion: string = '';
  accionConfirmar: (() => void) | null = null;
  estadoFiltro: number | null = 1;
  filtroFechaInicio: string = '';
  filtroFechaFin: string = '';
  filtroEstudiante: string = '';
  // Formulario
  formPrestamo: any = {
    fecha: new Date().toISOString().split('T')[0],
    fini: '',
    ffin: '',
    tipopres: 1,
    codper: null,
    ejemplaresIds: [],
  };

  ejemplarTemporal: number | null = null;

  // Variables para las notificaciones (Toast)
  mostrarToast: boolean = false;
  mensajeToast: string = '';
  tipoToast: 'success' | 'warning' | 'info' = 'info';
  private toastTimeout: any;

  constructor(
    private prestamosService: PrestamosService,
    private personasService: PersonasService,
    private ejemplaresService: EjemplaresService,
  ) {}

  ngOnInit(): void {
    this.cargarPrestamos();

    // 👇 CAMBIO AQUÍ: Usamos listarConCi en lugar de listar
    this.personasService.listarConCi().subscribe((data) => {
      this.estudiantes = data;
    });

    this.cargarEjemplaresDisponibles();
  }

  cargarPrestamos(): void {
    this.prestamosService
      .listarFiltrado(
        this.estadoFiltro === null ? undefined : this.estadoFiltro,
        this.filtroFechaInicio,
        this.filtroFechaFin,
        this.filtroEstudiante,
      )
      .subscribe((data) => {
        this.prestamos = data;
      });
  }

  cargarEjemplaresDisponibles(): void {
    this.ejemplaresService.listarDisponibles().subscribe((data) => {
      this.ejemplaresDisponibles = data;
    });
  }

  seleccionarPrestamo(p: Prestamo): void {
    this.prestamoSeleccionado = p;
  }

  showToast(mensaje: string, tipo: 'success' | 'warning' | 'info' = 'info'): void {
    this.mensajeToast = mensaje;
    this.tipoToast = tipo;
    this.mostrarToast = true;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => (this.mostrarToast = false), 3000);
  }

  // ============== MODAL CREAR ==============
  abrirCrear(): void {
    this.formPrestamo = {
      fecha: new Date().toISOString().split('T')[0],
      fini: new Date().toISOString().split('T')[0],
      ffin: '',
      tipopres: 1,
      codper: null, // 👈 CAMBIA 'ci' POR 'codper' AQUÍ
      ejemplaresIds: [],
    };
    this.ejemplarTemporal = null;
    this.mostrarModalCrear = true;
  }

  agregarEjemplar(): void {
    // Verificamos que no sea null ni undefined (permitiendo el 0)
    if (
      this.ejemplarTemporal !== null &&
      this.ejemplarTemporal !== undefined &&
      !this.formPrestamo.ejemplaresIds.includes(this.ejemplarTemporal)
    ) {
      this.formPrestamo.ejemplaresIds.push(this.ejemplarTemporal);
      this.ejemplarTemporal = null;
    }
  }

  quitarEjemplar(id: number): void {
    this.formPrestamo.ejemplaresIds = this.formPrestamo.ejemplaresIds.filter(
      (e: number) => e !== id,
    );
  }

  guardarPrestamo(): void {
    if (
      this.formPrestamo.codper === null ||
      this.formPrestamo.codper === undefined ||
      this.formPrestamo.codper === ''
    ) {
      this.showToast('Falta seleccionar un Estudiante válido', 'warning');
      return;
    }

    // 2. Validar Ejemplares
    if (!this.formPrestamo.ejemplaresIds || this.formPrestamo.ejemplaresIds.length === 0) {
      this.showToast('Falta agregar al menos un Ejemplar', 'warning');
      console.log('Fallo validación Ejemplares. Array:', this.formPrestamo.ejemplaresIds);
      return;
    }

    // 3. Si pasa todo, mostrar confirmación
    this.mensajeConfirmacion = '¿Seguro de registrar este préstamo?';

    this.accionConfirmar = () => {
      this.prestamosService.crear(this.formPrestamo).subscribe({
        next: () => {
          this.mostrarModalCrear = false;
          this.mostrarConfirmacion = false;
          this.showToast('Préstamo registrado correctamente', 'success');
          this.cargarPrestamos();
          this.cargarEjemplaresDisponibles();
        },
        error: (err) => {
          this.showToast(
            'Error del servidor: ' + (err.error?.message || 'No se pudo registrar'),
            'warning',
          );
          this.mostrarConfirmacion = false;
        },
      });
    };
    this.mostrarConfirmacion = true;
  }

  confirmarAccion(): void {
    if (this.accionConfirmar) this.accionConfirmar();
  }

  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.accionConfirmar = null;
  }
  // Variable para el modal de eliminar
  mostrarModalEliminar: boolean = false;

  // Función para abrir el modal
  abrirEliminar(p: Prestamo): void {
    this.prestamoSeleccionado = p;
    this.mostrarModalEliminar = true;
  }

  // Función al presionar "Aceptar"
  confirmarEliminar(): void {
    if (this.prestamoSeleccionado) {
      this.prestamosService.darDeBaja(this.prestamoSeleccionado.codip).subscribe({
        next: () => {
          this.showToast('Préstamo dado de baja correctamente', 'success');
          this.mostrarModalEliminar = false;
          this.prestamoSeleccionado = null;
          this.cargarPrestamos(); // Recargamos la tabla
          this.cargarEjemplaresDisponibles(); // Recargamos los libros disponibles
        },
        error: (err) => {
          this.showToast(
            'Error al eliminar: ' + (err.error?.message || 'No se pudo eliminar'),
            'warning',
          );
          this.mostrarModalEliminar = false;
        },
      });
    }
  }
  imprimirPrestamo(p: Prestamo): void {
    // 1. Armamos el HTML del comprobante
    const ventanaImpresion = window.open('', '_blank');
    if (!ventanaImpresion) {
      this.showToast('Por favor, permite las ventanas emergentes para imprimir', 'warning');
      return;
    }

    let detalleHtml = '';
    p.detalle.forEach((d) => {
      const estado = d.estado === 1 ? 'PRESTADO' : 'DEVUELTO';
      detalleHtml += `
        <tr>
          <td style="border: 1px solid #000; padding: 5px;">${d.codinv}</td>
          <td style="border: 1px solid #000; padding: 5px;">${d.tituloEjemplar}</td>
          <td style="border: 1px solid #000; padding: 5px;">${estado}</td>
        </tr>
      `;
    });

    const html = `
      <html>
        <head>
          <title>Comprobante de Préstamo #${p.codip}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h2 { text-align: center; }
            .info { margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #000; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h2>BIBLIOTECA - COMPROBANTE DE PRÉSTAMO</h2>
          <div class="info">
            <p><strong>Código de Préstamo:</strong> ${p.codip}</p>
            <p><strong>Estudiante:</strong> ${p.nombreEstudiante}</p>
            <p><strong>Fecha de Préstamo:</strong> ${p.fecha}</p>
            <p><strong>Fecha Inicio:</strong> ${p.fini} | <strong>Fecha Fin:</strong> ${p.ffin}</p>
            <p><strong>Tipo de Préstamo:</strong> ${p.tipopres === 1 ? 'Domicilio' : 'Sala'}</p>
          </div>
          <h3>Detalle de Ejemplares:</h3>
          <table>
            <thead>
              <tr>
                <th>Cód. Inventario</th>
                <th>Título del Ejemplar</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              ${detalleHtml}
            </tbody>
          </table>
          <br><br>
          <p style="text-align: center; margin-top: 50px;">___________________________<br>Firma del Bibliotecario</p>
        </body>
      </html>
    `;

    // 2. Escribimos el HTML en la nueva ventana y llamamos a imprimir
    ventanaImpresion.document.write(html);
    ventanaImpresion.document.close();

    // Esperamos un momento a que cargue y lanzamos la impresión
    ventanaImpresion.onload = () => {
      ventanaImpresion.print();
      ventanaImpresion.close();
    };
  }
}
