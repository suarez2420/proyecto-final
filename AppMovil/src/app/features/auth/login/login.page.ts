import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonInput,
  IonButton,
  IonSpinner,
  IonToast,
  IonIcon,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { lockClosedOutline, personOutline } from 'ionicons/icons';
import { AuthService } from '../../../core/services/auth';
import { LoginRequest } from '../../../core/models/login-request';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonCardContent,
    IonItem,
    IonInput,
    IonButton,
    IonSpinner,
    IonToast,
    IonIcon,
  ],
})
export class LoginPage {
  private authService = inject(AuthService);
  private router = inject(Router);

  credentials: LoginRequest = { username: '', password: '' };
  cargando = false;
  mostrarToast = false;
  mensajeToast = '';

  constructor() {
    addIcons({ personOutline, lockClosedOutline });
  }

  login() {
    if (!this.credentials.username || !this.credentials.password) {
      this.mensajeToast = 'Por favor, ingrese usuario y contraseña';
      this.mostrarToast = true;
      return;
    }

    this.cargando = true;

    this.authService.login(this.credentials).subscribe({
      next: () => {
        this.cargando = false;
        this.router.navigateByUrl('/home', { replaceUrl: true });
      },
      error: (err) => {
        this.cargando = false;
        this.mensajeToast = 'Credenciales incorrectas o error de servidor';
        this.mostrarToast = true;
        console.error(err);
      },
    });
  }
}
