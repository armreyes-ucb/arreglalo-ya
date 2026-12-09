import { Logger } from '@nestjs/common';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { SmsVerificationService } from './sms-verification.service.js';

const TELEFONO = '+59170000001';

describe('SmsVerificationService', () => {
  let service: SmsVerificationService;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));
    vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    service = new SmsVerificationService();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('genera un código de 6 dígitos con expiración de 5 minutos', () => {
    const resultado = service.generarCodigo(TELEFONO);

    expect(resultado.codigo).toMatch(/^\d{6}$/);
    expect(resultado.expiraEnSegundos).toBe(300);
  });

  it('valida el código correcto una sola vez', () => {
    const { codigo } = service.generarCodigo(TELEFONO);

    expect(() =>
      service.validarCodigo(TELEFONO, codigo),
    ).not.toThrow();
    expect(() =>
      service.validarCodigo(TELEFONO, codigo),
    ).toThrow('Solicita un código');
  });

  it('rechaza el código después de 5 minutos', () => {
    const { codigo } = service.generarCodigo(TELEFONO);
    vi.advanceTimersByTime(5 * 60 * 1000);

    expect(() =>
      service.validarCodigo(TELEFONO, codigo),
    ).toThrow('expiró');
  });

  it('bloquea tras 3 intentos incorrectos', () => {
    const { codigo } = service.generarCodigo(TELEFONO);
    const incorrecto = codigo === '000000' ? '111111' : '000000';

    for (let intento = 0; intento < 2; intento += 1) {
      expect(() =>
        service.validarCodigo(TELEFONO, incorrecto),
      ).toThrow('incorrecto');
    }
    expect(() =>
      service.validarCodigo(TELEFONO, incorrecto),
    ).toThrow('máximo de intentos');
    expect(() =>
      service.validarCodigo(TELEFONO, codigo),
    ).toThrow('Solicita un código');
  });

  it('pedir un nuevo código invalida el anterior', () => {
    const seam = service as unknown as {
      generarCodigoAleatorio: () => string;
    };
    const spy = vi.spyOn(seam, 'generarCodigoAleatorio');
    spy.mockReturnValueOnce('111111').mockReturnValueOnce('222222');

    const primero = service.generarCodigo(TELEFONO);
    const segundo = service.generarCodigo(TELEFONO);

    expect(primero.codigo).toBe('111111');
    expect(segundo.codigo).toBe('222222');
    expect(() =>
      service.validarCodigo(TELEFONO, primero.codigo),
    ).toThrow('incorrecto');
    expect(() =>
      service.validarCodigo(TELEFONO, segundo.codigo),
    ).not.toThrow();
  });

  it('registra cada envío con teléfono, fecha, resultado y canal', () => {
    service.generarCodigo(TELEFONO);
    vi.advanceTimersByTime(1000);
    service.generarCodigo(TELEFONO);

    const envios = service.listarEnvios();

    expect(envios).toHaveLength(2);
    expect(envios[0]).toMatchObject({
      telefono: TELEFONO,
      resultado: 'ENVIADO',
      canal: 'SIMULADO',
    });
    expect(envios[0]?.fecha).toBeInstanceOf(Date);
    expect(envios[1]?.fecha.getTime()).toBeGreaterThan(
      envios[0]?.fecha.getTime() ?? 0,
    );
  });
});
