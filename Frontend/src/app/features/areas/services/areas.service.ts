import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Area } from '../models/area.model';
import { environment } from '../../../../environments/environment';
@Injectable({ providedIn: 'root' })
export class AreasService {
  private apiUrl = `${environment.apiUrl}/areas`;

  constructor(private http: HttpClient) {}

  listar(filtro?: string, estado?: number): Observable<Area[]> {
    let params = new HttpParams();
    if (filtro) params = params.set('filtro', filtro);
    if (estado !== undefined && estado !== null) params = params.set('estado', estado);
    return this.http.get<Area[]>(this.apiUrl, { params });
  }

  crear(area: any): Observable<Area> {
    return this.http.post<Area>(this.apiUrl, area);
  }

  modificar(id: number, area: any): Observable<Area> {
    return this.http.put<Area>(`${this.apiUrl}/${id}`, area);
  }

  darDeBaja(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  habilitar(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/habilitar`, {});
  }
}
