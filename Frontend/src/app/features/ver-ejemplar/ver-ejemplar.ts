import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-ver-ejemplar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './ver-ejemplar.html',
  styleUrl: './ver-ejemplar.css',
})
// ... (tus imports)
export class VerEjemplarComponent implements OnInit {
  documentoUrl: SafeResourceUrl | null = null;
  urlPdfOriginal: string = ''; // 👈 Nueva variable
  titulo: string = 'Cargando...';

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private sanitizer: DomSanitizer,
  ) {}

  ngOnInit(): void {
    const codinv = this.route.snapshot.paramMap.get('codinv');
    if (codinv) {
      this.http.get<any>(`${environment.apiUrl}/ejemplares/${codinv}`).subscribe({
        next: (res) => {
          this.titulo = res.titulo;
          if (res.documento) {
            // Guardamos la URL limpia para el botón
            this.urlPdfOriginal = `${environment.apiUrl}/documentos/${res.documento}`;
            // Y la sanitizamos para el iframe
            this.documentoUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.urlPdfOriginal);
          } else {
            this.titulo = 'Documento digital no disponible';
          }
        },
        error: () => {
          this.titulo = 'Error al cargar el documento';
        },
      });
    }
  }
}
