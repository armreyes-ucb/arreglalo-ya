import type { EstadoTransferencia } from '../../common/enums/estado-transferencia.enum.js';

/** Evento de auditoría de la transferencia (trazabilidad). */
export interface EventoTransferencia {
  estado: EstadoTransferencia;
  fecha: string;
  usuario_id: string;
  resultado: string;
}

/**
 * Registro público de la transferencia del pago inicial al trabajador.
 *
 * `monto_bruto` es el monto recaudado por la plataforma (25% del total),
 * `comision` es la comisión configurada y `monto_neto` es lo que recibe el
 * trabajador. La operación bancaria externa no está integrada, pero el
 * registro, sus estados y su trazabilidad sí son reales.
 */
export interface TransferenciaPublica {
  id: string;
  pago_id: string;
  estado: EstadoTransferencia;
  monto_bruto: number;
  comision_pct: number;
  comision: number;
  monto_neto: number;
  referencia: string | null;
  ejecutado_por: string | null;
  ejecutado_en: string | null;
  resultado: string | null;
  motivo_fallo: string | null;
  creada_en: string;
  actualizada_en: string;
  eventos: EventoTransferencia[];
}
