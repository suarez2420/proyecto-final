import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DevolucionRequest } from '../models/devolucion.model';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DevolucionesService {
  // Asumiendo que tu environment.apiUrl es 'http://localhost:8080'
  private apiUrl = `${environment.apiUrl}/devoluciones`;

  constructor(private http: HttpClient) {}

  registrarDevolucion(dto: DevolucionRequest): Observable<any> {
    return this.http.post(this.apiUrl, dto);
  }
}
