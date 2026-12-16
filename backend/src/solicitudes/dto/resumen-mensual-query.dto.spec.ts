// `@Type` de class-transformer consulta Reflect.getMetadata al decorar.
import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { ResumenMensualQueryDto } from './resumen-mensual-query.dto.js';

async function validar(payload: unknown) {
  const dto = plainToInstance(ResumenMensualQueryDto, payload);
  return validate(dto);
}

describe('ResumenMensualQueryDto', () => {
  it('acepta un año y mes válidos', async () => {
    expect(await validar({ anio: 2026, mes: 12 })).toHaveLength(0);
  });

  it('acepta la ausencia de ambos parámetros', async () => {
    expect(await validar({})).toHaveLength(0);
  });

  it('rechaza valores no numéricos', async () => {
    const errores = await validar({ anio: 'abc', mes: 12 });

    expect(errores.some((error) => error.property === 'anio')).toBe(
      true,
    );
  });

  it('rechaza decimales', async () => {
    const errores = await validar({ anio: 2026.5, mes: 12 });

    expect(errores.some((error) => error.property === 'anio')).toBe(
      true,
    );
  });

  it('rechaza meses fuera de rango', async () => {
    expect(
      (await validar({ anio: 2026, mes: 0 })).some(
        (error) => error.property === 'mes',
      ),
    ).toBe(true);
    expect(
      (await validar({ anio: 2026, mes: 13 })).some(
        (error) => error.property === 'mes',
      ),
    ).toBe(true);
  });

  it('rechaza años fuera de rango y parámetros vacíos', async () => {
    expect(
      (await validar({ anio: 1999, mes: 12 })).some(
        (error) => error.property === 'anio',
      ),
    ).toBe(true);
    expect(
      (await validar({ anio: 2101, mes: 12 })).some(
        (error) => error.property === 'anio',
      ),
    ).toBe(true);
    expect(
      (await validar({ anio: '', mes: 12 })).some(
        (error) => error.property === 'anio',
      ),
    ).toBe(true);
  });
});
