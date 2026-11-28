export interface DevolucionRequest {
  codip: number;
  ejemplaresDevueltos: number[];
  loginUsuario: string;
}

// 👇 NUEVAS INTERFACES PARA ANULAR DEVOLUCIONES
export interface DevolucionResponse {
  codip: number;
  fecha: string;
  estado: number;
  nombreEstudiante: string;
  detalle: DetalleDevolucion[];
}

export interface DetalleDevolucion {
  codinv: number;
  tituloEjemplar: string;
}
