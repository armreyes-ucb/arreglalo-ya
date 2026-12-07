import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';

export const PASSWORD = process.env.E2E_PASSWORD ?? 'Demo-Arr3glo-2026!';

export const CUENTAS = {
  cliente: process.env.E2E_CLIENTE ?? '7225028655',
  trabajador: process.env.E2E_TRABAJADOR ?? '7154344274',
  supervisor: process.env.E2E_SUPERVISOR ?? '7302147771',
};

/**
 * Levanta la aplicación con la misma configuración global que `main.ts`
 * (ValidationPipe estricto). Sin esto los e2e no validan DTOs como producción.
 */
export async function crearAplicacion(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleRef.createNestApplication();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  await app.init();
  return app;
}

/** Inicia sesión y devuelve el token de acceso. Falla el test si no lo obtiene. */
export async function iniciarSesion(
  app: INestApplication,
  telefono: string,
): Promise<string> {
  const respuesta = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ telefono, password: PASSWORD });

  const cuerpo = respuesta.body as { access_token?: string };
  if (!cuerpo?.access_token) {
    throw new Error(
      `No se pudo iniciar sesión con ${telefono} (HTTP ${respuesta.status}). ` +
        'Verifica que la base tenga los usuarios demo cargados.',
    );
  }
  return cuerpo.access_token;
}

export const auth = (token: string) => `Bearer ${token}`;
