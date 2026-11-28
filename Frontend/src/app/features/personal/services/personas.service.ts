import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Persona } from '../../../core/models/persona.model';
import { environment } from '../../../../environments/environment';
@Injectable({ providedIn: 'root' }) // 👈 ESTA LÍNEA ES CLAVE
export class PersonasService {
  private apiUrl = `${environment.apiUrl}/personas`;

  constructor(private http: HttpClient) {}

  listar(filtro?: string, estado?: number, tipoper?: string): Observable<Persona[]> {
    let params = new HttpParams();
    if (filtro) params = params.set('filtro', filtro);
    if (estado !== undefined && estado !== null) params = params.set('estado', estado);
    if (tipoper) params = params.set('tipoper', tipoper);
    return this.http.get<Persona[]>(this.apiUrl, { params });
  }

  obtener(id: number): Observable<Persona> {
    return this.http.get<Persona>(`${this.apiUrl}/${id}`);
  }

  crear(persona: any): Observable<Persona> {
    return this.http.post<Persona>(this.apiUrl, persona);
  }

  modificar(id: number, persona: any): Observable<Persona> {
    return this.http.put<Persona>(`${this.apiUrl}/${id}`, persona);
  }

  darDeBaja(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  habilitar(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/habilitar`, {});
  }

  subirFoto(id: number, archivo: File): Observable<any> {
    const formData = new FormData();
    formData.append('archivo', archivo);
    return this.http.post(`${this.apiUrl}/${id}/foto`, formData);
  }
  

  listarConCi(): Observable<Persona[]> {
    // ✅ QUITAMOS el '/personas' de aquí, porque apiUrl ya lo incluye
    return this.http.get<Persona[]>(`${this.apiUrl}/con-ci`);
  }
}
