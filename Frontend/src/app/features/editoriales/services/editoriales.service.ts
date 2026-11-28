import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Editorial } from '../models/editorial.model';
import { environment } from '../../../../environments/environment';
@Injectable({ providedIn: 'root' })
export class EditorialesService {
  private apiUrl = `${environment.apiUrl}/editoriales`;

  constructor(private http: HttpClient) {}

  listar(filtro?: string, estado?: number): Observable<Editorial[]> {
    let params = new HttpParams();
    if (filtro) params = params.set('filtro', filtro);
    if (estado !== undefined && estado !== null) params = params.set('estado', estado);
    return this.http.get<Editorial[]>(this.apiUrl, { params });
  }

  crear(editorial: any): Observable<Editorial> {
    return this.http.post<Editorial>(this.apiUrl, editorial);
  }

  modificar(id: number, editorial: any): Observable<Editorial> {
    return this.http.put<Editorial>(`${this.apiUrl}/${id}`, editorial);
  }

  darDeBaja(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  habilitar(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/habilitar`, {});
  }
}
