import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MenuService } from '../../core/services/menu.service';
import { HttpClient } from '@angular/common/http';
import { Menu } from '../../core/models/menu.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-asignar-procesos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './asignar-procesos.html',
  styleUrl: './asignar-procesos.css',
})
export class AsignarProcesosComponent implements OnInit {
  private apiUrl = `${environment.apiUrl}/menu`;
  itemsPorPagina: number = 10;

  // --- LISTA DE MENÚS (IZQUIERDA) ---
  menusOriginales: Menu[] = [];
  menusFiltrados: Menu[] = [];
  menusPaginados: Menu[] = [];
  menuSeleccionado: Menu | null = null;
  filtroMenu: string = '';
  paginaMenu: number = 1;
  totalPaginasMenu: number = 1;
  paginasArrayMenu: number[] = [];

  // --- LISTA DE PROCESOS (DERECHA) ---
  todosLosProcesos: any[] = [];
  procesosMenuActual: any[] = [];
  procesosFiltrados: any[] = [];
  procesosPaginados: any[] = [];
  filtroProceso: string = '';
  filtroAsignacion: 'todos' | 'asignados' | 'no_asignados' = 'todos';
  paginaProceso: number = 1;
  totalPaginasProceso: number = 1;
  paginasArrayProceso: number[] = [];

  constructor(
    private menuService: MenuService,
    private http: HttpClient,
  ) {}

  ngOnInit(): void {
    this.cargarMenus();
    this.cargarTodosLosProcesos();
  }

  // ==========================================
  // LÓGICA DE MENÚS (IZQUIERDA)
  // ==========================================
  cargarMenus() {
    this.menuService.listar(undefined, 1).subscribe((data) => {
      this.menusOriginales = data;
      this.filtrarMenus();
    });
  }

  // Se ejecuta al presionar Enter en el input de búsqueda
  filtrarMenus() {
    this.menusFiltrados = this.menusOriginales.filter((m) =>
      m.nombre.toLowerCase().includes(this.filtroMenu.toLowerCase()),
    );
    this.paginaMenu = 1; // Reiniciamos a la primera página
    this.actualizarPaginacionMenus();
  }

  actualizarPaginacionMenus() {
    this.totalPaginasMenu = Math.ceil(this.menusFiltrados.length / this.itemsPorPagina) || 1;
    this.paginasArrayMenu = Array.from({ length: this.totalPaginasMenu }, (_, i) => i + 1);
    const inicio = (this.paginaMenu - 1) * this.itemsPorPagina;
    this.menusPaginados = this.menusFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  cambiarPaginaMenu(n: number) {
    if (n >= 1 && n <= this.totalPaginasMenu) {
      this.paginaMenu = n;
      this.actualizarPaginacionMenus();
    }
  }

  seleccionarMenu(m: Menu) {
    this.menuSeleccionado = m;
    this.paginaProceso = 1;
    this.filtroAsignacion = 'todos'; // Reiniciamos el filtro al cambiar de menú
    this.cargarProcesosDelMenu(m.codM);
  }

  // ==========================================
  // LÓGICA DE PROCESOS (DERECHA)
  // ==========================================
  cargarTodosLosProcesos() {
    this.http.get<any[]>(`${this.apiUrl}/procesos/todos`).subscribe({
      next: (data) => {
        this.todosLosProcesos = data;
        this.filtrarProcesos();
      },
      error: (err) => console.error('Error al cargar todos los procesos', err),
    });
  }

  cargarProcesosDelMenu(codm: number) {
    this.http.get<any[]>(`${this.apiUrl}/${codm}/procesos`).subscribe({
      next: (procesosAsignados) => {
        this.procesosMenuActual = procesosAsignados;
        this.filtrarProcesos();
      },
      error: (err) => console.error('Error cargando procesos del menú', err),
    });
  }

  // Se ejecuta al presionar Enter en el input o al cambiar los radio buttons
  filtrarProcesos() {
    let listaBase = this.todosLosProcesos;

    if (this.filtroProceso) {
      listaBase = listaBase.filter((p) =>
        p.nombre.toLowerCase().includes(this.filtroProceso.toLowerCase()),
      );
    }

    const idsAsignados = this.procesosMenuActual.map((p) => p.cod);

    if (this.filtroAsignacion === 'asignados') {
      listaBase = listaBase.filter((p) => idsAsignados.includes(p.cod));
    } else if (this.filtroAsignacion === 'no_asignados') {
      listaBase = listaBase.filter((p) => !idsAsignados.includes(p.cod));
    }

    this.procesosFiltrados = listaBase;
    this.paginaProceso = 1; // Reiniciamos a la primera página
    this.actualizarPaginacionProcesos();
  }

  actualizarPaginacionProcesos() {
    this.totalPaginasProceso = Math.ceil(this.procesosFiltrados.length / this.itemsPorPagina) || 1;
    this.paginasArrayProceso = Array.from({ length: this.totalPaginasProceso }, (_, i) => i + 1);
    const inicio = (this.paginaProceso - 1) * this.itemsPorPagina;
    this.procesosPaginados = this.procesosFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  cambiarPaginaProceso(n: number) {
    if (n >= 1 && n <= this.totalPaginasProceso) {
      this.paginaProceso = n;
      this.actualizarPaginacionProcesos();
    }
  }

  // ==========================================
  // GUARDADO AUTOMÁTICO (Checkboxes)
  // ==========================================
  estaAsignado(proceso: any): boolean {
    return this.procesosMenuActual.some((p) => p.cod === proceso.cod);
  }

  toggleProceso(proceso: any, event: any) {
    if (!this.menuSeleccionado) return;

    const asignar = event.target.checked;
    const url = `${this.apiUrl}/${this.menuSeleccionado.codM}/procesos/${proceso.cod}`;

    if (asignar) {
      this.http.post(url, {}).subscribe(() => {
        this.procesosMenuActual.push(proceso); // Actualizamos la lista local
        // Si estamos filtrando por "No Asignados", el proceso debe desaparecer de la vista
        if (this.filtroAsignacion === 'no_asignados') this.filtrarProcesos();
      });
    } else {
      this.http.delete(url).subscribe(() => {
        this.procesosMenuActual = this.procesosMenuActual.filter((p) => p.cod !== proceso.cod);
        // Si estamos filtrando por "Si Asignados", el proceso debe desaparecer de la vista
        if (this.filtroAsignacion === 'asignados') this.filtrarProcesos();
      });
    }
  }
}
