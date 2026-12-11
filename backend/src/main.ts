import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  validarConfiguracionProduccion(logger);

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    instrument: ObserveInstrument,
  });
  // Render y Vercel terminan TLS en su proxy: confiamos en X-Forwarded-*.
  app.set('trust proxy', 1);
  app.enableShutdownHooks();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  const corsOrigins = (
    process.env.CORS_ORIGIN ?? 'http://localhost:4200,http://127.0.0.1:4200'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
  app.enableCors({
    origin: corsOrigins,
    methods: ['GET', 'HEAD', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  });
  logger.log(
    `CORS permitido para: ${corsOrigins.join(', ') || '(ninguno)'}`,
  );
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();

/**
 * Fallar al arrancar es preferible a desplegar con un JWT debil. Los secretos
 * llegan solo por variables del hosting; nunca se leen del repositorio.
 */
function validarConfiguracionProduccion(logger: Logger): void {
  if (process.env.NODE_ENV !== 'production') {
    return;
  }
  const jwtSecret = process.env.JWT_SECRET ?? '';
  if (jwtSecret.length < 32) {
    throw new Error(
      'JWT_SECRET debe tener al menos 32 caracteres en produccion',
    );
  }
  const cors = process.env.CORS_ORIGIN ?? '';
  if (!cors || cors.includes('localhost') || cors.includes('127.0.0.1')) {
    logger.warn(
      'CORS_ORIGIN no apunta a un dominio publico; configura la URL real de Vercel en produccion',
    );
  }
}
