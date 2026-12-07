import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CUENTAS, auth, crearAplicacion, iniciarSesion } from './e2e-utils.js';

/**
 * CP-12 · Solicitudes.
 * Cubre listados por rol, validación del DTO de creación y recurso inexistente.
 */
describe('Flujo de solicitudes (e2e)', () => {
  let app: INestApplication;
  let tokenCliente: string;
  let tokenTrabajador: string;

  beforeAll(async () => {
    app = await crearAplicacion();
    tokenCliente = await iniciarSesion(app, CUENTAS.cliente);
    tokenTrabajador = await iniciarSesion(app, CUENTAS.trabajador);
  });

  afterAll(async () => {
    await app?.close();
  });

  it('CP-12: el cliente lista sus solicitudes (200)', async () => {
    const respuesta = await request(app.getHttpServer())
      .get('/solicitudes/mias')
      .set('Authorization', auth(tokenCliente))
      .expect(200);

    expect(Array.isArray(respuesta.body)).toBe(true);
  });

  it('CP-13: el trabajador ve el listado de trabajos disponibles (200)', async () => {
    const respuesta = await request(app.getHttpServer())
      .get('/solicitudes/disponibles')
      .set('Authorization', auth(tokenTrabajador))
      .expect(200);

    expect(Array.isArray(respuesta.body)).toBe(true);
  });

  it('CP-14: el trabajador consulta sus ofertas enviadas (200)', async () => {
    const respuesta = await request(app.getHttpServer())
      .get('/solicitudes/mis-ofertas')
      .set('Authorization', auth(tokenTrabajador))
      .expect(200);

    expect(Array.isArray(respuesta.body)).toBe(true);
  });

  it('CP-15: crear una solicitud sin datos devuelve 400', async () => {
    await request(app.getHttpServer())
      .post('/solicitudes')
      .set('Authorization', auth(tokenCliente))
      .send({})
      .expect(400);
  });

  it('CP-16: consultar una solicitud inexistente devuelve 404', async () => {
    await request(app.getHttpServer())
      .get('/solicitudes/00000000-0000-4000-8000-000000000000')
      .set('Authorization', auth(tokenCliente))
      .expect(404);
  });

  it('CP-17: sin token, el listado de solicitudes devuelve 401', async () => {
    await request(app.getHttpServer()).get('/solicitudes/mias').expect(401);
  });
});
