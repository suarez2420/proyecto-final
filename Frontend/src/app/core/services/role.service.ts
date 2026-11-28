import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Rol } from '../models/rol.model';

@Injectable({
  providedIn: 'root',
})
export class RoleService {
  private apiUrl = 'http://localhost:8080';

  private cacheRolesUsuario: Map<string, Rol[]> = new Map();

  constructor(private http: HttpClient) {}

  obtenerRolesDeUsuario(login: string): Observable<Rol[]> {
    if (this.cacheRolesUsuario.has(login)) {
      return of(this.cacheRolesUsuario.get(login)!);
    }

    return this.http.get<Rol[]>(`${this.apiUrl}/roles/usuario/${login}`).pipe(
      tap((roles) => {
        this.cacheRolesUsuario.set(login, roles);
        console.log(`Roles de ${login}:`, roles);
      }),
      catchError((err) => {
        console.error('Error al obtener roles del usuario:', err);
        return of([]);
      }),
    );
  }

  limpiarCache(): void {
    this.cacheRolesUsuario.clear();
  }
}
