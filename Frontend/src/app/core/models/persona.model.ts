export interface Persona {
  codper: number;
  ci: number | null;
  nombre: string;
  ap: string;
  am: string;
  genero: string;
  estado: number;
  tipoper: string;
  foto: string;
  telefonos: string[];
  tieneAcceso?: boolean;
  username?: string;
}
