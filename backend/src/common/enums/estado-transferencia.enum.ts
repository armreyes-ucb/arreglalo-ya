/**
 * Ciclo de vida de la transferencia del pago inicial al trabajador.
 *
 * PENDIENTE -> EN_PROCESO -> COMPLETADA
 *                          -> FALLIDA
 *
 * COMPLETADA y FALLIDA son estados terminales: no se puede volver a
 * procesar la misma transferencia (idempotencia por pago).
 */
export enum EstadoTransferencia {
  PENDIENTE = 'PENDIENTE',
  EN_PROCESO = 'EN_PROCESO',
  COMPLETADA = 'COMPLETADA',
  FALLIDA = 'FALLIDA',
}
