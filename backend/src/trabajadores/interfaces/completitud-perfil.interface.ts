export interface ItemCompletitudPerfil {
  clave: string;
  etiqueta: string;
  sugerencia: string;
  completado: boolean;
  peso: number;
}

export interface CompletitudPerfil {
  porcentaje: number;
  completo: boolean;
  faltantes: string[];
  items: ItemCompletitudPerfil[];
}
