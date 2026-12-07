import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CUENTAS, auth, crearAplicacion, iniciarSesion } from './e2e-utils.js';

/**
 * CP-18 · Calificaciones y reputación.
 * Cubre el resumen propio (fix de PR #6), el historial y las guardas de escritura.
 */
describe('Flujo de calificaciones (e2e)', () => {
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

  it('CP-18: el trabajador obtiene su resumen de reputación (200)', async () => {
    const respuesta = await request(app.getHttpServer())
      .get('/calificaciones/mi-resumen')
      .set('Authorization', auth(tokenTrabajador))
      .expect(200);

    expect(respuesta.body).toHaveProperty('promedio');
  });

  it('CP-19: el resumen es coherente con la base (promedio numérico)', async () => {
    const respuesta = await request(app.getHttpServer())
      .get('/calificaciones/mi-resumen')
      .set('Authorization', auth(tokenTrabajador))
      .expect(200);

    const promedio = Number(respuesta.body.promedio);
    expect(Number.isFinite(promedio)).toBe(true);
    expect(promedio).toBeGreaterThanOrEqual(0);
    expect(promedio).toBeLessThanOrEqual(5);
  });

  it('CP-20: el trabajador lista las calificaciones recibidas (200)', async () => {
    const respuesta = await request(app.getHttpServer())
      .get('/calificaciones/recibidas')
      .set('Authorization', auth(tokenTrabajador))
      .expect(200);

    expect(Array.isArray(respuesta.body)).toBe(true);
  });

  it('CP-21: calificar sin token devuelve 401', async () => {
    await request(app.getHttpServer())
      .post('/solicitudes/00000000-0000-4000-8000-000000000000/calificar')
      .send({ estrellas: 5 })
      .expect(401);
  });

  it('CP-22: calificar con estrellas fuera de rango devuelve 400', async () => {
    await request(app.getHttpServer())
      .post('/solicitudes/00000000-0000-4000-8000-000000000000/calificar')
      .set('Authorization', auth(tokenCliente))
      .send({ estrellas: 9 })
      .expect(400);
  });

  it('CP-23: calificar una solicitud inexistente no devuelve 2xx', async () => {
    const respuesta = await request(app.getHttpServer())
      .post('/solicitudes/00000000-0000-4000-8000-000000000000/calificar')
      .set('Authorization', auth(tokenCliente))
      .send({ estrellas: 5 });

    expect([400, 403, 404]).toContain(respuesta.status);
  });

  it('CP-24: el cliente no puede ver el resumen de trabajador (403)', async () => {
    await request(app.getHttpServer())
      .get('/calificaciones/mi-resumen')
      .set('Authorization', auth(tokenCliente))
      .expect(403);
  });
});
