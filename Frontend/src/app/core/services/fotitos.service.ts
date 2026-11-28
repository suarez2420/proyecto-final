import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FotitosService {
  private apiUrl = 'http://localhost:8080/personas';

  constructor(private http: HttpClient) {}

  subirFoto(codper: number, archivo: File): Observable<any> {
    const formData = new FormData();
    formData.append('archivo', archivo);
    return this.http.post(`${this.apiUrl}/${codper}/foto`, formData);
  }
}

