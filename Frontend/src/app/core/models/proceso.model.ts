export interface Proceso {
  cod: number; // COD (PK de PROCESOS)
  nombre: string; // NOMBRE
  enlace: string; // ENLACE (link o ruta)
  estado: number; // 1=Activo, 0=Anulado
}
