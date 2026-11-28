import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { TextosService } from './services/textos.service';
import { AreasService } from '../areas/services/areas.service';
import { EditorialesService } from '../editoriales/services/editoriales.service';
import { TiposService } from '../tipos/services/tipos.service';
import { AutoresService } from '../autores/services/autores.service';

import { Texto } from './models/texto.model';
import { Area } from '../areas/models/area.model';
import { Editorial } from '../editoriales/models/editorial.model';
import { Tipo } from '../tipos/models/tipo.model';
import { Autor } from '../autores/models/autor.model';

@Component({
  selector: 'app-textos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './textos.component.html',
  styleUrl: './textos.component.css',
})
export class TextosComponent implements OnInit {
  // ================== LISTADOS ==================

  textos: Texto[] = [];
  textosFiltrados: Texto[] = [];
  cargando: boolean = false;

  areas: Area[] = [];
  editoriales: Editorial[] = [];
  tipos: Tipo[] = [];
  autores: Autor[] = [];

  // ================== TIPOS DINÁMICOS ==================

  /**
   * Obtiene el tipo seleccionado en el formulario.
   * La búsqueda se realiza por coditipo.
   */
  get tipoSeleccionado(): Tipo | undefined {
    return this.tipos.find((t) => Number(t.coditipo) === Number(this.formTexto.coditipo));
  }

  /**
   * Determina si el tipo seleccionado requiere
   * un documento digital.
   *
   * SW = 1 -> requiere documento
   * SW = 0 -> no requiere documento
   */
  get requiereDocumento(): boolean {
    return Number(this.tipoSeleccionado?.sw) === 1;
  }

  // ================== SUBIDA DE DOCUMENTOS ==================

  subiendoDocumento: boolean = false;

  // ================== FILTROS ==================

  filtro: string = '';
  estadoFiltro: number | null = 1;

  filtroEditorial: number | null = null;
  filtroArea: number | null = null;
  filtroTipo: number | null = null;

  // ================== PAGINACIÓN ==================

  paginaActual: number = 1;
  itemsPorPagina: number = 15;

  // ================== MODALES ==================

  mostrarModalCrear: boolean = false;
  mostrarModalEditar: boolean = false;
  mostrarModalEliminar: boolean = false;
  mostrarModalHabilitar: boolean = false;
  mostrarConfirmacion: boolean = false;

  textoSeleccionado: Texto | null = null;

  mensajeConfirmacion: string = '';
  accionConfirmar: (() => void) | null = null;

  // ================== FORMULARIO ==================

  formTexto: any = {
    titulo: '',
    isbn: '',
    edicion: null,
    fechapub: '',
    resumen: '',
    coda: null,
    code: null,
    coditipo: null,
    docum: '',
    autoresIds: [],
  };

  autorTemporal: number | null = null;
  nombreDoc: string = '';

  // ================== TOAST ==================

  mostrarToast: boolean = false;
  mensajeToast: string = '';

  tipoToast: 'success' | 'warning' | 'info' = 'info';

  private toastTimeout: any;

  // ================== CONSTRUCTOR ==================

  constructor(
    private textosService: TextosService,
    private areasService: AreasService,
    private editorialesService: EditorialesService,
    private tiposService: TiposService,
    private autoresService: AutoresService,
  ) {}

  // ================== INICIALIZACIÓN ==================

  ngOnInit(): void {
    this.cargarCombos();
    this.cargarTextos();
  }

  // ================== CARGAR COMBOS ==================

