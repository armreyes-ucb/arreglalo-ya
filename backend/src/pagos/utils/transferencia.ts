import { randomUUID } from 'node:crypto';
import { EstadoTransferencia } from '../../common/enums/estado-transferencia.enum.js';
import type { Pago } from '../../entities/pago.entity.js';
import type {
  EventoTransferencia,
  TransferenciaPublica,
} from '../interfaces/transferencia.interface.js';

/**
 * La tabla `pago` no se puede modificar (DDL congelado), así que el registro
 * estructurado de la transferencia se persiste en la columna de texto
 * `comprobante_transferencia`. El comprobante legible se expone aparte como
 * `referencia`; las filas antiguas con un texto plano siguen funcionando.
 */
const ESTADOS: EstadoTransferencia[] = [
  EstadoTransferencia.PENDIENTE,
  EstadoTransferencia.EN_PROCESO,
  EstadoTransferencia.COMPLETADA,
  EstadoTransferencia.FALLIDA,
];

export function redondearBs(valor: number): number {
  return Math.round(valor * 2) / 2;
}

/**
 * La configuración expresa la comisión sobre el total acordado y el pago
 * inicial también como porcentaje del total. Para obtener la comisión a
 * partir del monto bruto hay que convertir ambos porcentajes.
 */
function calcularComisionDesdeConfiguracion(
  montoBruto: number,
  { comisionPct, pagoInicialPct }: ParametrosComisionTransferencia,
): number {
  if (
    !Number.isFinite(comisionPct) ||
    !Number.isFinite(pagoInicialPct) ||
    pagoInicialPct <= 0
  ) {
    return 0;
  }
  return redondearBs(
    montoBruto * (comisionPct / pagoInicialPct),
  );
}

function esTransferencia(valor: unknown): valor is TransferenciaPublica {
  if (!valor || typeof valor !== 'object') {
    return false;
  }
  const registro = valor as Partial<TransferenciaPublica>;
  return (
    typeof registro.id === 'string' &&
    typeof registro.pago_id === 'string' &&
    typeof registro.estado === 'string' &&
    ESTADOS.includes(registro.estado as EstadoTransferencia) &&
    typeof registro.monto_bruto === 'number' &&
    typeof registro.comision === 'number' &&
    typeof registro.monto_neto === 'number' &&
    Array.isArray(registro.eventos)
  );
}

function transferenciaLegada(pago: Pago, referencia: string): TransferenciaPublica {
  const base =
    pago.precioTotalAcordado > 0
      ? pago.precioTotalAcordado
      : pago.pagoInicial25;
  const comisionPct =
    base > 0
      ? Math.round((pago.comision5 / base) * 10000) / 100
      : 0;

  return {
    id: `legado-${pago.id}`,
    pago_id: pago.id,
    estado: EstadoTransferencia.COMPLETADA,
    monto_bruto: pago.pagoInicial25,
    comision_pct: comisionPct,
    comision: pago.comision5,
    monto_neto: pago.parteTrabajador20,
    referencia,
    ejecutado_por: null,
    ejecutado_en: null,
    resultado: 'Transferencia registrada antes de la máquina de estados',
    motivo_fallo: null,
    creada_en: '',
    actualizada_en: '',
    eventos: [],
  };
}

/** Lee el registro persistido; devuelve null si el pago no tiene transferencia. */
export function leerTransferencia(pago: Pago): TransferenciaPublica | null {
  const crudo = pago.comprobanteTransferencia;
  if (!crudo) {
    return null;
  }

  try {
    const parseado: unknown = JSON.parse(crudo);
    if (esTransferencia(parseado)) {
      return parseado;
    }
  } catch {
    // Texto plano: comprobante de una versión anterior.
  }

  return pago.transferidoAlTrabajador
    ? transferenciaLegada(pago, crudo)
    : null;
}

/** Persiste el registro y mantiene sincronizado el indicador histórico. */
export function guardarTransferencia(
  pago: Pago,
  transferencia: TransferenciaPublica,
): void {
  pago.comprobanteTransferencia = JSON.stringify(transferencia);
  pago.transferidoAlTrabajador =
    transferencia.estado === EstadoTransferencia.COMPLETADA;
}

export function generarReferenciaTransferencia(pagoId: string): string {
  const identificador = pagoId.replace(/-/g, '').slice(0, 12).toUpperCase();
  const sufijo = Date.now().toString(36).toUpperCase();
  return `TRF-${identificador}-${sufijo}`;
}

export function nuevoEvento(
  estado: EstadoTransferencia,
  usuarioId: string,
  resultado: string,
  fecha: Date = new Date(),
): EventoTransferencia {
  return {
    estado,
    fecha: fecha.toISOString(),
    usuario_id: usuarioId,
    resultado,
  };
}

export interface ParametrosComisionTransferencia {
  comisionPct: number;
  pagoInicialPct: number;
}

/**
 * Crea el registro PENDIENTE con el desglose congelado del pago.
 *
 * La comisión sale de la configuración vigente, pero los montos se calculan
 * con los valores ya congelados en el pago (CP35): un cambio posterior de
 * porcentajes no altera una transferencia ya generada. Solo si el pago no
 * trae una comisión válida se recalcula con los porcentajes configurados.
 */
export function crearTransferenciaPendiente(
  pago: Pago,
  parametros: ParametrosComisionTransferencia,
  usuarioId: string,
  ahora: Date = new Date(),
): TransferenciaPublica {
  const bruto = pago.pagoInicial25;
  const comision =
    Number.isFinite(pago.comision5) && pago.comision5 >= 0
      ? pago.comision5
      : calcularComisionDesdeConfiguracion(bruto, parametros);
  const neto = redondearBs(bruto - comision);
  const fecha = ahora.toISOString();

  return {
    id: randomUUID(),
    pago_id: pago.id,
    estado: EstadoTransferencia.PENDIENTE,
    monto_bruto: bruto,
    comision_pct: parametros.comisionPct,
    comision,
    monto_neto: neto,
    referencia: generarReferenciaTransferencia(pago.id),
    ejecutado_por: null,
    ejecutado_en: null,
    resultado: 'Transferencia creada',
    motivo_fallo: null,
    creada_en: fecha,
    actualizada_en: fecha,
    eventos: [
      nuevoEvento(
        EstadoTransferencia.PENDIENTE,
        usuarioId,
        'Transferencia creada',
        ahora,
      ),
    ],
  };
}
