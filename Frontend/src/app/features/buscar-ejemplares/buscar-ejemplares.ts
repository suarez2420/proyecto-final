import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-buscar-ejemplares',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './buscar-ejemplares.html',
  styleUrl: './buscar-ejemplares.css',
})
export class BuscarEjemplaresComponent implements OnInit, OnDestroy {
  private apiUrl = `${environment.apiUrl}`;
  itemsPorPagina = 10;

  // Filtros
  filtroTitulo = '';
  filtroAutor = '';
  filtroArea: number | null = null;
  filtroEditorial: number | null = null;
  filtroTipo: number | null = null;

  // Listas
  areas: any[] = [];
  editoriales: any[] = [];
  tipos: any[] = [];

  // Resultados
  resultados: any[] = [];
  resultadosPaginados: any[] = [];
  totalEncontrados = 0;

  // Paginación
  paginaActual = 1;
  totalPaginas = 1;
  paginasArray: number[] = [];

  // 👇 Lógica para Búsqueda en Tiempo Real
  private searchSubject = new Subject<void>();
  private searchSubscription!: Subscription;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarCombos();
    this.buscar();

    this.searchSubscription = this.searchSubject.pipe(debounceTime(400)).subscribe(() => {
      this.paginaActual = 1;
      this.buscar();
    });
  }

  ngOnDestroy(): void {
    if (this.searchSubscription) this.searchSubscription.unsubscribe();
  }

  // Se llama al escribir en los inputs de texto
  onInputChange(): void {
    this.searchSubject.next();
  }

  cargarCombos() {
    this.http.get<any[]>(`${this.apiUrl}/areas`).subscribe((res) => (this.areas = res));
    this.http.get<any[]>(`${this.apiUrl}/editoriales`).subscribe((res) => (this.editoriales = res));
    // 👇 Solo mostramos los tipos que son digitales (SW = 1) si es que el backend los filtra, sino, los trae todos.
    this.http.get<any[]>(`${this.apiUrl}/tipos`).subscribe((res) => (this.tipos = res));
  }

  buscar() {
    let params: any = {};
    if (this.filtroTitulo) params.titulo = this.filtroTitulo;
    if (this.filtroAutor) params.autor = this.filtroAutor;
    if (this.filtroArea) params.coda = this.filtroArea;
    if (this.filtroEditorial) params.code = this.filtroEditorial;
    if (this.filtroTipo) params.codtipo = this.filtroTipo;

    this.http.get<any[]>(`${this.apiUrl}/busqueda/ejemplares`, { params }).subscribe({
      next: (res) => {
        this.resultados = res;
        this.totalEncontrados = res.length;
        this.paginaActual = 1;
        this.actualizarPaginacion();
      },
      error: (err) => console.error('Error en búsqueda', err),
    });
  }

  limpiar() {
    this.filtroTitulo = '';
    this.filtroAutor = '';
    this.filtroArea = null;
    this.filtroEditorial = null;
    this.filtroTipo = null;
    this.buscar();
  }

  actualizarPaginacion() {
    this.totalPaginas = Math.ceil(this.resultados.length / this.itemsPorPagina) || 1;
    this.paginasArray = Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    this.resultadosPaginados = this.resultados.slice(inicio, inicio + this.itemsPorPagina);
  }

  cambiarPagina(n: number) {
    if (n >= 1 && n <= this.totalPaginas) {
      this.paginaActual = n;
      this.actualizarPaginacion();
    }
  }
}
