/**
 * Resumen mensual de la actividad del cliente autenticado.
 *
 * `total_gastado` suma el precio total acordado de los servicios finalizados
 * durante el periodo. Es un criterio de imputación por fecha de finalización,
 * no un registro contable por fecha individual de pago.
 */
export interface ResumenMensualCliente {
  anio: number;
  mes: number;
  servicios_solicitados: number;
  servicios_completados: number;
  total_gastado: number;
}
