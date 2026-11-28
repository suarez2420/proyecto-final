import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Autor } from '../models/autor.model';
import { environment } from '../../../../environments/environment';
@Injectable({ providedIn: 'root' })
export class AutoresService {
  private apiUrl = `${environment.apiUrl}/autores`;

  constructor(private http: HttpClient) {}

  listar(filtro?: string, estado?: number): Observable<Autor[]> {
    let params = new HttpParams();
    if (filtro) params = params.set('filtro', filtro);
    if (estado !== undefined && estado !== null) params = params.set('estado', estado);
    return this.http.get<Autor[]>(this.apiUrl, { params });
  }

  crear(autor: any): Observable<Autor> {
    return this.http.post<Autor>(this.apiUrl, autor);
  }

  modificar(id: number, autor: any): Observable<Autor> {
    return this.http.put<Autor>(`${this.apiUrl}/${id}`, autor);
  }

  darDeBaja(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  habilitar(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/habilitar`, {});
  }
}
