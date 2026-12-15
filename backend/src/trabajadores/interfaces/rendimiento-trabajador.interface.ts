export interface IndicadorRendimiento {
  cantidad: number;
  porcentaje: number;
}

/**
 * Resumen de rendimiento de un prestador calculado sobre sus servicios
 * asignados (`solicitud.trabajador_confirmado_id = perfil.id`).
 * Los tres porcentajes suman 100.0 cuando `total_servicios > 0` y son 0
 * cuando todavía no tiene servicios asignados.
 */
export interface RendimientoTrabajador {
  total_servicios: number;
  completados: IndicadorRendimiento;
  cancelados: IndicadorRendimiento;
  pendientes: IndicadorRendimiento;
}
