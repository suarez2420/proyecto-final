export interface Prestamo {
  codip: number;
  fecha: string;
  fini: string;
  ffin: string;
  tipopres: number;
  estado: number;
  codper: number; // 👈 AGREGA ESTO
  ci?: number; // 👈 AGREGA EL SIGNO '?' PARA HACERLO OPCIONAL
  nombreEstudiante: string;
  detalle: DetallePrestamo[];
}

export interface DetallePrestamo {
  codinv: number;
  tituloEjemplar: string;
  estado: number;
}
