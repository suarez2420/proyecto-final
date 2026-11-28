import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EjemplaresService } from './services/ejemplares.service';
import { TextosService } from '../textos/services/textos.service';
import { AreasService } from '../areas/services/areas.service';
import { EditorialesService } from '../editoriales/services/editoriales.service';
import { TiposService } from '../tipos/services/tipos.service';
import { Ejemplar } from './models/ejemplar.model';
import { Texto } from '../textos/models/texto.model';
import { Area } from '../areas/models/area.model';
import { Editorial } from '../editoriales/models/editorial.model';
import { Tipo } from '../tipos/models/tipo.model';

@Component({
  selector: 'app-ejemplares',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ejemplares.component.html',
  styleUrl: './ejemplares.component.css',
})
export class EjemplaresComponent implements OnInit {
  // ============== MAESTRO (Textos) ==============
  textos: Texto[] = [];
  textoSeleccionado: Texto | null = null;
  areas: Area[] = [];
  editoriales: Editorial[] = [];
  tipos: Tipo[] = [];

  filtro: string = '';
  filtroEditorial: number | null = null;
  filtroArea: number | null = null;
  filtroTipo: number | null = null;
  estadoTexto: number | null = 1;

  // ============== DETALLE (Ejemplares) ==============
  ejemplares: Ejemplar[] = [];
  estadoEjemplar: number | null = 1;

  // ============== MODALES ==============
  mostrarModalCrear: boolean = false;
  mostrarModalEditar: boolean = false;
  mostrarModalEliminar: boolean = false;
  mostrarModalHabilitar: boolean = false;

  // ============== CONFIRMACIÓN (B-5) ==============
  mostrarConfirmacion: boolean = false;
  mensajeConfirmacion: string = '';
  accionConfirmar: (() => void) | null = null;

  ejemplarSeleccionado: Ejemplar | null = null;
  formCodinv: number | null = null;

  mostrarToast: boolean = false;
  mensajeToast: string = '';
  tipoToast: 'success' | 'warning' | 'info' = 'info';
  private toastTimeout: any;

  constructor(
    private ejemplaresService: EjemplaresService,
    private textosService: TextosService,
    private areasService: AreasService,
    private editorialesService: EditorialesService,
    private tiposService: TiposService,
  ) {}

  ngOnInit(): void {
    this.areasService.listar().subscribe((data) => (this.areas = data));
    this.editorialesService.listar().subscribe((data) => (this.editoriales = data));
    this.tiposService.listar().subscribe((data) => (this.tipos = data));
    this.cargarTextos();
  }

  cargarTextos(): void {
    this.textosService
      .listar(
        this.filtro || undefined,
        this.estadoTexto === null ? undefined : this.estadoTexto,
        this.filtroEditorial || undefined,
        this.filtroArea || undefined,
        this.filtroTipo || undefined,
      )
      .subscribe((data) => {
        this.textos = data;
      });
  }

  seleccionarTexto(t: Texto): void {
    this.textoSeleccionado = t;
    this.cargarEjemplares();
  }

  cargarEjemplares(): void {
    if (!this.textoSeleccionado) return;
    this.ejemplaresService
      .listarPorTexto(
        this.textoSeleccionado.codt!,
        this.estadoEjemplar === null ? undefined : this.estadoEjemplar,
      )
      .subscribe((data) => (this.ejemplares = data));
  }

