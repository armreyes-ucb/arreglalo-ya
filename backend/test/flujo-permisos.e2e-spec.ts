import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CUENTAS, auth, crearAplicacion, iniciarSesion } from './e2e-utils.js';

/**
 * CP-06 · Permisos por rol.
 * Verifica que las rutas protegidas rechacen sin token y que el rol se respete.
 */
describe('Permisos por rol (e2e)', () => {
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

  it('CP-06: sin token, el resumen de reputación devuelve 401', async () => {
    await request(app.getHttpServer())
      .get('/calificaciones/mi-resumen')
      .expect(401);
  });

  it('CP-07: un cliente no puede pedir el resumen de trabajador (403)', async () => {
    await request(app.getHttpServer())
      .get('/calificaciones/mi-resumen')
      .set('Authorization', auth(tokenCliente))
      .expect(403);
  });

  it('CP-08: el trabajador obtiene su propio resumen (200)', async () => {
    const respuesta = await request(app.getHttpServer())
      .get('/calificaciones/mi-resumen')
      .set('Authorization', auth(tokenTrabajador))
      .expect(200);

    expect(respuesta.body).toBeTypeOf('object');
    expect(respuesta.body).toHaveProperty('promedio');
  });

  it('CP-09: un cliente no puede entrar al panel de administración (403)', async () => {
    await request(app.getHttpServer())
      .get('/admin/reportes')
      .set('Authorization', auth(tokenCliente))
      .expect(403);
  });

  it('CP-10: un cliente no puede listar la bandeja de verificación (403)', async () => {
    await request(app.getHttpServer())
      .get('/verificacion/bandeja')
      .set('Authorization', auth(tokenCliente))
      .expect(403);
  });

  it('CP-11: token con formato inválido devuelve 401', async () => {
    await request(app.getHttpServer())
      .get('/calificaciones/mi-resumen')
      .set('Authorization', 'Bearer token-falso')
      .expect(401);
  });
});
