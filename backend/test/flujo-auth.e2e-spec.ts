import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CUENTAS, PASSWORD, crearAplicacion } from './e2e-utils.js';

/**
 * CP-01 · Flujo de autenticación.
 * Cubre: servicio arriba, login válido, credenciales inválidas y validación del DTO.
 */
describe('Flujo de autenticación (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await crearAplicacion();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('CP-01: el servicio responde', async () => {
    await request(app.getHttpServer()).get('/').expect(200);
  });

  it('CP-02: login con credenciales válidas devuelve token', async () => {
    const respuesta = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ telefono: CUENTAS.cliente, password: PASSWORD });

    expect([200, 201]).toContain(respuesta.status);
    expect(typeof respuesta.body.access_token).toBe('string');
    expect(respuesta.body.token_type).toBe('Bearer');
  });

  it('CP-03: login con contraseña incorrecta devuelve 401', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ telefono: CUENTAS.cliente, password: 'ContraseñaIncorrecta123' })
      .expect(401);
  });

  it('CP-04: login sin teléfono devuelve 400 por validación', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ password: PASSWORD })
      .expect(400);
  });

  it('CP-05: login con campo no permitido devuelve 400', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ telefono: CUENTAS.cliente, password: PASSWORD, esAdmin: true })
      .expect(400);
  });
});
