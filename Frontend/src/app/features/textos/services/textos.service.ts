import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Texto } from '../models/texto.model';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TextosService {
  private apiUrl = `${environment.apiUrl}/textos`;

  constructor(private http: HttpClient) {}

  listar(
    filtro?: string,
    estado?: number,
    code?: number,
    coda?: number,
    coditipo?: number,
  ): Observable<Texto[]> {
    let params = new HttpParams();

    if (filtro) params = params.set('filtro', filtro);
    if (estado !== undefined && estado !== null) params = params.set('estado', estado);
    if (code) params = params.set('code', code);
    if (coda) params = params.set('coda', coda);
    if (coditipo) params = params.set('coditipo', coditipo);

    return this.http.get<Texto[]>(this.apiUrl, { params });
  }

  crear(texto: any): Observable<Texto> {
    return this.http.post<Texto>(this.apiUrl, texto);
  }

  modificar(id: number, texto: any): Observable<Texto> {
    return this.http.put<Texto>(`${this.apiUrl}/${id}`, texto);
  }

  darDeBaja(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  habilitar(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/habilitar`, {});
  }

  subirDocumento(archivo: File): Observable<{ docum: string }> {
    const formData = new FormData();
    formData.append('archivo', archivo);

    return this.http.post<{ docum: string }>(`${this.apiUrl}/upload`, formData);
  }
}
