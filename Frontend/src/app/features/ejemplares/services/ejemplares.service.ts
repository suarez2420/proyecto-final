import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Ejemplar } from '../models/ejemplar.model';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class EjemplaresService {
  private apiUrl = `${environment.apiUrl}/ejemplares`;

  constructor(private http: HttpClient) {}

  listarPorTexto(codt: number, estado?: number): Observable<Ejemplar[]> {
    let params = new HttpParams();
    if (estado !== undefined && estado !== null) params = params.set('estado', estado);
    return this.http.get<Ejemplar[]>(`${this.apiUrl}/texto/${codt}`, { params });
  }

  crear(codt: number, codinv: number, perResp: string): Observable<Ejemplar> {
    return this.http.post<Ejemplar>(`${this.apiUrl}/texto/${codt}`, { codinv, perResp });
  }

  modificar(codinvViejo: number, codinvNuevo: number): Observable<Ejemplar> {
    return this.http.put<Ejemplar>(`${this.apiUrl}/${codinvViejo}`, { codinvNuevo });
  }

  darDeBaja(codinv: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${codinv}`);
  }

  habilitar(codinv: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${codinv}/habilitar`, {});
  }
  listarDisponibles(): Observable<Ejemplar[]> {
    return this.http.get<Ejemplar[]>(`${this.apiUrl}/disponibles`);
  }
}
