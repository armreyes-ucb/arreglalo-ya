import { EstadoSolicitud } from '../common/enums/estado-solicitud.enum.js';

/**
 * Clasificación de los servicios ya asignados a un prestador
 * (`trabajador_confirmado_id = perfil.id`) para el resumen de rendimiento.
 */
export const ESTADOS_RENDIMIENTO_COMPLETADOS: readonly EstadoSolicitud[] = [
  EstadoSolicitud.FINALIZADA,
];

/** Cancelación directa o anulación (por ejemplo, rechazo del precio final). */
export const ESTADOS_RENDIMIENTO_CANCELADOS: readonly EstadoSolicitud[] = [
  EstadoSolicitud.CANCELADA,
  EstadoSolicitud.ANULADA,
];

/** Asignados que todavía no se finalizaron ni se cancelaron. */
export const ESTADOS_RENDIMIENTO_PENDIENTES: readonly EstadoSolicitud[] = [
  EstadoSolicitud.CONFIRMADA,
  EstadoSolicitud.EN_PROGRESO,
  EstadoSolicitud.TERMINADA_TRABAJADOR,
];
