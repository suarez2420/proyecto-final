import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Rol } from '../../core/models/rol.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-asignar-roles',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './asignar-roles.html',
  styleUrl: './asignar-roles.css',
})
export class AsignarRolesComponent implements OnInit {
  private apiUrlUsuarios = `${environment.apiUrl}/usuarios`;
  private apiUrlRoles = `${environment.apiUrl}/roles`;
  itemsPorPagina: number = 10;

  // --- LISTA DE USUARIOS (IZQUIERDA) ---
  usuariosOriginales: any[] = [];
  usuariosFiltrados: any[] = [];
  usuariosPaginados: any[] = [];
  usuarioSeleccionado: any = null;
  filtroUsuario: string = '';
  paginaUsuario: number = 1;
  totalPaginasUsuario: number = 1;
  paginasArrayUsuario: number[] = [];

  // --- LISTA DE ROLES (DERECHA) ---
  todosLosRoles: Rol[] = [];
  rolesUsuarioActual: Rol[] = [];
  rolesFiltrados: Rol[] = [];
  rolesPaginados: Rol[] = [];
  filtroRol: string = '';
  filtroAsignacion: 'todos' | 'asignados' | 'no_asignados' = 'todos';
  paginaRol: number = 1;
  totalPaginasRol: number = 1;
  paginasArrayRol: number[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarUsuarios();
    this.cargarTodosLosRoles();
  }

  // ==========================================
  // LÓGICA DE USUARIOS
  // ==========================================
  cargarUsuarios() {
    this.http.get<any[]>(`${this.apiUrlUsuarios}/activos`).subscribe((data) => {
      this.usuariosOriginales = data;
      this.filtrarUsuarios();
    });
  }

  filtrarUsuarios() {
    this.usuariosFiltrados = this.usuariosOriginales.filter((u) =>
      u.nombreCompleto.toLowerCase().includes(this.filtroUsuario.toLowerCase()),
    );
    this.paginaUsuario = 1;
    this.actualizarPaginacionUsuarios();
  }

  actualizarPaginacionUsuarios() {
    this.totalPaginasUsuario = Math.ceil(this.usuariosFiltrados.length / this.itemsPorPagina) || 1;
    this.paginasArrayUsuario = Array.from({ length: this.totalPaginasUsuario }, (_, i) => i + 1);
    const inicio = (this.paginaUsuario - 1) * this.itemsPorPagina;
    this.usuariosPaginados = this.usuariosFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  cambiarPaginaUsuario(n: number) {
    if (n >= 1 && n <= this.totalPaginasUsuario) {
      this.paginaUsuario = n;
      this.actualizarPaginacionUsuarios();
    }
  }

  seleccionarUsuario(u: any) {
    this.usuarioSeleccionado = u;
    this.paginaRol = 1;
    this.filtroAsignacion = 'todos';
    this.cargarRolesDelUsuario(u.login);
  }

  // ==========================================
  // LÓGICA DE ROLES
  // ==========================================
  cargarTodosLosRoles() {
    this.http.get<Rol[]>(`${this.apiUrlRoles}`).subscribe((data) => {
      this.todosLosRoles = data;
      this.filtrarRoles();
    });
  }

  cargarRolesDelUsuario(login: string) {
    this.http.get<Rol[]>(`${this.apiUrlUsuarios}/${login}/roles`).subscribe((rolesAsignados) => {
      this.rolesUsuarioActual = rolesAsignados;
      this.filtrarRoles();
    });
  }

  filtrarRoles() {
    let listaBase = this.todosLosRoles;

    if (this.filtroRol) {
      listaBase = listaBase.filter((r) =>
        r.nombre.toLowerCase().includes(this.filtroRol.toLowerCase()),
      );
    }

    const idsAsignados = this.rolesUsuarioActual.map((r) => r.codr);

    if (this.filtroAsignacion === 'asignados') {
      listaBase = listaBase.filter((r) => idsAsignados.includes(r.codr));
    } else if (this.filtroAsignacion === 'no_asignados') {
      listaBase = listaBase.filter((r) => !idsAsignados.includes(r.codr));
    }

    this.rolesFiltrados = listaBase;
    this.paginaRol = 1;
    this.actualizarPaginacionRoles();
  }

  actualizarPaginacionRoles() {
    this.totalPaginasRol = Math.ceil(this.rolesFiltrados.length / this.itemsPorPagina) || 1;
    this.paginasArrayRol = Array.from({ length: this.totalPaginasRol }, (_, i) => i + 1);
    const inicio = (this.paginaRol - 1) * this.itemsPorPagina;
    this.rolesPaginados = this.rolesFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  cambiarPaginaRol(n: number) {
    if (n >= 1 && n <= this.totalPaginasRol) {
      this.paginaRol = n;
      this.actualizarPaginacionRoles();
    }
  }

  // ==========================================
  // GUARDADO AUTOMÁTICO (Checkboxes)
  // ==========================================
  estaAsignado(rol: Rol): boolean {
    return this.rolesUsuarioActual.some((r) => r.codr === rol.codr);
  }

  toggleRol(rol: Rol, event: any) {
    if (!this.usuarioSeleccionado) return;

    const asignar = event.target.checked;
    const url = `${this.apiUrlUsuarios}/${this.usuarioSeleccionado.login}/roles/${rol.codr}`;

    if (asignar) {
      this.http.post(url, {}).subscribe(() => {
        this.rolesUsuarioActual.push(rol);
        if (this.filtroAsignacion === 'no_asignados') this.filtrarRoles();
      });
    } else {
      this.http.delete(url).subscribe(() => {
        this.rolesUsuarioActual = this.rolesUsuarioActual.filter((r) => r.codr !== rol.codr);
        if (this.filtroAsignacion === 'asignados') this.filtrarRoles();
      });
    }
  }
}
