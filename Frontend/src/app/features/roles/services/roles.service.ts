import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Rol } from '../models/rol.model';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RolesService {
  private apiUrl = `${environment.apiUrl}/roles`;

  constructor(private http: HttpClient) {}

  listar(nombre?: string, estado?: number | null): Observable<Rol[]> {
    let params = new HttpParams();
    if (nombre) params = params.set('nombre', nombre);

    if (estado === null) {
      params = params.set('todos', 'true');
    } else if (estado !== undefined) {
      params = params.set('estado', estado);
    }

    return this.http.get<Rol[]>(this.apiUrl, { params });
  }

  crear(rol: any): Observable<Rol> {
    return this.http.post<Rol>(this.apiUrl, rol);
  }

  modificar(id: number, rol: any): Observable<Rol> {
    return this.http.put<Rol>(`${this.apiUrl}/${id}`, rol);
  }

  darDeBaja(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  habilitar(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/habilitar`, {});
  }
}
