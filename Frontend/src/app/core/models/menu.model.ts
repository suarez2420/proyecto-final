import { Proceso } from './proceso.model';

export interface Menu {
  codM: number;
  nombre: string;
  estado: number;
  procesos: Proceso[];
}

export interface MenuResponse {
  menus: Menu[];
}
