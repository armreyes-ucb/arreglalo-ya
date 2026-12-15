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

  it('sin token, el resumen de rendimiento del trabajador devuelve 401', async () => {
    await request(app.getHttpServer())
      .get('/trabajadores/rendimiento')
      .expect(401);
  });

  it('un cliente no puede pedir el resumen de rendimiento del trabajador (403)', async () => {
    await request(app.getHttpServer())
      .get('/trabajadores/rendimiento')
      .set('Authorization', auth(tokenCliente))
      .expect(403);
  });

  it('el trabajador obtiene su resumen de rendimiento (200)', async () => {
    const respuesta = await request(app.getHttpServer())
      .get('/trabajadores/rendimiento')
      .set('Authorization', auth(tokenTrabajador))
      .expect(200);

    expect(respuesta.body).toBeTypeOf('object');
    expect(respuesta.body).toHaveProperty('total_servicios');
    expect(respuesta.body).toHaveProperty('completados');
    expect(respuesta.body).toHaveProperty('cancelados');
    expect(respuesta.body).toHaveProperty('pendientes');

    const { total_servicios, completados, cancelados, pendientes } =
      respuesta.body as {
        total_servicios: number;
        completados: { cantidad: number; porcentaje: number };
        cancelados: { cantidad: number; porcentaje: number };
        pendientes: { cantidad: number; porcentaje: number };
      };
    expect(
      completados.cantidad + cancelados.cantidad + pendientes.cantidad,
    ).toBe(total_servicios);
    if (total_servicios > 0) {
      expect(
        completados.porcentaje +
          cancelados.porcentaje +
          pendientes.porcentaje,
      ).toBeCloseTo(100, 5);
    } else {
      expect(completados.porcentaje).toBe(0);
      expect(cancelados.porcentaje).toBe(0);
      expect(pendientes.porcentaje).toBe(0);
    }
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
