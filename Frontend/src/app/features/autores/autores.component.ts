import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AutoresService } from './services/autores.service';
import { Autor } from './models/autor.model';

@Component({
  selector: 'app-autores',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './autores.component.html',
  styleUrl: './autores.component.css',
})
export class AutoresComponent implements OnInit {
  autores: Autor[] = [];
  autoresFiltrados: Autor[] = [];
  cargando: boolean = false;

  filtro: string = '';
  estadoFiltro: number | null = 1;

  paginaActual: number = 1;
  itemsPorPagina: number = 15; // Según el PDF (B-9) son 15

  mostrarModalCrear: boolean = false;
  mostrarModalEditar: boolean = false;
  mostrarModalEliminar: boolean = false;
  mostrarModalHabilitar: boolean = false;
  mostrarConfirmacion: boolean = false;

  autorSeleccionado: Autor | null = null;
  mensajeConfirmacion: string = '';
  accionConfirmar: (() => void) | null = null;

  formAutor: any = { nombre: '', ap: '', am: '', genero: 'M' };

  mostrarToast: boolean = false;
  mensajeToast: string = '';
  tipoToast: 'success' | 'warning' | 'info' = 'info';
  private toastTimeout: any;

  constructor(private autoresService: AutoresService) {}

  ngOnInit(): void {
    this.cargarAutores();
  }

  cargarAutores(): void {
    this.cargando = true;
    this.autoresService
      .listar(this.filtro || undefined, this.estadoFiltro === null ? undefined : this.estadoFiltro)
      .subscribe({
        next: (data: Autor[]) => {
          this.autores = data;
          this.autoresFiltrados = data;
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
    this.cargarAutores();
  }

  cambiarFiltroEstado(estado: number | null): void {
    this.estadoFiltro = estado;
    this.cargarAutores();
  }

  get autoresPaginados(): Autor[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.autoresFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.autoresFiltrados.length / this.itemsPorPagina));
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
    this.formAutor = { nombre: '', ap: '', am: '', genero: 'M' };
    this.mostrarModalCrear = true;
  }

  guardarAutor(): void {
    if (!this.formAutor.nombre || !this.formAutor.nombre.trim()) {
      this.showToast('El nombre del autor es obligatorio', 'warning');
      return;
    }

    this.mensajeConfirmacion = '¿Está seguro de guardar este autor?';
    this.accionConfirmar = () => {
      this.autoresService.crear(this.formAutor).subscribe({
        next: () => {
          this.mostrarModalCrear = false;
          this.mostrarConfirmacion = false;
          this.showToast('Autor creado correctamente', 'success');
          this.cargarAutores();
        },
        error: (err: any) => {
          this.showToast('Error: ' + (err.error?.message || 'No se pudo crear'), 'warning');
          this.mostrarConfirmacion = false;
        },
      });
    };
    this.mostrarConfirmacion = true;
  }

  abrirEditar(autor: Autor): void {
    this.autorSeleccionado = autor;
    this.formAutor = { nombre: autor.nombre, ap: autor.ap, am: autor.am, genero: autor.genero };
    this.mostrarModalEditar = true;
  }

  guardarEdicion(): void {
    if (!this.autorSeleccionado) return;
    if (!this.formAutor.nombre || !this.formAutor.nombre.trim()) {
      this.showToast('El nombre del autor es obligatorio', 'warning');
      return;
    }

    this.mensajeConfirmacion = '¿Está seguro de modificar este autor?';
    this.accionConfirmar = () => {
      this.autoresService.modificar(this.autorSeleccionado!.coda, this.formAutor).subscribe({
        next: () => {
          this.mostrarModalEditar = false;
          this.mostrarConfirmacion = false;
          this.showToast('Autor modificado correctamente', 'success');
          this.cargarAutores();
        },
        error: (err: any) => {
          this.showToast('Error: ' + (err.error?.message || 'No se pudo modificar'), 'warning');
          this.mostrarConfirmacion = false;
        },
      });
    };
    this.mostrarConfirmacion = true;
  }

  abrirEliminar(autor: Autor): void {
    this.autorSeleccionado = autor;
    this.mostrarModalEliminar = true;
  }

  confirmarEliminar(): void {
    if (!this.autorSeleccionado) return;
    this.autoresService.darDeBaja(this.autorSeleccionado.coda).subscribe({
      next: () => {
        this.mostrarModalEliminar = false;
        this.showToast('Autor dado de baja', 'success');
        this.cargarAutores();
      },
      error: (err: any) => this.showToast('Error al eliminar: ' + err.message, 'warning'),
    });
  }

  abrirHabilitar(autor: Autor): void {
    if (autor.estado === 1) {
      this.showToast('El autor ya está habilitado', 'warning');
      return;
    }
    this.autorSeleccionado = autor;
    this.mostrarModalHabilitar = true;
  }

  confirmarHabilitar(): void {
    if (!this.autorSeleccionado) return;
    this.autoresService.habilitar(this.autorSeleccionado.coda).subscribe({
      next: () => {
        this.mostrarModalHabilitar = false;
        this.showToast('Autor habilitado correctamente', 'success');
        this.cargarAutores();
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
  abrirVerImprimir(autor: Autor): void {
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) return;

    const nombreCompleto = `${autor.nombre} ${autor.ap || ''} ${autor.am || ''}`.trim();
    const genero = autor.genero === 'M' ? 'Masculino' : 'Femenino';
    const estado = autor.estado === 1 ? 'Activo' : 'Baja';

    doc.open();
    doc.write(`
      <html>
      <head>
        <style>
          body { font-family: Arial; padding: 50px; text-align: center; }
          h2 { border-bottom: 2px solid #000; padding-bottom: 10px; text-transform: uppercase; }
          p { font-size: 16px; margin: 15px 0; }
        </style>
      </head>
      <body>
        <h2>Ficha de Autor</h2>
        <p><b>Nombre:</b> ${nombreCompleto}</p>
        <p><b>Género:</b> ${genero}</p>
        <p><b>Estado:</b> ${estado}</p>
      </body>
      </html>
    `);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => document.body.removeChild(iframe), 1000);
    }, 500);
  }
}
