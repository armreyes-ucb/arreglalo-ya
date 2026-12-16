export const ZONA_HORARIA_BOLIVIA = 'America/La_Paz';

export interface PeriodoMensual {
  anio: number;
  mes: number;
}

/**
 * Bolivia usa UTC-4 durante todo el año (no aplica horario de verano). El
 * rango se devuelve como instantes absolutos para no depender de la zona
 * horaria del servidor donde corre la aplicación.
 */
export function rangoMesBolivia(
  anio: number,
  mes: number,
): { inicio: Date; fin: Date } {
  return {
    inicio: new Date(Date.UTC(anio, mes - 1, 1, 4)),
    fin: new Date(Date.UTC(anio, mes, 1, 4)),
  };
}

export function mesActualBolivia(
  ahora: Date = new Date(),
): PeriodoMensual {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA_BOLIVIA,
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(ahora);
  const anio = Number(
    partes.find((parte) => parte.type === 'year')?.value,
  );
  const mes = Number(
    partes.find((parte) => parte.type === 'month')?.value,
  );
  return { anio, mes };
}

export function sumarDias(fecha: Date, dias: number): Date {
  const resultado = new Date(fecha);
  resultado.setDate(resultado.getDate() + dias);
  return resultado;
}

export function hoyISO(fecha: Date = new Date()): string {
  return fecha.toISOString().slice(0, 10);
}

export function sumarAniosISO(fecha: Date, anios: number): string {
  const resultado = new Date(fecha);
  resultado.setFullYear(resultado.getFullYear() + anios);
  return hoyISO(resultado);
}

export function diferenciaDias(fechaISO: string, hoy = hoyISO()): number {
  const [anio, mes, dia] = fechaISO.split('-').map(Number);
  const [hoyAnio, hoyMes, hoyDia] = hoy.split('-').map(Number);
  const fecha = Date.UTC(anio, mes - 1, dia);
  const referencia = Date.UTC(hoyAnio, hoyMes - 1, hoyDia);
  return Math.ceil((fecha - referencia) / (24 * 60 * 60 * 1000));
}

export interface EstadoAntecedentes {
  registrado: boolean;
  vencido: boolean;
  por_vencer: boolean;
  dias_restantes: number | null;
}

export function calcularEstadoAntecedentes(
  venceAntecedentes: string | null,
  hoy = hoyISO(),
  diasAviso = 15,
): EstadoAntecedentes {
  const registrado = Boolean(venceAntecedentes);
  const diasRestantes = venceAntecedentes
    ? diferenciaDias(venceAntecedentes, hoy)
    : null;
  const vencido =
    !venceAntecedentes || venceAntecedentes <= hoy;
  return {
    registrado,
    vencido,
    por_vencer:
      !vencido &&
      diasRestantes !== null &&
      diasRestantes <= diasAviso,
    dias_restantes: diasRestantes,
  };
}
