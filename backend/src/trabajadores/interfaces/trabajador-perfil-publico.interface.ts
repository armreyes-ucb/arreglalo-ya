import type { EspecialidadTipo } from '../../common/enums/especialidad-tipo.enum.js';
import type { ZonaPublica } from '../../common/interfaces/zona-publica.interface.js';
import type { RendimientoTrabajador } from './rendimiento-trabajador.interface.js';

export interface TrabajadorPerfilPublico {
  id: string;
  nombre_completo: string;
  especialidades: EspecialidadTipo[];
  horarios: string | null;
  precios_estimados: Record<string, number>;
  promedio: number;
  trabajos_completados: number;
  nivel_verificacion: number;
  antecedentes_vencidos: boolean;
  zonas: ZonaPublica[];
  fotos_trabajos: string[];
  rendimiento: RendimientoTrabajador;
}
