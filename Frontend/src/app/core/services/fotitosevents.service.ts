import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FotitosEventsService {
  
  // Emite el codper de la persona cuya foto cambió
  private fotoActualizadaSubject = new Subject<number>();

  // Observable público para suscribirse
  fotoActualizada$ = this.fotoActualizadaSubject.asObservable();

  // Método para emitir cuando alguien sube foto
  notificarCambioFoto(codper: number): void {
    this.fotoActualizadaSubject.next(codper);
  }
}
