import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Prestamo } from '../models/prestamo.model';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PrestamosService {
  private apiUrl = `${environment.apiUrl}/prestamos`;

  constructor(private http: HttpClient) {}

  listarFiltrado(
    estado?: number,
    fechaInicio?: string,
    fechaFin?: string,
    estudiante?: string,
  ): Observable<Prestamo[]> {
    let params = new HttpParams();
    if (estado !== undefined && estado !== null) params = params.set('estado', estado);
    if (fechaInicio) params = params.set('fechaInicio', fechaInicio);
    if (fechaFin) params = params.set('fechaFin', fechaFin);
    if (estudiante) params = params.set('estudiante', estudiante);

    return this.http.get<Prestamo[]>(this.apiUrl, { params });
  }

  listar(estado?: number): Observable<Prestamo[]> {
    return this.listarFiltrado(estado);
  }

  crear(prestamo: any): Observable<Prestamo> {
    return this.http.post<Prestamo>(this.apiUrl, prestamo);
  }

  darDeBaja(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }


}