  cargarCombos(): void {
    // Áreas
    this.areasService.listar().subscribe({
      next: (data) => {
        this.areas = data;
      },
      error: (err) => {
        console.error('Error al cargar áreas:', err);
      },
    });

    // Editoriales
    this.editorialesService.listar().subscribe({
      next: (data) => {
        this.editoriales = data;
      },
      error: (err) => {
        console.error('Error al cargar editoriales:', err);
      },
    });

    // Autores
    this.autoresService.listar().subscribe({
      next: (data) => {
        this.autores = data;
      },
      error: (err) => {
        console.error('Error al cargar autores:', err);
      },
    });

    // Tipos activos desde el backend
    this.tiposService.listar(undefined, 1).subscribe({
      next: (data) => {
        this.tipos = data;

        // Seleccionar el primer tipo disponible
        // solamente si no existe uno seleccionado.
        if (!this.formTexto.coditipo && this.tipos.length > 0) {
          this.formTexto.coditipo = this.tipos[0].coditipo;
        }
      },
      error: (err) => {
        console.error('Error al cargar tipos:', err);
        this.showToast('No se pudieron cargar los tipos', 'warning');
      },
    });
  }

  // ================== CARGAR TEXTOS ==================

  cargarTextos(): void {
    this.cargando = true;

    this.textosService
      .listar(
        this.filtro || undefined,
        this.estadoFiltro === null ? undefined : this.estadoFiltro,
        this.filtroEditorial || undefined,
        this.filtroArea || undefined,
        this.filtroTipo || undefined,
      )
      .subscribe({
        next: (data) => {
          this.textos = data;
          this.textosFiltrados = data;
          this.paginaActual = 1;
          this.cargando = false;
        },
        error: (err) => {
          console.error('Error al cargar textos:', err);
          this.cargando = false;
          this.showToast('Error al cargar los textos', 'warning');
        },
      });
  }

  buscar(): void {
    this.cargarTextos();
  }

  cambiarFiltroEstado(estado: number | null): void {
    this.estadoFiltro = estado;
    this.cargarTextos();
  }

  // ================== PAGINACIÓN ==================

