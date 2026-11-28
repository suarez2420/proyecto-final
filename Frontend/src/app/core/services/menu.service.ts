import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Menu } from '../models/menu.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class MenuService {
  private apiUrl = `${environment.apiUrl}/menu`;
  private menusPorRol: Map<string, Menu[]> = new Map();

  constructor(private http: HttpClient) {}

  // --- MÉTODOS EXISTENTES (NO BORRAR) ---
  obtenerMenusPorRol(codR: string): Observable<Menu[]> {
    if (this.menusPorRol.has(codR)) {
      return of(this.menusPorRol.get(codR)!);
    }
    return this.http.get<Menu[]>(`${this.apiUrl}/rol/${codR}`).pipe(
      tap((menus) => this.menusPorRol.set(codR, menus)),
      catchError((err) => {
        console.error('Error al obtener menús:', err);
        return of([]);
      }),
    );
  }

  limpiarCache(): void {
    this.menusPorRol.clear();
  }

  // --- NUEVOS MÉTODOS PARA LA GESTIÓN (B-16) ---
  listar(nombre?: string, estado?: number | null): Observable<Menu[]> {
    let params = new HttpParams();
    if (nombre) params = params.set('nombre', nombre);

    if (estado === null) {
      params = params.set('todos', 'true');
    } else if (estado !== undefined) {
      params = params.set('estado', estado);
    }

    // 👇 Aquí faltaba el return y la llave de cierre
    return this.http.get<Menu[]>(this.apiUrl, { params });
  }

  crear(menu: any): Observable<Menu> {
    return this.http.post<Menu>(this.apiUrl, menu);
  }

  modificar(id: number, menu: any): Observable<Menu> {
    return this.http.put<Menu>(`${this.apiUrl}/${id}`, menu);
  }

  darDeBaja(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
  habilitar(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/habilitar`, {});
  }
}
