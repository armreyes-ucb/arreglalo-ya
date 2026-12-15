import { describe, expect, it } from 'vitest';
import {
  mesActualBolivia,
  rangoMesBolivia,
} from './fechas.js';

describe('rangoMesBolivia', () => {
  it('devuelve el mes completo en instantes absolutos (UTC-4)', () => {
    const { inicio, fin } = rangoMesBolivia(2026, 12);

    expect(inicio.toISOString()).toBe('2026-12-01T04:00:00.000Z');
    expect(fin.toISOString()).toBe('2027-01-01T04:00:00.000Z');
  });

  it('respeta los años bisiestos', () => {
    const { inicio, fin } = rangoMesBolivia(2024, 2);

    expect(inicio.toISOString()).toBe('2024-02-01T04:00:00.000Z');
    expect(fin.toISOString()).toBe('2024-03-01T04:00:00.000Z');
  });

  it('usa un intervalo semiabierto entre meses consecutivos', () => {
    const enero = rangoMesBolivia(2026, 1);
    const febrero = rangoMesBolivia(2026, 2);

    expect(enero.fin.toISOString()).toBe(febrero.inicio.toISOString());
  });
});

describe('mesActualBolivia', () => {
  it('usa el calendario de Bolivia y no el del servidor', () => {
    const periodo = mesActualBolivia(
      new Date('2026-12-15T02:30:00.000Z'),
    );

    expect(periodo).toEqual({ anio: 2026, mes: 12 });
  });

  it('mantiene el mes anterior cuando en Bolivia todavía es fin de mes', () => {
    const periodo = mesActualBolivia(
      new Date('2026-01-01T02:00:00.000Z'),
    );

    expect(periodo).toEqual({ anio: 2025, mes: 12 });
  });
});