  get textosPaginados(): Texto[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;

    return this.textosFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.textosFiltrados.length / this.itemsPorPagina));
  }

  get paginasArray(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  cambiarPagina(p: number): void {
    if (p >= 1 && p <= this.totalPaginas) {
      this.paginaActual = p;
    }
  }

  // ================== TOAST ==================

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

  // ================== CAMBIAR TIPO ==================

  /**
   * Se ejecuta cuando el usuario selecciona otro tipo.
   *
   * Si cambia de tipo, se limpia el documento anterior
   * para evitar guardar un documento asociado al tipo
   * anterior.
   *
   * Si selecciona el mismo tipo, conserva el documento.
   */
  cambiarTipo(coditipo: number): void {
    const tipoAnterior = this.formTexto.coditipo;

    if (Number(tipoAnterior) !== Number(coditipo)) {
      this.formTexto.docum = '';
      this.nombreDoc = '';
    }

    this.formTexto.coditipo = coditipo;
  }

  // ================== SUBIR DOCUMENTO ==================

  onArchivoSeleccionado(event: any): void {
    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0];

    if (!archivo) {
      return;
    }

    // Validar extensiones permitidas
    const extensionesPermitidas = ['.pdf', '.doc', '.docx'];

    const nombreArchivo = archivo.name.toLowerCase();

    const extensionValida = extensionesPermitidas.some((extension) =>
      nombreArchivo.endsWith(extension),
    );

    if (!extensionValida) {
      this.showToast('Solo se permiten archivos PDF, DOC o DOCX', 'warning');

      input.value = '';
      return;
    }

    // Evitar subir varios documentos simultáneamente
    if (this.subiendoDocumento) {
      this.showToast('Espere a que termine la subida del documento', 'warning');

      input.value = '';
      return;
    }

    this.subiendoDocumento = true;
    this.nombreDoc = archivo.name;

    this.textosService.subirDocumento(archivo).subscribe({
      next: (res) => {
        this.formTexto.docum = res.docum;

        this.subiendoDocumento = false;

        this.showToast('Documento subido correctamente', 'success');
      },
      error: (err) => {
        console.error('Error al subir documento:', err);

        this.formTexto.docum = '';
        this.nombreDoc = '';

        this.subiendoDocumento = false;

        this.showToast('Error al subir el documento', 'warning');
      },
    });

    // Permite volver a seleccionar el mismo archivo
    input.value = '';
  }

  // ================== AUTORES ==================

  agregarAutor(): void {
    if (this.autorTemporal && !this.formTexto.autoresIds.includes(this.autorTemporal)) {
      this.formTexto.autoresIds.push(this.autorTemporal);
    }

    this.autorTemporal = null;
  }

  quitarAutor(id: number): void {
    this.formTexto.autoresIds = this.formTexto.autoresIds.filter((a: number) => a !== id);
  }

  getNombreAutor(id: number): string {
    const autor = this.autores.find((a) => a.coda === id);

    return autor ? `${autor.nombre} ${autor.ap}` : '';
  }

  // ================== CREAR ==================

  abrirCrear(): void {
    this.formTexto = {
      titulo: '',
      isbn: '',
      edicion: null,
      fechapub: '',
      resumen: '',
      coda: null,
      code: null,
      coditipo: this.tipos.length > 0 ? this.tipos[0].coditipo : null,
      docum: '',
      autoresIds: [],
    };

    this.nombreDoc = '';
    this.autorTemporal = null;
    this.subiendoDocumento = false;

    this.mostrarModalCrear = true;
  }

  guardarTexto(): void {
    // Validar campos obligatorios
    if (!this.formTexto.titulo || !this.formTexto.coda || !this.formTexto.code) {
      this.showToast('Título, Área y Editorial son obligatorios', 'warning');
      return;
    }

    // Validar tipo seleccionado
    if (!this.formTexto.coditipo) {
      this.showToast('Debe seleccionar un tipo de texto', 'warning');
      return;
    }

    // Validar subida en proceso
    if (this.subiendoDocumento) {
      this.showToast('Espere a que termine la subida del documento', 'warning');
      return;
    }

    // Validar documento según SW
    if (this.requiereDocumento && !this.formTexto.docum) {
      this.showToast('Este tipo requiere un documento digital', 'warning');
      return;
    }

    // Confirmación
    this.mensajeConfirmacion = '¿Está seguro de guardar este texto?';

    this.accionConfirmar = () => {
      this.textosService.crear(this.formTexto).subscribe({
        next: () => {
          this.mostrarModalCrear = false;
          this.mostrarConfirmacion = false;

          this.showToast('Texto creado correctamente', 'success');

          this.cargarTextos();
        },
        error: (err) => {
          console.error('Error al crear texto:', err);

          this.showToast('Error: ' + (err.error?.message || 'No se pudo crear'), 'warning');

          this.mostrarConfirmacion = false;
        },
      });
    };

    this.mostrarConfirmacion = true;
  }

  // ================== CONFIRMACIONES ==================

  confirmarAccion(): void {
    if (this.accionConfirmar) {
      this.accionConfirmar();
    }
  }

  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.accionConfirmar = null;
  }

  // ================== EDITAR ==================

  abrirEditar(texto: Texto): void {
    this.textoSeleccionado = texto;

    this.formTexto = {
      titulo: texto.titulo,
      isbn: texto.isbn,
      edicion: texto.edicion,
      fechapub: texto.fechapub,
      resumen: texto.resumen,
      coda: texto.coda,
      code: texto.code,
      coditipo: texto.coditipo,
      docum: texto.docum,
      autoresIds: texto.autoresIds ? [...texto.autoresIds] : [],
    };

    this.nombreDoc = texto.docum || '';
    this.autorTemporal = null;
    this.subiendoDocumento = false;

    this.mostrarModalEditar = true;
  }

  guardarEdicion(): void {
    if (!this.textoSeleccionado) {
      return;
    }

    // Validar campos obligatorios
    if (!this.formTexto.titulo || !this.formTexto.coda || !this.formTexto.code) {
      this.showToast('Título, Área y Editorial son obligatorios', 'warning');
      return;
    }

    // Validar tipo
    if (!this.formTexto.coditipo) {
      this.showToast('Debe seleccionar un tipo de texto', 'warning');
      return;
    }

    // Validar subida en proceso
    if (this.subiendoDocumento) {
      this.showToast('Espere a que termine la subida del documento', 'warning');
      return;
    }

    // Validar documento según SW
    if (this.requiereDocumento && !this.formTexto.docum) {
      this.showToast('Este tipo requiere un documento digital', 'warning');
      return;
    }

    this.mensajeConfirmacion = '¿Está seguro de modificar este texto?';

    this.accionConfirmar = () => {
      this.textosService.modificar(this.textoSeleccionado!.codt!, this.formTexto).subscribe({
        next: () => {
          this.mostrarModalEditar = false;
          this.mostrarConfirmacion = false;

          this.showToast('Texto modificado correctamente', 'success');

          this.cargarTextos();
        },
        error: (err) => {
          console.error('Error al modificar texto:', err);

          this.showToast('Error: ' + (err.error?.message || 'No se pudo modificar'), 'warning');

          this.mostrarModalEditar = false;
          this.mostrarConfirmacion = false;
        },
      });
    };

    this.mostrarConfirmacion = true;
  }

  // ================== ELIMINAR (BAJA) ==================

  abrirEliminar(texto: Texto): void {
    this.textoSeleccionado = texto;
    this.mostrarModalEliminar = true;
  }

  confirmarEliminar(): void {
    if (!this.textoSeleccionado) {
      return;
    }

    this.textosService.darDeBaja(this.textoSeleccionado.codt!).subscribe({
      next: () => {
        this.mostrarModalEliminar = false;

        this.showToast('Texto dado de baja', 'success');

        this.cargarTextos();
      },
      error: (err: any) => {
        console.error('Error al eliminar:', err);

        this.showToast('Error al eliminar: ' + err.message, 'warning');
      },
    });
  }

  // ================== HABILITAR ==================

  abrirHabilitar(texto: Texto): void {
    if (texto.estado === 1) {
      this.showToast('El texto ya está habilitado', 'warning');
      return;
    }

    this.textoSeleccionado = texto;
    this.mostrarModalHabilitar = true;
  }

  confirmarHabilitar(): void {
    if (!this.textoSeleccionado) {
      return;
    }

    this.textosService.habilitar(this.textoSeleccionado.codt!).subscribe({
      next: () => {
        this.mostrarModalHabilitar = false;

        this.showToast('Texto habilitado correctamente', 'success');

        this.cargarTextos();
      },
      error: (err: any) => {
        console.error('Error al habilitar:', err);

        this.showToast('Error al habilitar: ' + err.message, 'warning');
      },
    });
  }

  // ================== IMPRIMIR (V) ==================

  abrirVerImprimir(texto: Texto): void {
    const iframe = document.createElement('iframe');

    iframe.style.display = 'none';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;

    if (!doc) {
      return;
    }

    const autores =
      texto.autoresIds?.map((id) => this.getNombreAutor(id)).join(', ') || 'Sin autores';

    const area = this.areas.find((a) => a.coda === texto.coda)?.nombre || '';

    const editorial = this.editoriales.find((e) => e.code === texto.code)?.nombre || '';

    doc.open();

    doc.write(`
      <html>
      <head>
        <style>
          body {
            font-family: Arial;
            padding: 40px;
          }

          h2 {
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
          }

          p {
            font-size: 16px;
            margin: 10px 0;
          }
        </style>
      </head>
      <body>
        <h2>Ficha de Texto</h2>
        <p><b>Título:</b> ${texto.titulo}</p>
        <p><b>Autor(es):</b> ${autores}</p>
        <p><b>ISBN:</b> ${texto.isbn || 'N/A'}</p>
        <p><b>Edición:</b> ${texto.edicion || 'N/A'}</p>
        <p><b>Fecha Pub:</b> ${texto.fechapub || 'N/A'}</p>
        <p><b>Área:</b> ${area}</p>
        <p><b>Editorial:</b> ${editorial}</p>
        <p><b>Resumen:</b> ${texto.resumen || 'Sin resumen'}</p>
      </body>
      </html>
    `);

    doc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();

      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }, 500);
  }
}
