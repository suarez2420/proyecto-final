
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { PersonasService } from './services/personas.service';
import { Persona } from '../../core/models/persona.model';
import { FotitosEventsService } from '../../core/services/fotitosevents.service';
import { UsuariosService } from './services/usuarios.service';

@Component({
  selector: 'app-personal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './personal.component.html',
  styleUrl: './personal.component.css',
})
export class PersonalComponent implements OnInit, OnDestroy {
  // ============== DATOS ==============
  personas: Persona[] = [];
  personasFiltradas: Persona[] = [];
  cargando: boolean = false;

  // ============== FILTROS ==============
  filtro: string = '';
  tipoPersonal: string = '';
  estadoFiltro: number | null = 1;

  // ============== PAGINACIÓN ==============
  paginaActual: number = 1;
  itemsPorPagina: number = 15;

  // ============== UI ==============
  mostrarModalCrear: boolean = false;
  mostrarModalEditar: boolean = false;
  mostrarModalEliminar: boolean = false;
  mostrarModalHabilitar: boolean = false;
  mostrarModalAcceso: boolean = false;
  mostrarModalPassword: boolean = false;
  mostrarModalFoto: boolean = false;
  mostrarConfirmacion: boolean = false;

  // ============== TOAST ==============
  mostrarToast: boolean = false;
  mensajeToast: string = '';
  tipoToast: 'success' | 'warning' | 'info' = 'info';
  private toastTimeout: any;

  personaSeleccionada: Persona | null = null;
  mensajeConfirmacion: string = '';
  accionConfirmar: (() => void) | null = null;

  timestampFoto: number = Date.now();

  // ============== FOTO EDITAR ==============
  archivoFotoEditar: File | null = null;
  nombreFotoEditar: string = '';
  urlPreviewEditar: string | null = null;

  // ============== FOTO CREAR ==============
  archivoFotoCrear: File | null = null;
  nombreFotoCrear: string = '';
  urlPreviewCrear: string | null = null;

  // ============== FORMULARIOS ==============
  formPersona: any = {
    nombre: '',
    ap: '',
    am: '',
    genero: 'M',
    tipoper: 'A',
    ci: '',
    foto: '',
    telefonos: [''],
  };

  formAcceso = { username: '', password: '', repetirPassword: '' };
  formPassword = { password: '', repetirPassword: '' };

  // ============== SUSCRIPCIÓN A EVENTOS DE FOTO ==============
  private fotoSub?: Subscription;

  constructor(
    private personasService: PersonasService,
    private fotoEvents: FotitosEventsService,
    private usuariosService: UsuariosService,
  ) {}

  ngOnInit(): void {
    this.cargarPersonas();

    this.fotoSub = this.fotoEvents.fotoActualizada$.subscribe((codper) => {
      console.log('Foto actualizada para codper:', codper);
      this.cargarPersonas();
    });
  }

  ngOnDestroy(): void {
    this.fotoSub?.unsubscribe();

    if (this.urlPreviewEditar) {
      URL.revokeObjectURL(this.urlPreviewEditar);
    }
    if (this.urlPreviewCrear) {
      URL.revokeObjectURL(this.urlPreviewCrear);
    }
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
  }

  // ============== CARGAR ==============
  cargarPersonas(): void {
    this.cargando = true;
    this.personasService
      .listar(
        this.filtro || undefined,
        this.estadoFiltro === null ? undefined : this.estadoFiltro,
        this.tipoPersonal || undefined,
      )
      .subscribe({
        next: (data: Persona[]) => {
          this.personas = data;
          this.personasFiltradas = data;
          this.paginaActual = 1;
          this.timestampFoto = Date.now();
          this.cargando = false;
        },
        error: (err: any) => {
          console.error('Error:', err);
          this.cargando = false;
        },
      });
  }

  buscar(): void {
    this.cargarPersonas();
  }

  cambiarFiltroEstado(estado: number | null): void {
    this.estadoFiltro = estado;
    this.cargarPersonas();
  }

