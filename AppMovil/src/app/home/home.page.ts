import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core'; // 👈 Agregamos ChangeDetectorRef
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
  IonButtons,
  IonList,
  IonItem,
  IonLabel,
  IonAccordion,
  IonAccordionGroup,
  IonSpinner,
  IonBadge,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { logOutOutline, bookOutline } from 'ionicons/icons';
import { AuthService } from '../core/services/auth';
import { PrestamosService } from '../core/services/prestamos';
import { Prestamo } from '../core/models/prestamo';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonIcon,
    IonButtons,
    IonList,
    IonItem,
    IonLabel,
    IonAccordion,
    IonAccordionGroup,
    IonSpinner,
    IonBadge,
  ],
})
export class HomePage implements OnInit {
  private authService = inject(AuthService);
  private prestamosService = inject(PrestamosService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef); // 👈 Herramienta para forzar la actualización visual

  prestamos: Prestamo[] = [];
  cargando: boolean = true;

  constructor() {
    addIcons({ logOutOutline, bookOutline });
  }

  ngOnInit() {
    this.cargarMisPrestamos();
  }

  cargarMisPrestamos() {
    this.cargando = true;
    this.prestamosService.getMisPrestamos().subscribe({
      next: (data) => {
        console.log('Datos recibidos del backend:', data);
        this.prestamos = data || [];
        this.cargando = false;
        this.cdr.detectChanges(); // 👈 Forzamos a Angular a pintar la pantalla
      },
      error: (err) => {
        console.error('Error:', err);
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }

  cerrarSesion() {
    this.authService.logout();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
