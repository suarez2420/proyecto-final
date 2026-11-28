import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AdminGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(): boolean {
    // 1. Verificamos si hay un token guardado (si está logueado)
    const token = localStorage.getItem('token');

    if (!token) {
      this.router.navigate(['/login']); // Si no hay token, al login
      return false;
    }

    // 2. Opcional: Verificar si el rol es Administrador
    // (Asumiendo que guardas el rol en el localStorage o dentro del objeto 'user')
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      // Aquí debes adaptarlo a cómo guardes el rol. Por ejemplo:
      // if (user.rol !== 'Administrador') { ... }
    }

    return true; // Si tiene token, lo dejamos pasar
  }
}
