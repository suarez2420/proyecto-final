import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { DevolucionResponse } from '../../devoluciones/models/devolucion.model';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AnularDevolucionesService {
  private apiUrl = `${environment.apiUrl}/anular-devoluciones`;

  constructor(private http: HttpClient) {}

  // LISTAR DEVOLUCIONES
  listar(estado?: number | null): Observable<DevolucionResponse[]> {
    let params = new HttpParams();

    if (estado !== undefined && estado !== null) {
      params = params.set('estado', estado);
    }

    return this.http.get<DevolucionResponse[]>(this.apiUrl, { params });
  }

  // ANULAR DEVOLUCION
  anular(codip: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${codip}`, {});
  }
}
