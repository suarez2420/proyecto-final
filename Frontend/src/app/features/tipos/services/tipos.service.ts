import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Tipo } from '../models/tipo.model';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TiposService {
  private apiUrl = `${environment.apiUrl}/tipos`;

  constructor(private http: HttpClient) {}

  listar(filtro?: string, estado?: number): Observable<Tipo[]> {
    let params = new HttpParams();

    if (filtro) params = params.set('filtro', filtro);
    if (estado !== undefined && estado !== null) params = params.set('estado', estado);

    return this.http.get<Tipo[]>(this.apiUrl, { params });
  }

  crear(tipo: any): Observable<Tipo> {
    return this.http.post<Tipo>(this.apiUrl, tipo);
  }

  modificar(id: number, tipo: any): Observable<Tipo> {
    return this.http.put<Tipo>(`${this.apiUrl}/${id}`, tipo);
  }

  darDeBaja(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  habilitar(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/habilitar`, {});
  }
}
