import { describe, expect, it } from 'vitest';
import { debeMostrarCodigoOtp } from './otp-visibility.js';

function entorno(
  valores: Record<string, string | undefined>,
): NodeJS.ProcessEnv {
  return valores as NodeJS.ProcessEnv;
}

describe('debeMostrarCodigoOtp', () => {
  it('muestra el código en development', () => {
    expect(
      debeMostrarCodigoOtp(entorno({ NODE_ENV: 'development' })),
    ).toBe(true);
  });

  it('muestra el código en demo', () => {
    expect(debeMostrarCodigoOtp(entorno({ NODE_ENV: 'demo' }))).toBe(
      true,
    );
  });

  it('muestra el código si OTP_MOSTRAR_CODIGO=true', () => {
    expect(
      debeMostrarCodigoOtp(
        entorno({ NODE_ENV: 'test', OTP_MOSTRAR_CODIGO: 'true' }),
      ),
    ).toBe(true);
  });

  it('acepta el flag en mayúsculas y con espacios', () => {
    expect(
      debeMostrarCodigoOtp(
        entorno({ NODE_ENV: 'test', OTP_MOSTRAR_CODIGO: ' TRUE ' }),
      ),
    ).toBe(true);
  });

  it('oculta el código en test si no hay flag', () => {
    expect(debeMostrarCodigoOtp(entorno({ NODE_ENV: 'test' }))).toBe(
      false,
    );
  });

  it('oculta el código si NODE_ENV no está definido', () => {
    expect(debeMostrarCodigoOtp(entorno({}))).toBe(false);
  });

  it('nunca muestra el código en producción, aunque el flag esté activo', () => {
    expect(
      debeMostrarCodigoOtp(
        entorno({
          NODE_ENV: 'production',
          OTP_MOSTRAR_CODIGO: 'true',
        }),
      ),
    ).toBe(false);
  });
});
