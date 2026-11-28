import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { MenuService } from '../../core/services/menu.service';
import { RoleService } from '../../core/services/role.service';
import { FotitosService } from '../../core/services/fotitos.service';
import { Menu } from '../../core/models/menu.model';
import { Rol } from '../../core/models/rol.model';
import { LoginComponent } from '../../features/auth/login/login.component/login.component';
import { FotitosEventsService } from '../../core/services/fotitosevents.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, FormsModule, LoginComponent, RouterLink, RouterLinkActive],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.css'],
})
export class MainLayoutComponent implements OnInit {
  roles: Rol[] = [];
  rolSeleccionado: Rol | null = null;
  menus: Menu[] = [];
  menuAbierto: number | null = null;
  mostrarUsuario: boolean = false;
  mostrarLogin: boolean = false;
  nombreUsuario: string = 'Invitado';
  fechaActual: string = '';
  sidebarColapsado: boolean = true;

  mostrarModalFoto: boolean = false;
  codperUsuarioActual: number | null = null;
  nombreArchivoSeleccionado: string = '';
  archivoFotoSeleccionado: File | null = null;
  urlFotoUsuario: string = 'images/User.png';

  urlPreviewFoto: string | null = null;

  private timestampFotoUsuario: number = Date.now();

  constructor(
    private authService: AuthService,
    private menuService: MenuService,
    private roleService: RoleService,
    private fotitosService: FotitosService,
    private fotoEvents: FotitosEventsService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const user = this.authService.getUser();
    if (user) {
      this.nombreUsuario = user.user || user.username || 'Usuario';
      this.codperUsuarioActual = user.codper ? Number(user.codper) : null;
      this.actualizarUrlFoto();
      this.cargarRolesDelUsuario(user.username);
    }

    const fecha = this.authService.getFechaToken();
    if (fecha) {
      this.fechaActual = fecha;
    }
  }

  private cargarRolesDelUsuario(login: string): void {
    this.roleService.obtenerRolesDeUsuario(login).subscribe({
      next: (roles) => {
        this.roles = roles;
        if (roles.length > 0) this.seleccionarRol(roles[0]);
      },
      error: (err: any) => console.error('Error al cargar roles:', err),
    });
  }

  seleccionarRol(rol: Rol): void {
    this.rolSeleccionado = rol;
    this.menuAbierto = null;
    this.menuService.obtenerMenusPorRol(String(rol.codr)).subscribe({
      next: (menus) => (this.menus = menus),
      error: (err: any) => {
        console.error('Error al cargar menús:', err);
        this.menus = [];
      },
    });
  }

  toggleSidebar(): void {
    this.sidebarColapsado = !this.sidebarColapsado;
  }

  toggleMenu(codM: number): void {
    this.menuAbierto = this.menuAbierto === codM ? null : codM;
  }

  toggleUsuario(event: MouseEvent): void {
    event.stopPropagation();
    this.mostrarUsuario = !this.mostrarUsuario;
  }

  abrirLogin(event?: MouseEvent): void {
    if (event) event.stopPropagation();
    this.mostrarLogin = true;
    this.mostrarUsuario = false;
  }

  cancelarLogin(): void {
    this.mostrarLogin = false;
  }

  loginExitoso(usuario: any): void {
    this.nombreUsuario = usuario.user || usuario.username || 'Usuario';
    this.mostrarLogin = false;

    const fecha = this.authService.getFechaToken();
    this.fechaActual = fecha ?? '';

    this.codperUsuarioActual = usuario.cedula ? Number(usuario.cedula) : null;
    this.timestampFotoUsuario = Date.now();
    this.actualizarUrlFoto();

    this.cargarRolesDelUsuario(usuario.username);
  }

  cerrarSesion(): void {
    this.authService.logout();
    this.menuService.limpiarCache();
    this.roleService.limpiarCache();
    this.nombreUsuario = 'Invitado';
    this.mostrarUsuario = false;
    this.menus = [];
    this.menuAbierto = null;
    this.roles = [];
    this.rolSeleccionado = null;
    this.urlFotoUsuario = 'images/User.png';
    this.codperUsuarioActual = null;

    this.router.navigate(['/dashboard']);
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent): void {
    if (!this.mostrarUsuario) return;
    const target = event.target as HTMLElement;
    if (target.closest('.user-popup')) return;
    if (target.closest('.user-toggle-btn')) return;
    this.mostrarUsuario = false;
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    const ancho = window.innerWidth;
    if (ancho < 992) {
      this.cerrarSidebar();
    }
  }

  cerrarSidebar(): void {
    const sidebar = document.getElementById('sidebar');
    if (sidebar?.classList.contains('show')) {
      const botonCerrar = sidebar.querySelector('[data-bs-dismiss="offcanvas"]') as HTMLElement;
      if (botonCerrar) botonCerrar.click();
    }
  }

  actualizarUrlFoto(): void {
    const user = this.authService.getUser();
    if (user?.foto && user.foto !== 'default.png') {
      this.urlFotoUsuario = `http://localhost:8080/fotos/${user.foto}?t=${this.timestampFotoUsuario}`;
    } else {
      this.urlFotoUsuario = 'images/User.png';
    }
  }

  abrirCambiarFoto(event?: MouseEvent): void {
    if (event) event.stopPropagation();
    if (!this.codperUsuarioActual) {
      alert('Debe iniciar sesión para cambiar la foto');
      return;
    }
    this.archivoFotoSeleccionado = null;
    this.nombreArchivoSeleccionado = '';
    this.mostrarModalFoto = true;
    this.mostrarUsuario = false;
  }

  onArchivoSeleccionado(event: any): void {
    const archivo: File = event.target.files[0];
    if (!archivo) return;
    if (this.urlPreviewFoto) {
      URL.revokeObjectURL(this.urlPreviewFoto);
    }
    this.archivoFotoSeleccionado = archivo;
    this.nombreArchivoSeleccionado = archivo.name;
    this.urlPreviewFoto = URL.createObjectURL(archivo);
  }

  confirmarCambioFoto(): void {
    if (!this.archivoFotoSeleccionado || !this.codperUsuarioActual) {
      alert('Debe seleccionar una imagen');
      return;
    }
    this.fotitosService
      .subirFoto(this.codperUsuarioActual, this.archivoFotoSeleccionado)
      .subscribe({
        next: (res) => {
          alert('Foto actualizada correctamente');
          this.authService.actualizarFotoUsuario(res.foto);
          this.timestampFotoUsuario = Date.now();
          this.actualizarUrlFoto();
          this.fotoEvents.notificarCambioFoto(this.codperUsuarioActual!);
          if (this.urlPreviewFoto) {
            URL.revokeObjectURL(this.urlPreviewFoto);
            this.urlPreviewFoto = null;
          }
          this.mostrarModalFoto = false;
          this.archivoFotoSeleccionado = null;
          this.nombreArchivoSeleccionado = '';
        },
        error: (err: any) => {
          alert('Error al subir la foto: ' + (err.error?.message || err.message));
        },
      });
  }

  cancelarCambioFoto(): void {
    if (this.urlPreviewFoto) {
      URL.revokeObjectURL(this.urlPreviewFoto);
      this.urlPreviewFoto = null;
    }
    this.mostrarModalFoto = false;
    this.archivoFotoSeleccionado = null;
    this.nombreArchivoSeleccionado = '';
  }
}
