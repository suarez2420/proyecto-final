import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { LoginRequest } from '../../core/models/login-request.model';
import { AuthResponse } from '../../core/models/auth-response.model';
import { environment } from '../../../environments/environment';
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient) {}

  login(datos: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, datos).pipe(
      tap((response) => {
        if (response.token) {
          localStorage.setItem('token', response.token);
          localStorage.setItem(
            'user',
            JSON.stringify({
              username: response.username,
              user: response.user,
              cedula: response.cedula,
              codper: response.cedula,
              fecha: response.fecha,
              foto: response.foto || null,
            }),
          );
        }
      }),
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getUser(): any {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  getFechaToken(): string | null {
    const user = this.getUser();
    return user?.fecha ?? null;
  }

  actualizarFotoUsuario(nombreFoto: string): void {
    const user = this.getUser();
    if (user) {
      user.foto = nombreFoto;
      localStorage.setItem('user', JSON.stringify(user));
    }
  }

  getCodper(): number | null {
    const user = this.getUser();
    return user?.codper ? Number(user.codper) : null;
  }

  getUrlFotoUsuario(): string {
    const user = this.getUser();
    if (user?.foto && user.foto !== 'default.png') {
      return `http://localhost:8080/fotos/${user.foto}`;
    }
    return 'images/User.png';
  }
}
