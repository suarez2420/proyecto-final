import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Prestamo } from '../models/prestamo';

@Injectable({
  providedIn: 'root',
})
export class PrestamosService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/prestamos`;

  getMisPrestamos(): Observable<Prestamo[]> {
    const token = localStorage.getItem('token');

    // Forzamos el encabezado de autorización directamente aquí
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get<Prestamo[]>(`${this.apiUrl}/mis-prestamos`, { headers });
  }
}
