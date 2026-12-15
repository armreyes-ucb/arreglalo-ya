import type { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { DataSource } from 'typeorm';
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from 'vitest';
import {
  CUENTAS,
  auth,
  crearAplicacion,
  iniciarSesion,
} from './e2e-utils.js';

const MARCADOR = 'E2E-RESUMEN-MENSUAL';
const FECHA_CITA = '2001-01-01T04:00:00.000Z';
const VENCE_EN = '2001-12-31T04:00:00.000Z';

interface FixtureSolicitud {
  creadaEn: string;
  cerradaEn?: string | null;
  estado: string;
  clienteId?: string;
  precio?: number;
  estadoQr?: string;
}

/**
 * Verificación con PostgreSQL real de los agregados y de los límites
 * temporales del resumen mensual. Inserta fixtures propios y los elimina al
 * finalizar; no toca datos de producción.
 */
describe('Resumen mensual del cliente (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let tokenCliente: string;
  let tokenTrabajador: string;
  let clienteId: string;
  let otroClienteId: string;
  let zonaId: number;
  const ids: string[] = [];

  async function insertar(fixture: FixtureSolicitud): Promise<void> {
    const id = randomUUID();
    ids.push(id);
    await dataSource.query(
      `INSERT INTO solicitud
        (id, cliente_id, zona_id, especialidad, tipo_problema, descripcion,
         fotos_urls, direccion_oculta, fecha_cita_preferida, urgente, estado,
         creada_en, vence_en, cerrada_en)
       VALUES ($1, $2, $3, 'PLOMERIA', $4, 'Fixture e2e', $5,
         'Calle Falsa 123',
         ($6::timestamptz AT TIME ZONE current_setting('TimeZone')),
         false, $7,
         ($8::timestamptz AT TIME ZONE current_setting('TimeZone')),
         ($9::timestamptz AT TIME ZONE current_setting('TimeZone')),
         ($10::timestamptz AT TIME ZONE current_setting('TimeZone')))`,
      [
        id,
        fixture.clienteId ?? clienteId,
        zonaId,
        MARCADOR,
        [],
        FECHA_CITA,
        fixture.estado,
        fixture.creadaEn,
        VENCE_EN,
        fixture.cerradaEn ?? null,
      ],
    );
    if (fixture.precio !== undefined) {
      const total = fixture.precio;
      const inicial = Math.round(total * 25) / 100;
      const comision = Math.round(total * 5) / 100;
      await dataSource.query(
        `INSERT INTO pago
          (id, solicitud_id, precio_total_acordado, pago_inicial_25,
           parte_trabajador_20, comision_5, saldo_75, estado_qr)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          randomUUID(),
          id,
          total,
          inicial,
          inicial - comision,
          comision,
          total - inicial,
          fixture.estadoQr ?? 'PAGADO',
        ],
      );
    }
  }

  async function consultar(
    anio: number,
    mes: number,
  ): Promise<{ status: number; body: Record<string, number> }> {
    const respuesta = await request(app.getHttpServer())
      .get('/solicitudes/resumen-mensual')
      .query({ anio, mes })
      .set('Authorization', auth(tokenCliente));
    return {
      status: respuesta.status,
      body: respuesta.body as Record<string, number>,
    };
  }

  beforeAll(async () => {
    app = await crearAplicacion();
    dataSource = app.get(DataSource);
    tokenCliente = await iniciarSesion(app, CUENTAS.cliente);
    tokenTrabajador = await iniciarSesion(app, CUENTAS.trabajador);

    const clientes = await dataSource.query<{ id: string }[]>(
      'SELECT id FROM usuario WHERE telefono = $1',
      [CUENTAS.cliente],
    );
    const otros = await dataSource.query<{ id: string }[]>(
      'SELECT id FROM usuario WHERE telefono = $1',
      [CUENTAS.trabajador],
    );
    const zonas = await dataSource.query<{ id: number }[]>(
      'SELECT id FROM zona ORDER BY id LIMIT 1',
    );
    clienteId = clientes[0].id;
    otroClienteId = otros[0].id;
    zonaId = zonas[0].id;

    // Enero 2001 (La Paz).
    await insertar({
      creadaEn: '2001-01-01T04:00:00.000Z',
      cerradaEn: '2001-01-10T04:00:00.000Z',
      estado: 'FINALIZADA',
      precio: 300,
    });
    await insertar({
      creadaEn: '2001-02-01T03:59:00.000Z',
      cerradaEn: '2001-02-01T03:59:00.000Z',
      estado: 'FINALIZADA',
      precio: 450.1,
    });
    await insertar({
      creadaEn: '2001-01-15T04:00:00.000Z',
      cerradaEn: '2001-02-01T04:00:00.000Z',
      estado: 'FINALIZADA',
      precio: 200,
    });
    await insertar({
      creadaEn: '2001-01-15T04:00:00.000Z',
      cerradaEn: '2001-01-20T04:00:00.000Z',
      estado: 'CANCELADA',
      precio: 250,
    });
    await insertar({
      creadaEn: '2001-01-15T04:00:00.000Z',
      cerradaEn: '2001-01-20T04:00:00.000Z',
      estado: 'ANULADA',
      precio: 150,
    });
    await insertar({
      creadaEn: '2001-01-15T04:00:00.000Z',
      estado: 'TERMINADA_TRABAJADOR',
      precio: 120,
    });
    await insertar({
      creadaEn: '2001-01-15T04:00:00.000Z',
      cerradaEn: '2001-01-25T04:00:00.000Z',
      estado: 'FINALIZADA',
      precio: 0.1,
      estadoQr: 'PENDIENTE',
    });
    await insertar({
      creadaEn: '2001-01-15T04:00:00.000Z',
      cerradaEn: '2001-01-26T04:00:00.000Z',
      estado: 'FINALIZADA',
      precio: 0.2,
    });
    await insertar({
      creadaEn: '2001-01-15T04:00:00.000Z',
      cerradaEn: '2001-01-25T04:00:00.000Z',
      estado: 'FINALIZADA',
      clienteId: otroClienteId,
      precio: 999,
    });
    // Febrero 2001: creada y finalizada en el mes.
    await insertar({
      creadaEn: '2001-02-01T04:00:00.000Z',
      cerradaEn: '2001-02-15T04:00:00.000Z',
      estado: 'FINALIZADA',
      precio: 100,
    });
    // Diciembre 2000: cierra a las 23:59 de Bolivia del 31/12.
    await insertar({
      creadaEn: '2000-12-20T04:00:00.000Z',
      cerradaEn: '2001-01-01T03:59:00.000Z',
      estado: 'FINALIZADA',
      precio: 50,
    });
  });

  afterAll(async () => {
    if (dataSource && ids.length > 0) {
      await dataSource.query(
        'DELETE FROM pago WHERE solicitud_id = ANY($1::uuid[])',
        [ids],
      );
      await dataSource.query(
        'DELETE FROM solicitud WHERE id = ANY($1::uuid[])',
        [ids],
      );
    }
    await app?.close();
  });

  it('agrega enero 2001 sin duplicar importes ni mezclar clientes', async () => {
    const { status, body } = await consultar(2001, 1);

    expect(status).toBe(200);
    expect(body).toEqual({
      anio: 2001,
      mes: 1,
      servicios_solicitados: 8,
      servicios_completados: 4,
      total_gastado: 750.3,
    });
  });

  it('imputa por fecha de finalización y respeta el límite del mes', async () => {
    const { body } = await consultar(2001, 2);

    expect(body).toEqual({
      anio: 2001,
      mes: 2,
      servicios_solicitados: 1,
      servicios_completados: 2,
      total_gastado: 300,
    });
  });

  it('respeta el cambio de año en el calendario de Bolivia', async () => {
    const { body } = await consultar(2000, 12);

    expect(body).toEqual({
      anio: 2000,
      mes: 12,
      servicios_solicitados: 1,
      servicios_completados: 1,
      total_gastado: 50,
    });
  });

  it('devuelve 200 con ceros cuando no hay información', async () => {
    const { status, body } = await consultar(2001, 3);

    expect(status).toBe(200);
    expect(body).toEqual({
      anio: 2001,
      mes: 3,
      servicios_solicitados: 0,
      servicios_completados: 0,
      total_gastado: 0,
    });
  });

  it('usa el mes actual de Bolivia si no se envían parámetros', async () => {
    const respuesta = await request(app.getHttpServer())
      .get('/solicitudes/resumen-mensual')
      .set('Authorization', auth(tokenCliente))
      .expect(200);
    const actual = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/La_Paz',
      year: 'numeric',
      month: '2-digit',
    }).formatToParts(new Date());
    const anio = Number(
      actual.find((parte) => parte.type === 'year')?.value,
    );
    const mes = Number(
      actual.find((parte) => parte.type === 'month')?.value,
    );

    expect(respuesta.body.anio).toBe(anio);
    expect(respuesta.body.mes).toBe(mes);
  });

  it('rechaza parámetros inválidos, incompletos, repetidos o futuros', async () => {
    const casos = [
      '?anio=2001&mes=13',
      '?anio=2001&mes=abc',
      '?anio=2001&mes=1.5',
      '?anio=2001',
      '?mes=1',
      '?anio=2001&anio=2002&mes=1',
      '?anio=2099&mes=1',
    ];

    for (const caso of casos) {
      await request(app.getHttpServer())
        .get(`/solicitudes/resumen-mensual${caso}`)
        .set('Authorization', auth(tokenCliente))
        .expect(400);
    }
  });

  it('exige autenticación y el rol de cliente', async () => {
    await request(app.getHttpServer())
      .get('/solicitudes/resumen-mensual?anio=2001&mes=1')
      .expect(401);
    await request(app.getHttpServer())
      .get('/solicitudes/resumen-mensual?anio=2001&mes=1')
      .set('Authorization', auth(tokenTrabajador))
      .expect(403);
  });
});
