export interface Prestamo {
  codip: number;
  fecha: string;
  fini: string;
  ffin: string;
  tipopres: number;
  estado: number;
  nombreEstudiante: string;
  detalle: DetallePrestamo[];
}

export interface DetallePrestamo {
  codinv: number;
  tituloEjemplar: string;
  estado: number;
}
