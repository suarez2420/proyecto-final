import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  @Output() loginExitoso = new EventEmitter<any>();
  @Output() cancelar = new EventEmitter<void>();

  usuario: string = '';
  password: string = '';

  mensajeError: string = '';

  constructor(private authService: AuthService) {}

  aceptarLogin(): void {
    this.mensajeError = '';

    if (!this.usuario || !this.password) {
      this.mensajeError = 'Debe ingresar usuario y password';
      return;
    }

   this.authService
     .login({
       username: this.usuario,
       password: this.password,
     })
     .subscribe({
       next: (resp) => {
         this.mensajeError = '';
         this.loginExitoso.emit(resp);
       },
       error: (err) => {
         if (err.status === 401) {
           this.mensajeError = 'Usuario o contraseña incorrectos';
         } else {
           this.mensajeError = 'Error de conexión';
         }
       },
     });
  }

  cancelarLogin(): void {
    this.cancelar.emit();
    this.usuario = '';
    this.password = '';
    this.mensajeError = '';
  }
}