  cambiarTipoPersonal(): void {
    this.cargarPersonas();
  }

  // ============== PAGINACIÓN ==============
  get personasPaginadas(): Persona[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.personasFiltradas.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.personasFiltradas.length / this.itemsPorPagina));
  }

  get paginasArray(): number[] {
    const total = this.totalPaginas;
    const actual = this.paginaActual;
    const maxPaginas = 5;

    if (total <= maxPaginas) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    let inicio = Math.max(1, actual - Math.floor(maxPaginas / 2));
    let fin = inicio + maxPaginas - 1;

    if (fin > total) {
      fin = total;
      inicio = total - maxPaginas + 1;
    }

    return Array.from({ length: fin - inicio + 1 }, (_, i) => inicio + i);
  }

  get inicioMostrando(): number {
    if (this.personasFiltradas.length === 0) return 0;
    return (this.paginaActual - 1) * this.itemsPorPagina + 1;
  }

  get finMostrando(): number {
    return Math.min(this.paginaActual * this.itemsPorPagina, this.personasFiltradas.length);
  }

  get totalRegistros(): number {
    return this.personasFiltradas.length;
  }

  cambiarPagina(p: number): void {
    if (p >= 1 && p <= this.totalPaginas) this.paginaActual = p;
  }

  // ============== HELPERS ==============
  getUrlFoto(foto: string): string {
    if (!foto || foto === 'default.png' || foto === '') {
      return 'images/User.png';
    }
    return `http://localhost:8080/fotos/${foto}?t=${this.timestampFoto}`;
  }

  // ============== TOAST ==============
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

  // ============== CREAR ==============
  abrirCrear(): void {
    this.formPersona = {
      nombre: '',
      ap: '',
      am: '',
      genero: 'M',
      tipoper: 'A',
      ci: '',
      foto: '',
      telefonos: [''],
    };

    this.archivoFotoCrear = null;
    this.nombreFotoCrear = '';
    if (this.urlPreviewCrear) {
      URL.revokeObjectURL(this.urlPreviewCrear);
      this.urlPreviewCrear = null;
    }

    this.mostrarModalCrear = true;
  }

  agregarTelefono(form: any): void {
    form.telefonos.push('');
  }

  quitarTelefono(form: any, i: number): void {
    form.telefonos.splice(i, 1);
    if (form.telefonos.length === 0) form.telefonos.push('');
  }

  onFotoCrearSeleccionada(event: any): void {
    const archivo: File = event.target.files[0];
    if (!archivo) return;

    if (this.urlPreviewCrear) {
      URL.revokeObjectURL(this.urlPreviewCrear);
    }

    this.archivoFotoCrear = archivo;
    this.nombreFotoCrear = archivo.name;
    this.urlPreviewCrear = URL.createObjectURL(archivo);
  }

  cancelarCreacion(): void {
    if (this.urlPreviewCrear) {
      URL.revokeObjectURL(this.urlPreviewCrear);
      this.urlPreviewCrear = null;
    }
    this.archivoFotoCrear = null;
    this.nombreFotoCrear = '';
    this.mostrarModalCrear = false;
  }

  guardarPersona(): void {
    if (!this.formPersona.nombre || !this.formPersona.nombre.trim()) {
      this.showToast('El NOMBRE es obligatorio', 'warning');
      return;
    }

    const tieneAp = this.formPersona.ap && this.formPersona.ap.trim();
    const tieneAm = this.formPersona.am && this.formPersona.am.trim();

    if (!tieneAp && !tieneAm) {
      this.showToast('Debe ingresar al menos un APELLIDO', 'warning');
      return;
    }

    const payload = {
      ...this.formPersona,
      ci: this.formPersona.ci ? Number(this.formPersona.ci) : null,
      telefonos: this.formPersona.telefonos.filter((t: string) => t && t.trim()),
    };

    this.personasService.crear(payload).subscribe({
      next: (nuevaPersona: any) => {
        if (this.archivoFotoCrear) {
          this.personasService.subirFoto(nuevaPersona.codper, this.archivoFotoCrear).subscribe({
            next: () => {
              if (this.urlPreviewCrear) {
                URL.revokeObjectURL(this.urlPreviewCrear);
                this.urlPreviewCrear = null;
              }
              this.archivoFotoCrear = null;
              this.nombreFotoCrear = '';
              this.mostrarModalCrear = false;
              this.showToast('Persona creada correctamente', 'success');
              this.cargarPersonas();
            },
            error: (err: any) => {
              this.showToast('Persona creada, pero hubo error subiendo la foto', 'warning');
              this.mostrarModalCrear = false;
              this.cargarPersonas();
            },
          });
        } else {
          this.mostrarModalCrear = false;
          this.showToast('Persona creada correctamente', 'success');
          this.cargarPersonas();
        }
      },
      error: (err: any) => {
        const mensaje = err.error?.message || 'No se pudo crear';
        this.showToast('Error: ' + mensaje, 'warning');
      },
    });
  }

  // ============== EDITAR ==============
  abrirEditar(p: Persona): void {
    this.personaSeleccionada = p;
    this.formPersona = {
      nombre: p.nombre,
      ap: p.ap,
      am: p.am,
      genero: p.genero,
      tipoper: p.tipoper,
      ci: p.ci,
      foto: p.foto,
      telefonos: p.telefonos && p.telefonos.length > 0 ? [...p.telefonos] : [''],
    };

    this.archivoFotoEditar = null;
    this.nombreFotoEditar = '';
    if (this.urlPreviewEditar) {
      URL.revokeObjectURL(this.urlPreviewEditar);
      this.urlPreviewEditar = null;
    }

    this.mostrarModalEditar = true;
  }

  onFotoEditarSeleccionada(event: any): void {
    const archivo: File = event.target.files[0];
    if (!archivo) return;

    if (this.urlPreviewEditar) {
      URL.revokeObjectURL(this.urlPreviewEditar);
    }

    this.archivoFotoEditar = archivo;
    this.nombreFotoEditar = archivo.name;
    this.urlPreviewEditar = URL.createObjectURL(archivo);
  }

  cancelarEdicion(): void {
    if (this.urlPreviewEditar) {
      URL.revokeObjectURL(this.urlPreviewEditar);
      this.urlPreviewEditar = null;
    }
    this.archivoFotoEditar = null;
    this.nombreFotoEditar = '';
    this.mostrarModalEditar = false;
  }

  guardarEdicion(): void {
    if (!this.personaSeleccionada) return;

    this.mensajeConfirmacion = '¿Está seguro de modificar esta persona?';
    this.accionConfirmar = () => {
      const payload = {
        ...this.formPersona,
        ci: this.formPersona.ci ? Number(this.formPersona.ci) : null,
        telefonos: this.formPersona.telefonos.filter((t: string) => t && t.trim()),
      };

      const codper = this.personaSeleccionada!.codper;

      this.personasService.modificar(codper, payload).subscribe({
        next: () => {
          if (this.archivoFotoEditar) {
            this.personasService.subirFoto(codper, this.archivoFotoEditar).subscribe({
              next: () => {
                this.fotoEvents.notificarCambioFoto(codper);

                if (this.urlPreviewEditar) {
                  URL.revokeObjectURL(this.urlPreviewEditar);
                  this.urlPreviewEditar = null;
                }
                this.archivoFotoEditar = null;
                this.nombreFotoEditar = '';
                this.mostrarModalEditar = false;
                this.mostrarConfirmacion = false;
                this.showToast('Persona modificada correctamente', 'success');
                this.cargarPersonas();
              },
              error: (err: any) => {
                this.showToast('Datos modificados, pero hubo error subiendo la foto', 'warning');
                this.mostrarModalEditar = false;
                this.mostrarConfirmacion = false;
                this.cargarPersonas();
              },
            });
          } else {
            this.mostrarModalEditar = false;
            this.mostrarConfirmacion = false;
            this.showToast('Persona modificada correctamente', 'success');
            this.cargarPersonas();
          }
        },
        error: (err: any) => {
          this.showToast('Error: ' + (err.error?.message || 'No se pudo modificar'), 'warning');
          this.mostrarConfirmacion = false;
        },
      });
    };
    this.mostrarConfirmacion = true;
  }

  // ============== ELIMINAR ==============
  abrirEliminar(p: Persona): void {
    this.personaSeleccionada = p;
    this.mostrarModalEliminar = true;
  }

  confirmarEliminar(): void {
    if (!this.personaSeleccionada) return;
    this.personasService.darDeBaja(this.personaSeleccionada.codper).subscribe({
      next: () => {
        this.mostrarModalEliminar = false;
        this.showToast('Persona dada de baja correctamente', 'success');
        this.cargarPersonas();
      },
      error: (err: any) => {
        this.showToast('Error al eliminar: ' + err.message, 'warning');
      },
    });
  }

  // ============== HABILITAR ==============
  abrirHabilitar(p: Persona): void {
    if (p.estado === 1) {
      this.showToast('Usuario ya habilitado', 'warning');
      return;
    }

    this.personaSeleccionada = p;
    this.mostrarModalHabilitar = true;
  }

  confirmarHabilitar(): void {
    if (!this.personaSeleccionada) return;
    this.personasService.habilitar(this.personaSeleccionada.codper).subscribe({
      next: () => {
        this.mostrarModalHabilitar = false;
        this.showToast('Persona habilitada correctamente', 'success');
        this.cargarPersonas();
      },
      error: (err: any) => {
        this.showToast('Error al habilitar: ' + err.message, 'warning');
      },
    });
  }

  // ============== ASIGNAR ACCESO ==============
  abrirAsignarAcceso(p: Persona): void {
    this.personaSeleccionada = p;
    this.formAcceso = { username: '', password: '', repetirPassword: '' };
    this.mostrarModalAcceso = true;
  }

  guardarAcceso(): void {
    if (!this.personaSeleccionada) return;

    if (!this.formAcceso.username || !this.formAcceso.username.trim()) {
      this.showToast('El nombre de usuario es obligatorio', 'warning');
      return;
    }

    if (!this.formAcceso.password || !this.formAcceso.password.trim()) {
      this.showToast('El password es obligatorio', 'warning');
      return;
    }

    if (this.formAcceso.password !== this.formAcceso.repetirPassword) {
      this.showToast('Los passwords no coinciden', 'warning');
      return;
    }

    this.usuariosService
      .asignarAcceso(
        this.personaSeleccionada.codper,
        this.formAcceso.username,
        this.formAcceso.password,
        this.formAcceso.repetirPassword,
      )
      .subscribe({
        next: () => {
          this.mostrarModalAcceso = false;
          this.showToast('Acceso asignado correctamente', 'success');
          this.cargarPersonas();
        },
        error: (err: any) => {
          const mensaje = err.error?.message || 'No se pudo asignar el acceso';
          this.showToast('Error: ' + mensaje, 'warning');
        },
      });
  }

  // ============== CAMBIAR PASSWORD ==============
  abrirCambiarPassword(p: Persona): void {
    this.personaSeleccionada = p;
    this.formPassword = { password: '', repetirPassword: '' };
    this.mostrarModalPassword = true;
  }

  guardarPassword(): void {
    if (!this.personaSeleccionada) {
      this.showToast('No se seleccionó ninguna persona', 'warning');
      return;
    }

    const username = this.personaSeleccionada.username?.trim();

    if (!username) {
      this.showToast('Esta persona no tiene un usuario asignado', 'warning');
      return;
    }

    if (!this.formPassword.password || !this.formPassword.repetirPassword) {
      this.showToast('Debe ingresar ambas contraseñas', 'warning');
      return;
    }

    if (this.formPassword.password !== this.formPassword.repetirPassword) {
      this.showToast('Las contraseñas no coinciden', 'warning');
      return;
    }

    const payload = {
      login: username,
      password: this.formPassword.password,
      repetirPassword: this.formPassword.repetirPassword,
    };

    this.usuariosService.cambiarPassword(payload).subscribe({
      next: () => {
        this.showToast('Contraseña actualizada correctamente', 'success');
        this.mostrarModalPassword = false;
        this.formPassword = {
          password: '',
          repetirPassword: '',
        };
      },
      error: (err) => {
        console.error('Error al cambiar contraseña:', err);
        this.showToast(err.error?.message || 'Error al cambiar la contraseña', 'warning');
      },
    });
  }

  // ============== CAMBIAR FOTO ==============
  abrirCambiarFoto(p: Persona): void {
    this.personaSeleccionada = p;
    this.mostrarModalFoto = true;
  }

  onArchivoSeleccionado(event: any): void {
    const archivo: File = event.target.files[0];
    if (!archivo || !this.personaSeleccionada) return;

    this.personasService.subirFoto(this.personaSeleccionada.codper, archivo).subscribe({
      next: () => {
        this.showToast('Foto actualizada correctamente', 'success');
        this.mostrarModalFoto = false;
        this.fotoEvents.notificarCambioFoto(this.personaSeleccionada!.codper);
        this.cargarPersonas();
      },
      error: (err: any) => {
        this.showToast('Error al subir foto: ' + err.message, 'warning');
      },
    });
  }

  // ============== CONFIRMACIÓN GENÉRICA ==============
  confirmarAccion(): void {
    if (this.accionConfirmar) this.accionConfirmar();
  }

  cancelarConfirmacion(): void {
    this.mostrarConfirmacion = false;
    this.accionConfirmar = null;
  }

  // ============== VER / IMPRIMIR (ID CARD SIMPLE) ==============
  abrirVerImprimir(p: Persona): void {
    const urlFoto = this.getUrlFoto(p.foto);
    const nombreCompleto = `${p.nombre} ${p.ap || ''} ${p.am || ''}`.trim();

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) return;

    doc.open();
    doc.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Carnet - ${nombreCompleto}</title>
      <style>
        body {
          margin: 0;
          padding: 20px;
          font-family: Arial, sans-serif;
          display: flex;
          justify-content: center;
        }
        .card {
          width: 340px;
          height: 210px;
          border: 2px solid #003366;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 4px 8px rgba(0,0,0,0.2);
          background: #fff;
        }
        .header {
          background-color: #003366;
          color: white;
          text-align: center;
          padding: 10px;
          font-weight: bold;
          font-size: 16px;
        }
        .body {
          display: flex;
          padding: 15px;
        }
        .foto {
          width: 100px;
          height: 120px;
          border: 1px solid #ccc;
          border-radius: 5px;
          object-fit: cover;
          margin-right: 15px;
        }
        .info {
          font-size: 12px;
          color: #333;
        }
        .info strong {
          display: block;
          font-size: 10px;
          color: #666;
          margin-top: 5px;
        }
        @media print {
          body { padding: 0; }
          .card { box-shadow: none; border: 1px solid #000; }
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">BIBLIOTECA - CARNET</div>
        <div class="body">
          <img src="${urlFoto}" class="foto" onerror="this.src='http://localhost:4200/images/User.png'" alt="Foto">
          <div class="info">
            <strong>NOMBRE:</strong> ${nombreCompleto}
            <strong>CÉDULA:</strong> ${p.ci || 'No registrada'}
            <strong>TIPO:</strong> ${p.tipoper === 'A' ? 'Administrativo' : 'Público'}
            <strong>ESTADO:</strong> ${p.estado === 1 ? 'ACTIVO' : 'DE BAJA'}
          </div>
        </div>
      </div>
    </body>
    </html>
    `);
    doc.close();

    setTimeout(() => {
      if (iframe.contentWindow) {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      }
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1000);
    }, 500);
  }
} // 👈 Llave final que cierra la clase
