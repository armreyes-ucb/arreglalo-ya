/**
 * Regla única para decidir si el código OTP puede mostrarse en la respuesta
 * HTTP y en los logs. El canal SMS es simulado, pero el código nunca debe
 * filtrarse en producción.
 *
 * Se muestra únicamente cuando:
 * - NODE_ENV es `development` o `demo`, o
 * - OTP_MOSTRAR_CODIGO tiene el valor `true`.
 *
 * En `production` siempre se oculta, incluso si el flag está activo.
 */
export function debeMostrarCodigoOtp(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  const entorno = (env.NODE_ENV ?? '').trim().toLowerCase();

  if (entorno === 'production') {
    return false;
  }

  const flagActivo =
    (env.OTP_MOSTRAR_CODIGO ?? '').trim().toLowerCase() === 'true';

  return (
    entorno === 'development' || entorno === 'demo' || flagActivo
  );
}