  showToast(mensaje: string, tipo: 'success' | 'warning' | 'info' = 'info'): void {
    this.mensajeToast = mensaje;
    this.tipoToast = tipo;
    this.mostrarToast = true;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => (this.mostrarToast = false), 3000);
  }

  // ============== CREAR (B-11.1) ==============
  abrirCrear(): void {
    if (!this.textoSeleccionado) {
      this.showToast('Primero seleccione un texto de la tabla superior', 'warning');
      return;
    }
    this.formCodinv = null;
    this.mostrarModalCrear = true;
  }
  guardarEjemplar(): void {
    if (!this.formCodinv || !this.textoSeleccionado) {
      this.showToast('Ingrese el Nro. de Inventario', 'warning');
      return;
    }

    // 👇 Obtenemos el usuario logueado del localStorage
    const userStr = localStorage.getItem('user');
    let username = 'MARIA'; // Valor por defecto por si acaso
    if (userStr) {
      const user = JSON.parse(userStr);
      username = user.username;
    }

    this.mensajeConfirmacion = '¿Seguro de guardar el nuevo ejemplar?';
    this.accionConfirmar = () => {
      // 👇 Le pasamos el username al servicio
      this.ejemplaresService
        .crear(this.textoSeleccionado!.codt!, this.formCodinv!, username)
        .subscribe({
          next: () => {
            this.mostrarModalCrear = false;
            this.mostrarConfirmacion = false;
            this.showToast('Ejemplar creado correctamente', 'success');
            this.cargarEjemplares();
          },
          error: (err) => {
            this.showToast('Error: ' + (err.error?.message || 'No se pudo crear'), 'warning');
            this.mostrarConfirmacion = false;
          },
        });
    };
    this.mostrarConfirmacion = true;
  }

  // ============== EDITAR (B-11.2) ==============
  abrirEditar(e: Ejemplar): void {
    this.ejemplarSeleccionado = e;
    this.formCodinv = e.codinv; // Se inicializa con el valor actual
    this.mostrarModalEditar = true;
  }

  guardarEdicion(): void {
    if (!this.formCodinv || !this.ejemplarSeleccionado) return;

    // 👇 PIDE CONFIRMACIÓN (B-5) ANTES DE MODIFICAR
    this.mensajeConfirmacion = '¿Seguro de modificar el ejemplar?';
    this.accionConfirmar = () => {
      this.ejemplaresService
        .modificar(this.ejemplarSeleccionado!.codinv, this.formCodinv!)
        .subscribe({
          next: () => {
            this.mostrarModalEditar = false;
            this.mostrarConfirmacion = false;
            this.showToast('Ejemplar modificado correctamente', 'success');
            this.cargarEjemplares();
          },
          error: (err) => {
            // 👇 MENSAJE AMIGABLE
            this.showToast(
              'No se puede modificar: El ejemplar ya tiene un préstamo asociado o el número ya existe.',
              'warning',
            );
            this.mostrarConfirmacion = false;
          },
        });
    };
    this.mostrarConfirmacion = true;
  }

  // ============== ELIMINAR (B-11.3) ==============
  abrirEliminar(e: Ejemplar): void {
    this.ejemplarSeleccionado = e;
    this.mensajeConfirmacion = '¿Seguro de Eliminar el Ejemplar ?';
    this.accionConfirmar = () => {
      this.ejemplaresService.darDeBaja(this.ejemplarSeleccionado!.codinv).subscribe({
        next: () => {
          this.mostrarConfirmacion = false;
          this.showToast('Ejemplar dado de baja', 'success');
          this.cargarEjemplares();
        },
        error: () => this.showToast('Error al eliminar', 'warning'),
      });
    };
    this.mostrarConfirmacion = true;
  }

  // ============== HABILITAR (B-11.4) ==============
  abrirHabilitar(e: Ejemplar): void {
    if (e.estado === 1) {
      this.showToast('El ejemplar ya está habilitado', 'warning');
      return;
    }
    this.ejemplarSeleccionado = e;
    this.mensajeConfirmacion = '¿Seguro de Habilitar el Ejemplar ?';
    this.accionConfirmar = () => {
      this.ejemplaresService.habilitar(this.ejemplarSeleccionado!.codinv).subscribe({
        next: () => {
          this.mostrarConfirmacion = false;
          this.showToast('Ejemplar habilitado', 'success');
          this.cargarEjemplares();
        },
        error: () => this.showToast('Error al habilitar', 'warning'),
      });
    };
    this.mostrarConfirmacion = true;
  }

  // ============== CONFIRMACIÓN ==============
  confirmarAccion(): void {
    if (this.accionConfirmar) this.accionConfirmar();
  }

  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.accionConfirmar = null;
  }
}
