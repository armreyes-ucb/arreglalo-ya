import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { DataSource, Repository } from 'typeorm';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { EspecialidadTipo } from '../common/enums/especialidad-tipo.enum.js';
import { EstadoOferta } from '../common/enums/estado-oferta.enum.js';
import { EstadoQr } from '../common/enums/estado-qr.enum.js';
import { EstadoReclamo } from '../common/enums/estado-reclamo.enum.js';
import { EstadoSolicitud } from '../common/enums/estado-solicitud.enum.js';
import { EstadoTrabajador } from '../common/enums/estado-trabajador.enum.js';
import { EstadoUsuario } from '../common/enums/estado-usuario.enum.js';
import { Rol } from '../common/enums/rol.enum.js';
import { TipoPrecio } from '../common/enums/tipo-precio.enum.js';
import { BusinessRulesService } from '../common/services/business-rules.service.js';
import { SancionesService } from '../common/services/sanciones.service.js';
import { CONFIGURACION_POR_DEFECTO } from '../configuracion/configuracion.constants.js';
import { CONFIGURACION_CONFLICTIVOS_POR_DEFECTO } from '../configuracion/interfaces/configuracion-conflictivos.interface.js';
import type { ConfiguracionConflictivosService } from '../configuracion/configuracion-conflictivos.service.js';
import type { ConfiguracionService } from '../configuracion/configuracion.service.js';
import { EstadoClienteConflictivo } from '../common/enums/estado-cliente-conflictivo.enum.js';
import type { ConflictivosService } from '../reputacion/conflictivos.service.js';
import type { ClienteConflictivo } from '../entities/cliente-conflictivo.entity.js';
import { Oferta } from '../entities/oferta.entity.js';
import { Pago } from '../entities/pago.entity.js';
import { PerfilTrabajador } from '../entities/perfil-trabajador.entity.js';
import { Precio } from '../entities/precio.entity.js';
import { Solicitud } from '../entities/solicitud.entity.js';
import type { TrabajadorZona } from '../entities/trabajador-zona.entity.js';
import { Usuario } from '../entities/usuario.entity.js';
import { Zona } from '../entities/zona.entity.js';
import type { PagosService } from '../pagos/pagos.service.js';
import type { CancelarSolicitudDto } from './dto/cancelar-solicitud.dto.js';
import type { CrearOfertaDto } from './dto/crear-oferta.dto.js';
import type { CrearSolicitudDto } from './dto/crear-solicitud.dto.js';
import type { ElegirOfertaDto } from './dto/elegir-oferta.dto.js';
import type { ListarDisponiblesQueryDto } from './dto/listar-disponibles-query.dto.js';
import type { ResponderPrecioDto } from './dto/responder-precio.dto.js';
import { SolicitudesService } from './solicitudes.service.js';

const USUARIO_ID = '11111111-1111-4111-8111-111111111111';
const PERFIL_ID = '22222222-2222-4222-8222-222222222222';
const CLIENTE_ID = '33333333-3333-4333-8333-333333333333';
const SOLICITUD_ID = '44444444-4444-4444-8444-444444444444';
const OFERTA_ID = '66666666-6666-4666-8666-666666666666';
const PRECIO_ID = '88888888-8888-4888-8888-888888888888';
const DIRECCION = 'Calle Secreta 123';

function crearPerfil(): PerfilTrabajador {
  return {
    id: PERFIL_ID,
    usuarioId: USUARIO_ID,
    especialidades: [EspecialidadTipo.PLOMERIA],
    horarios: null,
    preciosEstimados: {},
    nivelVerificacion: 3,
    promedio: 4.5,
    trabajosCompletados: 10,
    aceptoContratoDigital: true,
    estado: EstadoTrabajador.ACTIVO,
    fechaPausa: null,
    venceAntecedentes: '2027-01-01',
    usuario: {
      id: USUARIO_ID,
      nombreCompleto: 'Trabajador Prueba',
      telefono: '+59170000001',
      passwordHash: 'hash',
      roles: [],
      estado: EstadoUsuario.ACTIVO,
      intentosFallidos: 0,
      bloqueadoHasta: null,
      aceptoTerminos: true,
      fechaRegistro: new Date('2026-01-01T00:00:00.000Z'),
      cuentaBancaria: {
        id: '55555555-5555-4555-8555-555555555555',
        usuarioId: USUARIO_ID,
        banco: 'BNB',
        numeroCuentaCifrado: 'cifrado',
        titular: 'Trabajador Prueba',
      },
    },
  } as unknown as PerfilTrabajador;
}

function crearSolicitud(
  overrides: Partial<Solicitud> = {},
): Solicitud {
  const solicitud = {
    id: SOLICITUD_ID,
    clienteId: CLIENTE_ID,
    trabajadorConfirmadoId: null,
    zonaId: 3,
    especialidad: EspecialidadTipo.PLOMERIA,
    tipoProblema: 'Fuga de agua',
    descripcion: 'Fuga debajo del lavamanos de la cocina',
    fotosUrls: ['https://fotos/1.jpg'],
    direccionOculta: DIRECCION,
    fechaCitaPreferida: new Date('2026-11-10T10:00:00.000Z'),
    urgente: false,
    estado: EstadoSolicitud.PUBLICADA,
    creadaEn: new Date('2026-11-09T10:00:00.000Z'),
    venceEn: new Date(Date.now() + 30 * 24 * 3_600_000),
    entroAlTope: null,
    cerradaEn: null,
  } satisfies Solicitud;
  return Object.assign(solicitud, overrides);
}

function crearZona(overrides: Partial<Zona> = {}): Zona {
  return {
    id: 3,
    nombre: 'Centro',
    otb: 'OTB Centro',
    municipio: 'Cercado',
    zonasVecinas: ['Norte'],
    activa: true,
    ...overrides,
  };
}

function crearPago(overrides: Partial<Pago> = {}): Pago {
  return {
    id: '77777777-7777-4777-8777-777777777777',
    solicitudId: SOLICITUD_ID,
    precioTotalAcordado: 400,
    pagoInicial25: 100,
    parteTrabajador20: 80,
    comision5: 20,
    saldo75: 300,
    codigoQrData: 'data:image/png;base64,abc',
    qrVenceEn: new Date('2026-11-09T11:00:00.000Z'),
    estadoQr: EstadoQr.PAGADO,
    yaPagueCliente: false,
    fechaYaPague: null,
    saldo75ConfirmadoTrabajador: false,
    fechaConfirmacionTrabajador: null,
    transferidoAlTrabajador: false,
    comprobanteTransferencia: null,
    ...overrides,
  };
}

function crearOferta(
  overrides: Partial<Oferta> = {},
): Oferta {
  return {
    id: OFERTA_ID,
    solicitudId: SOLICITUD_ID,
    trabajadorId: PERFIL_ID,
    precioEstimado: 400,
    costoTransporte: 10,
    fechaPropuesta: new Date('2026-11-10T10:00:00.000Z'),
    mensaje: null,
    estado: EstadoOferta.ENVIADA,
    fueraDeZona: false,
    distanciaZona: 0,
    justificacionFueraZona: null,
    creadaEn: new Date('2026-11-09T10:00:00.000Z'),
    ...overrides,
  };
}

function crearPrecio(overrides: Partial<Precio> = {}): Precio {
  return {
    id: PRECIO_ID,
    solicitudId: SOLICITUD_ID,
    tipo: TipoPrecio.FINAL,
    monto: 400,
    motivo: null,
    fotoEvidenciaUrl: null,
    aprobadoCliente: null,
    fecha: new Date('2026-11-09T12:00:00.000Z'),
    ...overrides,
  };
}

describe('SolicitudesService', () => {
  let solicitudRepository: {
    find: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
  };
  let ofertaRepository: {
    find: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    count: ReturnType<typeof vi.fn>;
  };
  let historialRepository: { find: ReturnType<typeof vi.fn> };
  let pagoRepository: { findOne: ReturnType<typeof vi.fn> };
  let precioRepository: { find: ReturnType<typeof vi.fn> };
  let reclamoRepository: { findOne: ReturnType<typeof vi.fn> };
  let conflictivoRepository: { find: ReturnType<typeof vi.fn> };
  let perfilRepository: { findOne: ReturnType<typeof vi.fn> };
  let trabajadorZonaRepository: { find: ReturnType<typeof vi.fn> };
  let zonaRepository: {
    find: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
  };
  let pagosService: {
    crearPagoInicial: ReturnType<typeof vi.fn>;
    registrarDevolucion: ReturnType<typeof vi.fn>;
    registrarTransferencia: ReturnType<typeof vi.fn>;
  };
  let reglas: BusinessRulesService;
  let manager: {
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    count: ReturnType<typeof vi.fn>;
  };
  let dataSource: { transaction: ReturnType<typeof vi.fn> };
  let service: SolicitudesService;

  beforeEach(() => {
    solicitudRepository = {
      find: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn(),
    };
    ofertaRepository = {
      find: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn(),
      count: vi.fn(),
    };
    historialRepository = { find: vi.fn() };
    pagoRepository = { findOne: vi.fn() };
    precioRepository = { find: vi.fn() };
    reclamoRepository = { findOne: vi.fn() };
    conflictivoRepository = { find: vi.fn(), findOne: vi.fn() };
    perfilRepository = { findOne: vi.fn() };
    trabajadorZonaRepository = { find: vi.fn() };
    zonaRepository = { find: vi.fn(), findOne: vi.fn() };
    pagosService = {
      crearPagoInicial: vi.fn(),
      registrarDevolucion: vi.fn(),
      registrarTransferencia: vi.fn(),
    };
    reglas = new BusinessRulesService();
    manager = {
      findOne: vi.fn(),
      create: vi.fn((_entidad, datos) => ({ ...datos })),
      save: vi.fn(async (_entidad, datos) => datos),
      update: vi.fn(),
      count: vi.fn(),
    };
    dataSource = {
      transaction: vi.fn(async (callback) => callback(manager)),
    };
    service = new SolicitudesService(
      solicitudRepository as unknown as Repository<Solicitud>,
      ofertaRepository as unknown as Repository<Oferta>,
      historialRepository as unknown as Repository<
        import('../entities/historial-estado.entity.js').HistorialEstado
      >,
      pagoRepository as unknown as Repository<Pago>,
      precioRepository as unknown as Repository<Precio>,
      reclamoRepository as unknown as Repository<
        import('../entities/reclamo.entity.js').Reclamo
      >,
      conflictivoRepository as unknown as Repository<ClienteConflictivo>,
      perfilRepository as unknown as Repository<PerfilTrabajador>,
      trabajadorZonaRepository as unknown as Repository<TrabajadorZona>,
      zonaRepository as unknown as Repository<Zona>,
      pagosService as unknown as PagosService,
      reglas,
      new SancionesService(reglas),
      dataSource as unknown as DataSource,
      {
        get: () => ({ ...CONFIGURACION_POR_DEFECTO }),
      } as unknown as ConfiguracionService,
      {
        get: () => ({
          ...CONFIGURACION_CONFLICTIVOS_POR_DEFECTO,
          actualizado_en: new Date('2026-01-01T00:00:00.000Z'),
          actualizado_por: null,
        }),
      } as unknown as ConfiguracionConflictivosService,
      {
        refrescarCliente: vi.fn(async () => undefined),
      } as unknown as ConflictivosService,
    );
  });

  it('CP14: no expone la dirección oculta en solicitudes disponibles', async () => {
    perfilRepository.findOne.mockResolvedValue(crearPerfil());
    trabajadorZonaRepository.find.mockResolvedValue([
      { trabajadorId: PERFIL_ID, zonaId: 3 } as TrabajadorZona,
    ]);
    solicitudRepository.find.mockResolvedValue([crearSolicitud()]);
    zonaRepository.find.mockResolvedValue([crearZona()]);
    conflictivoRepository.find.mockResolvedValue([
      {
        clienteId: CLIENTE_ID,
        reportesAcumulados: 3,
        reportesComprobados: 3,
        estado: EstadoClienteConflictivo.POTENCIAL,
      } as ClienteConflictivo,
    ]);

    const resultado = await service.listarDisponibles(
      USUARIO_ID,
      {} as ListarDisponiblesQueryDto,
    );

    expect(resultado).toHaveLength(1);
    expect(resultado[0]).not.toHaveProperty('direccion_oculta');
    expect(JSON.stringify(resultado)).not.toContain(DIRECCION);
    expect(resultado[0].advertir_cliente_conflictivo).toBe(true);
  });

  it('CP02: lista primero las solicitudes urgentes', async () => {
    const urgente = crearSolicitud({
      id: '55555555-5555-4555-8555-555555555555',
      urgente: true,
      creadaEn: new Date('2026-11-09T09:00:00.000Z'),
    });
    const normal = crearSolicitud({
      creadaEn: new Date('2026-11-09T11:00:00.000Z'),
    });
    perfilRepository.findOne.mockResolvedValue(crearPerfil());
    trabajadorZonaRepository.find.mockResolvedValue([
      { trabajadorId: PERFIL_ID, zonaId: 3 } as TrabajadorZona,
    ]);
    solicitudRepository.find.mockResolvedValue([urgente, normal]);
    zonaRepository.find.mockResolvedValue([crearZona()]);
    conflictivoRepository.find.mockResolvedValue([]);

    const resultado = await service.listarDisponibles(
      USUARIO_ID,
      {} as ListarDisponiblesQueryDto,
    );

    expect(solicitudRepository.find).toHaveBeenCalledWith(
      expect.objectContaining({
        order: { urgente: 'DESC', creadaEn: 'DESC' },
      }),
    );
    expect(resultado).toHaveLength(2);
    expect(resultado[0].urgente).toBe(true);
    expect(resultado[1].urgente).toBe(false);
  });

  it('CP20: bloquea ofertar en una solicitud propia', async () => {
    perfilRepository.findOne.mockResolvedValue(crearPerfil());
    solicitudRepository.findOne.mockResolvedValue(
      crearSolicitud({ clienteId: USUARIO_ID }),
    );

    await expect(
      service.crearOferta(
        USUARIO_ID,
        SOLICITUD_ID,
        {
          precio_estimado: 100,
          costo_transporte: 10,
          fecha_propuesta: '2026-11-10T10:00:00.000Z',
        } as CrearOfertaDto,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('lista las solicitudes propias con su zona', async () => {
    solicitudRepository.find.mockResolvedValue([crearSolicitud()]);
    zonaRepository.find.mockResolvedValue([crearZona()]);

    const resultado = await service.listarMias(CLIENTE_ID);

    expect(resultado).toHaveLength(1);
    expect(solicitudRepository.find).toHaveBeenCalledWith({
      where: { clienteId: CLIENTE_ID },
      order: { creadaEn: 'DESC' },
    });
    expect(resultado[0].direccion_oculta).toBe(DIRECCION);
    expect(resultado[0].zona?.nombre).toBe('Centro');
  });

  it('devuelve el detalle con historial y número de ofertas', async () => {
    solicitudRepository.findOne.mockResolvedValue(crearSolicitud());
    zonaRepository.findOne.mockResolvedValue(crearZona());
    historialRepository.find.mockResolvedValue([
      {
        estado: EstadoSolicitud.PUBLICADA,
        fechaHora: new Date('2026-11-09T10:00:00.000Z'),
        usuarioId: CLIENTE_ID,
        usuario: { nombreCompleto: 'Cliente Prueba' },
      },
    ]);
    ofertaRepository.count.mockResolvedValue(2);

    const resultado = await service.obtenerDetalle(
      CLIENTE_ID,
      SOLICITUD_ID,
    );

    expect(resultado.total_ofertas).toBe(2);
    expect(resultado.historial).toHaveLength(1);
    expect(resultado.historial[0]).toMatchObject({
      estado: EstadoSolicitud.PUBLICADA,
      usuario_nombre: 'Cliente Prueba',
    });
  });

  it('RF32/CP27/CP34: advierte del cliente conflictivo sin exponer el motivo ni datos privados', async () => {
    solicitudRepository.findOne.mockResolvedValue(
      crearSolicitud({
        trabajadorConfirmadoId: PERFIL_ID,
        estado: EstadoSolicitud.CONFIRMADA,
      }),
    );
    perfilRepository.findOne.mockResolvedValue(crearPerfil());
    zonaRepository.findOne.mockResolvedValue(crearZona());
    historialRepository.find.mockResolvedValue([]);
    ofertaRepository.count.mockResolvedValue(0);
    conflictivoRepository.findOne.mockResolvedValue({
      clienteId: CLIENTE_ID,
      reportesAcumulados: 3,
      reportesComprobados: 3,
      estado: EstadoClienteConflictivo.POTENCIAL,
      motivo: 'Incumplió un pago',
    });

    const resultado = await service.obtenerDetalle(
      USUARIO_ID,
      SOLICITUD_ID,
      Rol.TRABAJADOR,
    );

    expect(resultado.advertir_cliente_conflictivo).toBe(true);
    expect(resultado).not.toHaveProperty('motivo');
    expect(JSON.stringify(resultado)).not.toContain(
      'Incumplió un pago',
    );
  });

  it('RF32: no advierte si el cliente tiene menos de 3 reportes', async () => {
    solicitudRepository.findOne.mockResolvedValue(crearSolicitud());
    zonaRepository.findOne.mockResolvedValue(crearZona());
    historialRepository.find.mockResolvedValue([]);
    ofertaRepository.count.mockResolvedValue(0);
    conflictivoRepository.findOne.mockResolvedValue({
      clienteId: CLIENTE_ID,
      reportesAcumulados: 2,
      reportesComprobados: 2,
      estado: EstadoClienteConflictivo.POTENCIAL,
    });

    const resultado = await service.obtenerDetalle(
      CLIENTE_ID,
      SOLICITUD_ID,
    );

    expect(resultado.advertir_cliente_conflictivo).toBe(false);
  });

  it('no expone el detalle de una solicitud ajena', async () => {
    solicitudRepository.findOne.mockResolvedValue(crearSolicitud());

    await expect(
      service.obtenerDetalle(USUARIO_ID, SOLICITUD_ID),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('lista las ofertas propias con el resumen de la solicitud', async () => {
    perfilRepository.findOne.mockResolvedValue(crearPerfil());
    ofertaRepository.find.mockResolvedValue([
      {
        id: '66666666-6666-4666-8666-666666666666',
        solicitudId: SOLICITUD_ID,
        trabajadorId: PERFIL_ID,
        precioEstimado: 120,
        costoTransporte: 10,
        fechaPropuesta: new Date('2026-11-10T10:00:00.000Z'),
        mensaje: 'Puedo ir mañana',
        estado: 'ENVIADA',
        creadaEn: new Date('2026-11-09T11:00:00.000Z'),
      } as Oferta,
    ]);
    solicitudRepository.find.mockResolvedValue([crearSolicitud()]);
    zonaRepository.find.mockResolvedValue([crearZona()]);
    conflictivoRepository.find.mockResolvedValue([]);

    const resultado = await service.listarMisOfertas(USUARIO_ID);

    expect(resultado).toHaveLength(1);
    expect(resultado[0].solicitud.tipo_problema).toBe('Fuga de agua');
    expect(resultado[0].precio_estimado).toBe(120);
    expect(resultado[0].advertir_cliente_conflictivo).toBe(false);
  });

  it('CP01/CP36: elige oferta, genera el 25% y queda PENDIENTE_PAGO', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.CON_OFERTAS,
    });
    const oferta = crearOferta();
    const pago = crearPago({
      estadoQr: EstadoQr.PENDIENTE,
      qrVenceEn: new Date(Date.now() + 30 * 60_000),
    });
    manager.findOne.mockImplementation((entidad) =>
      Promise.resolve(
        entidad === Solicitud
          ? solicitud
          : entidad === Oferta
            ? oferta
            : null,
      ),
    );
    pagosService.crearPagoInicial.mockResolvedValue(pago);

    const resultado = await service.elegirOferta(
      CLIENTE_ID,
      SOLICITUD_ID,
      { oferta_id: OFERTA_ID } as ElegirOfertaDto,
    );

    expect(pagosService.crearPagoInicial).toHaveBeenCalledWith(
      manager,
      solicitud,
      oferta,
    );
    expect(solicitud.estado).toBe(EstadoSolicitud.PENDIENTE_PAGO);
    expect(oferta.estado).toBe(EstadoOferta.ELEGIDA);
    expect(manager.save).toHaveBeenCalledWith(
      Precio,
      expect.objectContaining({
        tipo: TipoPrecio.PREVIO,
        monto: 400,
      }),
    );
    expect(resultado.pago_inicial_25).toBe(100);
  });

  it('no permite cambiar de oferta mientras hay un QR pendiente', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.PENDIENTE_PAGO,
    });
    manager.findOne.mockImplementation((entidad) =>
      Promise.resolve(
        entidad === Solicitud
          ? solicitud
          : entidad === Oferta
            ? crearOferta({ estado: EstadoOferta.ENVIADA })
            : null,
      ),
    );

    await expect(
      service.elegirOferta(CLIENTE_ID, SOLICITUD_ID, {
        oferta_id: OFERTA_ID,
      } as ElegirOfertaDto),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('CP29: rechazar el precio final anula y programa la devolución del 25%', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.CONFIRMADA,
    });
    const precio = {
      id: PRECIO_ID,
      solicitudId: SOLICITUD_ID,
      tipo: TipoPrecio.FINAL,
      monto: 400,
      motivo: null,
      fotoEvidenciaUrl: null,
      aprobadoCliente: null,
      fecha: new Date(),
    } as Precio;
    const pago = crearPago();
    const devolucion = {
      id: '99999999-9999-4999-8999-999999999999',
      pagoId: pago.id,
      motivo: 'Rechazo del precio final',
      monto: 100,
      fechaLimite: '2026-01-14',
      estado: 'PENDIENTE',
    };
    manager.findOne.mockImplementation((entidad) =>
      Promise.resolve(
        entidad === Solicitud
          ? solicitud
          : entidad === Precio
            ? precio
            : entidad === Pago
              ? pago
              : null,
      ),
    );
    pagosService.registrarDevolucion.mockResolvedValue(devolucion);

    const resultado = await service.responderPrecioFinal(
      CLIENTE_ID,
      SOLICITUD_ID,
      { aprobado: false } as ResponderPrecioDto,
    );

    expect(solicitud.estado).toBe(EstadoSolicitud.ANULADA);
    expect(precio.aprobadoCliente).toBe(false);
    expect(pagosService.registrarDevolucion).toHaveBeenCalledWith(
      manager,
      pago,
      'Rechazo del precio final',
    );
    expect(resultado.devolucion?.monto).toBe(100);
    expect(manager.update).toHaveBeenCalledWith(
      Oferta,
      expect.objectContaining({ solicitudId: SOLICITUD_ID }),
      { estado: EstadoOferta.CERRADA },
    );
  });

  it('permite un precio final igual al 25% y deja saldo cero', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.CONFIRMADA,
    });
    const precio = {
      id: PRECIO_ID,
      solicitudId: SOLICITUD_ID,
      tipo: TipoPrecio.FINAL,
      monto: 100,
      motivo: null,
      fotoEvidenciaUrl: null,
      aprobadoCliente: null,
      fecha: new Date(),
    } as Precio;
    const pago = crearPago();
    manager.findOne.mockImplementation((entidad) =>
      Promise.resolve(
        entidad === Solicitud
          ? solicitud
          : entidad === Precio
            ? precio
            : entidad === Pago
              ? pago
              : null,
      ),
    );

    const resultado = await service.responderPrecioFinal(
      CLIENTE_ID,
      SOLICITUD_ID,
      { aprobado: true } as ResponderPrecioDto,
    );

    expect(solicitud.estado).toBe(EstadoSolicitud.EN_PROGRESO);
    expect(pago.precioTotalAcordado).toBe(100);
    expect(pago.saldo75).toBe(0);
    expect(resultado.pago?.saldo_75).toBe(0);
  });

  it('B-01: recalcula comisión y parte del técnico si el precio final cambia', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.CONFIRMADA,
    });
    const precio = {
      id: PRECIO_ID,
      solicitudId: SOLICITUD_ID,
      tipo: TipoPrecio.FINAL,
      monto: 500,
      motivo: null,
      fotoEvidenciaUrl: null,
      aprobadoCliente: null,
      fecha: new Date(),
    } as Precio;
    const pago = crearPago();
    manager.findOne.mockImplementation((entidad) =>
      Promise.resolve(
        entidad === Solicitud
          ? solicitud
          : entidad === Precio
            ? precio
            : entidad === Pago
              ? pago
              : null,
      ),
    );

    await service.responderPrecioFinal(
      CLIENTE_ID,
      SOLICITUD_ID,
      { aprobado: true } as ResponderPrecioDto,
    );

    expect(pago.precioTotalAcordado).toBe(500);
    expect(pago.saldo75).toBe(400);
    expect(pago.comision5).toBe(25);
    expect(pago.parteTrabajador20).toBe(75);
  });

  it('CP09: rechazar un incremento anula y devuelve el 25%', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.EN_PROGRESO,
    });
    const precio = {
      id: PRECIO_ID,
      solicitudId: SOLICITUD_ID,
      tipo: TipoPrecio.INCREMENTO,
      monto: 80,
      motivo: 'Fuga adicional',
      fotoEvidenciaUrl: '/uploads/imagenes/fuga.jpg',
      aprobadoCliente: null,
      fecha: new Date(),
    } as Precio;
    const pago = crearPago();
    const devolucion = {
      id: '99999999-9999-4999-8999-999999999999',
      pagoId: pago.id,
      motivo: 'Rechazo de incremento',
      monto: 100,
      fechaLimite: '2026-01-14',
      estado: 'PENDIENTE',
    };
    manager.findOne.mockImplementation((entidad) =>
      Promise.resolve(
        entidad === Solicitud
          ? solicitud
          : entidad === Precio
            ? precio
            : entidad === Pago
              ? pago
              : null,
      ),
    );
    pagosService.registrarDevolucion.mockResolvedValue(devolucion);

    const resultado = await service.responderIncremento(
      CLIENTE_ID,
      SOLICITUD_ID,
      PRECIO_ID,
      { aprobado: false } as ResponderPrecioDto,
    );

    expect(solicitud.estado).toBe(EstadoSolicitud.ANULADA);
    expect(precio.aprobadoCliente).toBe(false);
    expect(resultado.devolucion?.monto).toBe(100);
  });

  it('CP33: el trabajador confirmado ve dirección y WhatsApp solo mientras el trabajo está abierto', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.CONFIRMADA,
      trabajadorConfirmadoId: PERFIL_ID,
      cliente: {
        id: CLIENTE_ID,
        nombreCompleto: 'Cliente Prueba',
        telefono: '+59170000002',
      },
    } as unknown as Partial<Solicitud>);
    perfilRepository.findOne.mockResolvedValue(crearPerfil());
    solicitudRepository.findOne.mockResolvedValue(solicitud);
    zonaRepository.findOne.mockResolvedValue(crearZona());
    historialRepository.find.mockResolvedValue([]);
    ofertaRepository.count.mockResolvedValue(1);

    const abierta = await service.obtenerDetalle(
      USUARIO_ID,
      SOLICITUD_ID,
      Rol.TRABAJADOR,
    );

    expect(abierta.direccion_oculta).toBe(DIRECCION);
    expect(abierta.whatsapp_url).toContain('59170000002');

    solicitud.estado = EstadoSolicitud.FINALIZADA;
    const cerrada = await service.obtenerDetalle(
      USUARIO_ID,
      SOLICITUD_ID,
      Rol.TRABAJADOR,
    );

    expect(cerrada.direccion_oculta).toBeNull();
    expect(cerrada.whatsapp_url).toBeNull();
  });

  it('no expone el detalle al trabajador que no fue confirmado', async () => {
    solicitudRepository.findOne.mockResolvedValue(
      crearSolicitud({
        estado: EstadoSolicitud.CONFIRMADA,
        trabajadorConfirmadoId: null,
      }),
    );
    perfilRepository.findOne.mockResolvedValue(crearPerfil());

    await expect(
      service.obtenerDetalle(
        USUARIO_ID,
        SOLICITUD_ID,
        Rol.TRABAJADOR,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('el trabajador asignado termina el trabajo y queda TERMINADA_TRABAJADOR', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.EN_PROGRESO,
      trabajadorConfirmadoId: PERFIL_ID,
    });
    perfilRepository.findOne.mockResolvedValue(crearPerfil());
    manager.findOne.mockImplementation((entidad) =>
      Promise.resolve(
        entidad === Solicitud
          ? solicitud
          : entidad === Zona
            ? crearZona()
            : null,
      ),
    );

    const resultado = await service.terminarTrabajo(
      USUARIO_ID,
      SOLICITUD_ID,
    );

    expect(resultado.estado).toBe(
      EstadoSolicitud.TERMINADA_TRABAJADOR,
    );
    expect(manager.save).toHaveBeenCalledWith(
      Solicitud,
      expect.objectContaining({
        estado: EstadoSolicitud.TERMINADA_TRABAJADOR,
      }),
    );
    expect(manager.save).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        estado: EstadoSolicitud.TERMINADA_TRABAJADOR,
      }),
    );
  });

  it('terminar es idempotente si ya estaba terminada', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.TERMINADA_TRABAJADOR,
      trabajadorConfirmadoId: PERFIL_ID,
    });
    perfilRepository.findOne.mockResolvedValue(crearPerfil());
    manager.findOne.mockImplementation((entidad) =>
      Promise.resolve(
        entidad === Solicitud
          ? solicitud
          : entidad === Zona
            ? crearZona()
            : null,
      ),
    );

    const resultado = await service.terminarTrabajo(
      USUARIO_ID,
      SOLICITUD_ID,
    );

    expect(resultado.estado).toBe(
      EstadoSolicitud.TERMINADA_TRABAJADOR,
    );
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('no permite terminar una solicitud que no está en progreso', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.CONFIRMADA,
      trabajadorConfirmadoId: PERFIL_ID,
    });
    perfilRepository.findOne.mockResolvedValue(crearPerfil());
    manager.findOne.mockImplementation((entidad) =>
      Promise.resolve(
        entidad === Solicitud
          ? solicitud
          : entidad === Zona
            ? crearZona()
            : null,
      ),
    );

    await expect(
      service.terminarTrabajo(USUARIO_ID, SOLICITUD_ID),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('no permite terminar una solicitud asignada a otro trabajador', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.EN_PROGRESO,
      trabajadorConfirmadoId: 'otro-perfil',
    });
    perfilRepository.findOne.mockResolvedValue(crearPerfil());
    manager.findOne.mockResolvedValue(solicitud);

    await expect(
      service.terminarTrabajo(USUARIO_ID, SOLICITUD_ID),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('CP04: el cliente cancela con 3 horas, hay devolución y no hay suspensión', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.CONFIRMADA,
      trabajadorConfirmadoId: PERFIL_ID,
      fechaCitaPreferida: new Date(Date.now() + 3 * 3_600_000),
    });
    const pago = crearPago();
    const devolucion = {
      id: '99999999-9999-4999-8999-999999999999',
      pagoId: pago.id,
      motivo: 'Cancelación: Cambio de planes',
      monto: 100,
      fechaLimite: '2026-01-14',
      estado: 'PENDIENTE',
    };
    manager.findOne.mockImplementation((entidad) =>
      Promise.resolve(
        entidad === Solicitud
          ? solicitud
          : entidad === Pago
            ? pago
            : entidad === Zona
              ? crearZona()
              : null,
      ),
    );
    pagosService.registrarDevolucion.mockResolvedValue(devolucion);

    const resultado = await service.cancelar(
      CLIENTE_ID,
      Rol.CLIENTE,
      SOLICITUD_ID,
      { motivo: 'Cambio de planes' } as CancelarSolicitudDto,
    );

    expect(solicitud.estado).toBe(EstadoSolicitud.CANCELADA);
    expect(resultado.devolucion?.monto).toBe(100);
    expect(resultado.suspension).toBeNull();
    expect(resultado.transferencia).toBeNull();
    expect(
      pagosService.registrarDevolucion,
    ).toHaveBeenCalledWith(
      manager,
      pago,
      'Cancelación: Cambio de planes',
    );
  });

  it('CP05: el trabajador cancela con 1 hora, hay devolución y suspensión de 1 día', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.EN_PROGRESO,
      trabajadorConfirmadoId: PERFIL_ID,
      fechaCitaPreferida: new Date(Date.now() + 3_600_000),
    });
    const perfil = crearPerfil();
    const pago = crearPago();
    manager.findOne.mockImplementation((entidad) =>
      Promise.resolve(
        entidad === Solicitud
          ? solicitud
          : entidad === PerfilTrabajador
            ? perfil
            : entidad === Pago
              ? pago
              : entidad === Zona
                ? crearZona()
                : null,
      ),
    );
    manager.count.mockResolvedValue(0);
    pagosService.registrarDevolucion.mockResolvedValue({
      id: '99999999-9999-4999-8999-999999999999',
      pagoId: pago.id,
      motivo: 'Cancelación: Enfermedad',
      monto: 100,
      fechaLimite: '2026-01-14',
      estado: 'PENDIENTE',
    });

    const resultado = await service.cancelar(
      USUARIO_ID,
      Rol.TRABAJADOR,
      SOLICITUD_ID,
      { motivo: 'Enfermedad' } as CancelarSolicitudDto,
    );

    expect(solicitud.estado).toBe(EstadoSolicitud.CANCELADA);
    expect(resultado.devolucion?.monto).toBe(100);
    expect(resultado.suspension?.numero_falta).toBe(1);
    expect(resultado.suspension?.dias_fibonacci).toBe(1);
    expect(perfil.estado).toBe(EstadoTrabajador.SUSPENDIDO);
  });

  it('el cliente que cancela con menos de 2 horas no recibe devolución y se transfiere el 20%', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.CONFIRMADA,
      trabajadorConfirmadoId: PERFIL_ID,
      fechaCitaPreferida: new Date(Date.now() + 3_600_000),
    });
    const pago = crearPago();
    manager.findOne.mockImplementation((entidad) =>
      Promise.resolve(
        entidad === Solicitud
          ? solicitud
          : entidad === Pago
            ? pago
            : entidad === Zona
              ? crearZona()
              : null,
      ),
    );
    pagosService.registrarTransferencia.mockResolvedValue({
      id: 'trf-1',
      pago_id: 'pago-1',
      estado: 'COMPLETADA',
      monto_bruto: 100,
      comision_pct: 5,
      comision: 20,
      monto_neto: 80,
      referencia: 'TRF-PRUEBA',
      ejecutado_por: CLIENTE_ID,
      ejecutado_en: new Date().toISOString(),
      resultado: 'Transferencia completada',
      motivo_fallo: null,
      creada_en: new Date().toISOString(),
      actualizada_en: new Date().toISOString(),
      eventos: [],
    });

    const resultado = await service.cancelar(
      CLIENTE_ID,
      Rol.CLIENTE,
      SOLICITUD_ID,
      { motivo: 'Emergencia' } as CancelarSolicitudDto,
    );

    expect(resultado.devolucion).toBeNull();
    expect(resultado.transferencia?.monto_neto).toBe(80);
    expect(
      pagosService.registrarTransferencia,
    ).toHaveBeenCalledWith(manager, pago, CLIENTE_ID);
    expect(
      pagosService.registrarDevolucion,
    ).not.toHaveBeenCalled();
  });

  it('cancelar una solicitud sin pago no genera devolución', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.PUBLICADA,
      fechaCitaPreferida: new Date(Date.now() + 5 * 3_600_000),
    });
    manager.findOne.mockImplementation((entidad) =>
      Promise.resolve(
        entidad === Solicitud
          ? solicitud
          : entidad === Zona
            ? crearZona()
            : null,
      ),
    );

    const resultado = await service.cancelar(
      CLIENTE_ID,
      Rol.CLIENTE,
      SOLICITUD_ID,
      { motivo: 'Ya no lo necesito' } as CancelarSolicitudDto,
    );

    expect(solicitud.estado).toBe(EstadoSolicitud.CANCELADA);
    expect(resultado.pago).toBeNull();
    expect(resultado.devolucion).toBeNull();
    expect(resultado.suspension).toBeNull();
  });

  it('invalida un QR pendiente al cancelar', async () => {
    const solicitud = crearSolicitud({
      estado: EstadoSolicitud.PENDIENTE_PAGO,
      fechaCitaPreferida: new Date(Date.now() + 5 * 3_600_000),
    });
    const pago = crearPago({ estadoQr: EstadoQr.PENDIENTE });
    manager.findOne.mockImplementation((entidad) =>
      Promise.resolve(
        entidad === Solicitud
          ? solicitud
          : entidad === Pago
            ? pago
            : entidad === Zona
              ? crearZona()
              : null,
      ),
    );

    await service.cancelar(
      CLIENTE_ID,
      Rol.CLIENTE,
      SOLICITUD_ID,
      { motivo: 'Cambio de idea' } as CancelarSolicitudDto,
    );

    expect(pago.estadoQr).toBe(EstadoQr.VENCIDO);
  });

  it('CP31: no marca como conflictivo a un cliente con menos de 3 reportes', async () => {
    perfilRepository.findOne.mockResolvedValue(crearPerfil());
    trabajadorZonaRepository.find.mockResolvedValue([
      { trabajadorId: PERFIL_ID, zonaId: 3 } as TrabajadorZona,
    ]);
    solicitudRepository.find.mockResolvedValue([crearSolicitud()]);
    zonaRepository.find.mockResolvedValue([crearZona()]);
    conflictivoRepository.find.mockResolvedValue([
      {
        clienteId: CLIENTE_ID,
        reportesAcumulados: 2,
        reportesComprobados: 2,
        estado: EstadoClienteConflictivo.POTENCIAL,
      } as ClienteConflictivo,
    ]);

    const resultado = await service.listarDisponibles(
      USUARIO_ID,
      {} as ListarDisponiblesQueryDto,
    );

    expect(resultado[0].advertir_cliente_conflictivo).toBe(false);
  });

  it('lista las ofertas con datos públicos del técnico y sin teléfono ni documentos', async () => {
    const perfil = {
      ...crearPerfil(),
      trabajadorZonas: [
        {
          trabajadorId: PERFIL_ID,
          zonaId: 3,
          zona: crearZona(),
        },
      ],
    };
    solicitudRepository.findOne.mockResolvedValue(
      crearSolicitud({ estado: EstadoSolicitud.CON_OFERTAS }),
    );
    ofertaRepository.find.mockResolvedValue([
      Object.assign(crearOferta(), { trabajador: perfil }),
    ]);

    const resultado = await service.listarOfertasSolicitud(
      CLIENTE_ID,
      SOLICITUD_ID,
    );

    expect(resultado).toHaveLength(1);
    expect(resultado[0].trabajador.nombre_completo).toBe(
      'Trabajador Prueba',
    );
    expect(resultado[0].trabajador.promedio).toBe(4.5);
    expect(resultado[0].trabajador.zonas[0].nombre).toBe('Centro');
    expect(JSON.stringify(resultado)).not.toContain('+59170000001');
    expect(JSON.stringify(resultado)).not.toContain('documentos');
    expect(JSON.stringify(resultado)).not.toContain(
      'numeroCuentaCifrado',
    );
  });

  it('oculta las ofertas a un cliente que no es dueño de la solicitud', async () => {
    solicitudRepository.findOne.mockResolvedValue(crearSolicitud());

    await expect(
      service.listarOfertasSolicitud(USUARIO_ID, SOLICITUD_ID),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(ofertaRepository.find).not.toHaveBeenCalled();
  });

  it('devuelve el pago y el reclamo abierto al cliente dueño', async () => {
    solicitudRepository.findOne.mockResolvedValue(
      crearSolicitud({ estado: EstadoSolicitud.TERMINADA_TRABAJADOR }),
    );
    pagoRepository.findOne.mockResolvedValue(crearPago());
    reclamoRepository.findOne.mockResolvedValue({
      id: 'reclamo-1',
      estado: EstadoReclamo.ABIERTO,
    });

    const resultado = await service.obtenerPagoSolicitud(
      CLIENTE_ID,
      SOLICITUD_ID,
      Rol.CLIENTE,
    );

    expect(resultado.pago.id).toBe(
      '77777777-7777-4777-8777-777777777777',
    );
    expect(resultado.pago.estado_qr).toBe(EstadoQr.PAGADO);
    expect(resultado.reporte_abierto).toEqual({
      id: 'reclamo-1',
      estado: EstadoReclamo.ABIERTO,
    });
  });

  it('permite al trabajador confirmado consultar el pago', async () => {
    solicitudRepository.findOne.mockResolvedValue(
      crearSolicitud({
        estado: EstadoSolicitud.CONFIRMADA,
        trabajadorConfirmadoId: PERFIL_ID,
      }),
    );
    perfilRepository.findOne.mockResolvedValue(crearPerfil());
    pagoRepository.findOne.mockResolvedValue(crearPago());
    reclamoRepository.findOne.mockResolvedValue(null);

    const resultado = await service.obtenerPagoSolicitud(
      USUARIO_ID,
      SOLICITUD_ID,
      Rol.TRABAJADOR,
    );

    expect(resultado.pago.pago_inicial_25).toBe(100);
    expect(resultado.reporte_abierto).toBeNull();
  });

  it('bloquea el pago a un trabajador que no fue confirmado', async () => {
    solicitudRepository.findOne.mockResolvedValue(
      crearSolicitud({ estado: EstadoSolicitud.CONFIRMADA }),
    );
    perfilRepository.findOne.mockResolvedValue(crearPerfil());

    await expect(
      service.obtenerPagoSolicitud(
        USUARIO_ID,
        SOLICITUD_ID,
        Rol.TRABAJADOR,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(pagoRepository.findOne).not.toHaveBeenCalled();
  });

  it('devuelve los precios de la solicitud ordenados por fecha', async () => {
    solicitudRepository.findOne.mockResolvedValue(
      crearSolicitud({ estado: EstadoSolicitud.EN_PROGRESO }),
    );
    precioRepository.find.mockResolvedValue([crearPrecio()]);

    const resultado = await service.listarPreciosSolicitud(
      CLIENTE_ID,
      SOLICITUD_ID,
      Rol.CLIENTE,
    );

    expect(resultado).toHaveLength(1);
    expect(resultado[0].tipo).toBe(TipoPrecio.FINAL);
    expect(resultado[0].aprobado_cliente).toBeNull();
    expect(precioRepository.find).toHaveBeenCalledWith({
      where: { solicitudId: SOLICITUD_ID },
      order: { fecha: 'ASC' },
    });
  });

  it('impide que un técnico ajeno consulte los precios', async () => {
    solicitudRepository.findOne.mockResolvedValue(
      crearSolicitud({ estado: EstadoSolicitud.EN_PROGRESO }),
    );
    perfilRepository.findOne.mockResolvedValue(crearPerfil());

    await expect(
      service.listarPreciosSolicitud(
        USUARIO_ID,
        SOLICITUD_ID,
        Rol.TRABAJADOR,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(precioRepository.find).not.toHaveBeenCalled();
  });

  describe('cobertura geográfica', () => {
    it('muestra la cobertura normal (distancias 0 y 2) aunque no sea la zona exacta', async () => {
      const centro = crearZona({ id: 3, zonasVecinas: ['Norte'] });
      const norte = crearZona({
        id: 1,
        nombre: 'Norte',
        otb: 'OTB Norte',
        zonasVecinas: ['Centro'],
      });
      perfilRepository.findOne.mockResolvedValue(crearPerfil());
      trabajadorZonaRepository.find.mockResolvedValue([
        { trabajadorId: PERFIL_ID, zonaId: 3 } as TrabajadorZona,
      ]);
      solicitudRepository.find.mockResolvedValue([
        crearSolicitud({ zonaId: 3 }),
        crearSolicitud({
          id: '55555555-5555-4555-8555-555555555555',
          zonaId: 1,
        }),
      ]);
      zonaRepository.find.mockResolvedValue([centro, norte]);
      conflictivoRepository.find.mockResolvedValue([]);

      const resultado = await service.listarDisponibles(
        USUARIO_ID,
        {} as ListarDisponiblesQueryDto,
      );

      expect(resultado.map((solicitud) => solicitud.distancia)).toEqual([
        0, 2,
      ]);
      expect(
        resultado.every((solicitud) => !solicitud.fuera_de_zona),
      ).toBe(true);
    });

    it('oculta por defecto las solicitudes fuera de cobertura', async () => {
      const centro = crearZona({ id: 3, zonasVecinas: [] });
      const sur = crearZona({
        id: 9,
        nombre: 'Sur',
        otb: 'OTB Sur',
        zonasVecinas: [],
      });
      perfilRepository.findOne.mockResolvedValue(crearPerfil());
      trabajadorZonaRepository.find.mockResolvedValue([
        { trabajadorId: PERFIL_ID, zonaId: 3 } as TrabajadorZona,
      ]);
      solicitudRepository.find.mockResolvedValue([
        crearSolicitud({ zonaId: 9 }),
      ]);
      zonaRepository.find.mockResolvedValue([centro, sur]);
      conflictivoRepository.find.mockResolvedValue([]);

      const resultado = await service.listarDisponibles(
        USUARIO_ID,
        {} as ListarDisponiblesQueryDto,
      );

      expect(resultado).toEqual([]);
    });

    it('incluye solicitudes fuera de cobertura cuando se solicita explícitamente', async () => {
      const centro = crearZona({ id: 3, zonasVecinas: [] });
      const sur = crearZona({
        id: 9,
        nombre: 'Sur',
        otb: 'OTB Sur',
        zonasVecinas: [],
      });
      perfilRepository.findOne.mockResolvedValue(crearPerfil());
      trabajadorZonaRepository.find.mockResolvedValue([
        { trabajadorId: PERFIL_ID, zonaId: 3 } as TrabajadorZona,
      ]);
      solicitudRepository.find.mockResolvedValue([
        crearSolicitud({ zonaId: 9 }),
      ]);
      zonaRepository.find.mockResolvedValue([centro, sur]);
      conflictivoRepository.find.mockResolvedValue([]);

      const resultado = await service.listarDisponibles(USUARIO_ID, {
        incluir_fuera_de_zona: true,
      } as ListarDisponiblesQueryDto);

      expect(resultado).toHaveLength(1);
      expect(resultado[0].distancia).toBeNull();
      expect(resultado[0].fuera_de_zona).toBe(true);
    });

    it('oculta solicitudes de zonas desactivadas', async () => {
      const centro = crearZona({ id: 3, activa: false });
      perfilRepository.findOne.mockResolvedValue(crearPerfil());
      trabajadorZonaRepository.find.mockResolvedValue([
        { trabajadorId: PERFIL_ID, zonaId: 3 } as TrabajadorZona,
      ]);
      solicitudRepository.find.mockResolvedValue([
        crearSolicitud({ zonaId: 3 }),
      ]);
      zonaRepository.find.mockResolvedValue([centro]);
      conflictivoRepository.find.mockResolvedValue([]);

      const resultado = await service.listarDisponibles(
        USUARIO_ID,
        {} as ListarDisponiblesQueryDto,
      );

      expect(resultado).toEqual([]);
    });

    it('no lista nada si el trabajador solo tiene zonas desactivadas', async () => {
      const inactiva = crearZona({
        id: 5,
        nombre: 'Sur',
        otb: 'OTB Sur',
        activa: false,
      });
      perfilRepository.findOne.mockResolvedValue(crearPerfil());
      trabajadorZonaRepository.find.mockResolvedValue([
        { trabajadorId: PERFIL_ID, zonaId: 5 } as TrabajadorZona,
      ]);
      zonaRepository.find.mockResolvedValue([inactiva]);
      solicitudRepository.find.mockResolvedValue([]);

      const resultado = await service.listarDisponibles(
        USUARIO_ID,
        {} as ListarDisponiblesQueryDto,
      );

      expect(resultado).toEqual([]);
    });

    it('rechaza crear una solicitud en una zona desactivada', async () => {
      zonaRepository.findOne.mockResolvedValue(
        crearZona({ activa: false }),
      );

      await expect(
        service.crearSolicitud(CLIENTE_ID, {
          zona_id: 3,
          especialidad: EspecialidadTipo.PLOMERIA,
          tipo_problema: 'Fuga',
          descripcion: 'Fuga de agua',
          fotos_urls: [],
          direccion_oculta: DIRECCION,
          fecha_cita_preferida: '2027-01-01T10:00:00.000Z',
        } as CrearSolicitudDto),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('exige justificación de 15 a 500 caracteres para ofertar fuera de cobertura', async () => {
      const centro = crearZona({ id: 3, zonasVecinas: [] });
      const sur = crearZona({
        id: 9,
        nombre: 'Sur',
        otb: 'OTB Sur',
        zonasVecinas: [],
      });
      perfilRepository.findOne.mockResolvedValue(crearPerfil());
      solicitudRepository.findOne.mockResolvedValue(
        crearSolicitud({ zonaId: 9 }),
      );
      zonaRepository.findOne.mockResolvedValue(sur);
      trabajadorZonaRepository.find.mockResolvedValue([
        { trabajadorId: PERFIL_ID, zonaId: 3 } as TrabajadorZona,
      ]);
      zonaRepository.find.mockResolvedValue([centro]);

      await expect(
        service.crearOferta(USUARIO_ID, SOLICITUD_ID, {
          precio_estimado: 100,
          costo_transporte: 10,
          fecha_propuesta: '2026-11-10T10:00:00.000Z',
          justificacion_fuera_de_zona: 'muy lejos',
        } as CrearOfertaDto),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(ofertaRepository.create).not.toHaveBeenCalled();
    });

    it('persiste la oferta fuera de cobertura con la justificación recortada', async () => {
      const centro = crearZona({ id: 3, zonasVecinas: [] });
      const sur = crearZona({
        id: 9,
        nombre: 'Sur',
        otb: 'OTB Sur',
        zonasVecinas: [],
      });
      const solicitud = crearSolicitud({ zonaId: 9 });
      perfilRepository.findOne.mockResolvedValue(crearPerfil());
      solicitudRepository.findOne.mockResolvedValue(solicitud);
      zonaRepository.findOne.mockResolvedValue(sur);
      trabajadorZonaRepository.find.mockResolvedValue([
        { trabajadorId: PERFIL_ID, zonaId: 3 } as TrabajadorZona,
      ]);
      zonaRepository.find.mockResolvedValue([centro]);
      ofertaRepository.findOne.mockResolvedValue(null);
      ofertaRepository.create.mockImplementation(
        (datos: object) => ({ ...datos }),
      );
      manager.findOne.mockImplementation((entidad: unknown) =>
        Promise.resolve(entidad === Solicitud ? solicitud : sur),
      );

      const resultado = await service.crearOferta(
        USUARIO_ID,
        SOLICITUD_ID,
        {
          precio_estimado: 100,
          costo_transporte: 10,
          fecha_propuesta: '2026-11-10T10:00:00.000Z',
          justificacion_fuera_de_zona:
            '  El cliente queda a una zona vecina y necesita el servicio hoy  ',
        } as CrearOfertaDto,
      );

      expect(ofertaRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          fueraDeZona: true,
          distanciaZona: null,
          justificacionFueraZona:
            'El cliente queda a una zona vecina y necesita el servicio hoy',
        }),
      );
      expect(resultado.fuera_de_zona).toBe(true);
      expect(resultado.distancia_zona).toBeNull();
    });

    it('no exige justificación cuando la oferta está dentro de cobertura', async () => {
      const centro = crearZona({ id: 3, zonasVecinas: [] });
      const solicitud = crearSolicitud({ zonaId: 3 });
      perfilRepository.findOne.mockResolvedValue(crearPerfil());
      solicitudRepository.findOne.mockResolvedValue(solicitud);
      zonaRepository.findOne.mockResolvedValue(centro);
      trabajadorZonaRepository.find.mockResolvedValue([
        { trabajadorId: PERFIL_ID, zonaId: 3 } as TrabajadorZona,
      ]);
      zonaRepository.find.mockResolvedValue([centro]);
      ofertaRepository.findOne.mockResolvedValue(null);
      ofertaRepository.create.mockImplementation(
        (datos: object) => ({ ...datos }),
      );
      manager.findOne.mockImplementation((entidad: unknown) =>
        Promise.resolve(entidad === Solicitud ? solicitud : centro),
      );

      const resultado = await service.crearOferta(
        USUARIO_ID,
        SOLICITUD_ID,
        {
          precio_estimado: 100,
          costo_transporte: 10,
          fecha_propuesta: '2026-11-10T10:00:00.000Z',
        } as CrearOfertaDto,
      );

      expect(ofertaRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          fueraDeZona: false,
          distanciaZona: 0,
          justificacionFueraZona: null,
        }),
      );
      expect(resultado.fuera_de_zona).toBe(false);
    });

    it('impide ofertar si el trabajador no tiene zonas activas', async () => {
      const inactiva = crearZona({
        id: 5,
        nombre: 'Sur',
        otb: 'OTB Sur',
        activa: false,
      });
      perfilRepository.findOne.mockResolvedValue(crearPerfil());
      solicitudRepository.findOne.mockResolvedValue(
        crearSolicitud({ zonaId: 9 }),
      );
      zonaRepository.findOne.mockResolvedValue(
        crearZona({ id: 9, nombre: 'Norte', otb: 'OTB Norte' }),
      );
      trabajadorZonaRepository.find.mockResolvedValue([
        { trabajadorId: PERFIL_ID, zonaId: 5 } as TrabajadorZona,
      ]);
      zonaRepository.find.mockResolvedValue([inactiva]);

      await expect(
        service.crearOferta(USUARIO_ID, SOLICITUD_ID, {
          precio_estimado: 100,
          costo_transporte: 10,
          fecha_propuesta: '2026-11-10T10:00:00.000Z',
          justificacion_fuera_de_zona:
            'Justificación válida para una oferta fuera de cobertura',
        } as CrearOfertaDto),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('impide ofertar en una solicitud cuya zona fue desactivada', async () => {
      perfilRepository.findOne.mockResolvedValue(crearPerfil());
      solicitudRepository.findOne.mockResolvedValue(
        crearSolicitud({ zonaId: 9 }),
      );
      zonaRepository.findOne.mockResolvedValue(
        crearZona({ id: 9, nombre: 'Norte', otb: 'OTB Norte', activa: false }),
      );

      await expect(
        service.crearOferta(USUARIO_ID, SOLICITUD_ID, {
          precio_estimado: 100,
          costo_transporte: 10,
          fecha_propuesta: '2026-11-10T10:00:00.000Z',
        } as CrearOfertaDto),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('detección de solicitudes duplicadas al publicar', () => {
    const OTRO_CLIENTE_ID = '99999999-9999-4999-8999-999999999999';
    const MENSAJE_DUPLICADA =
      'Ya tienes una solicitud activa de esta especialidad. Debes finalizarla o cancelarla antes de publicar otra.';
    const ESTADOS_ACTIVOS = [
      EstadoSolicitud.PUBLICADA,
      EstadoSolicitud.CON_OFERTAS,
      EstadoSolicitud.PENDIENTE_PAGO,
      EstadoSolicitud.CONFIRMADA,
      EstadoSolicitud.EN_PROGRESO,
      EstadoSolicitud.TERMINADA_TRABAJADOR,
    ];
    const ESTADOS_INACTIVOS = [
      EstadoSolicitud.FINALIZADA,
      EstadoSolicitud.CANCELADA,
      EstadoSolicitud.ANULADA,
    ];

    function crearDto(
      overrides: Partial<CrearSolicitudDto> = {},
    ): CrearSolicitudDto {
      return {
        zona_id: 3,
        especialidad: EspecialidadTipo.PLOMERIA,
        tipo_problema: 'Fuga de agua',
        descripcion: 'Fuga de agua debajo del lavamanos de la cocina',
        fotos_urls: ['https://fotos/1.jpg'],
        direccion_oculta: DIRECCION,
        fecha_cita_preferida: new Date(
          Date.now() + 24 * 60 * 60 * 1000,
        ).toISOString(),
        urgente: false,
        ...overrides,
      };
    }

    /**
     * Simula la consulta del servicio sobre una lista de solicitudes
     * existentes, aplicando los mismos filtros del `where` recibido.
     */
    function configurarEscenario(existentes: Solicitud[] = []): void {
      zonaRepository.findOne.mockResolvedValue(crearZona());
      solicitudRepository.create.mockImplementation(
        (datos: Partial<Solicitud>) => ({
          id: SOLICITUD_ID,
          ...datos,
        }),
      );
      manager.findOne.mockImplementation(
        async (
          entidad: unknown,
          opciones?: { where?: Record<string, unknown> },
        ) => {
          if (entidad === Usuario) {
            return { id: CLIENTE_ID };
          }
          if (entidad === Solicitud && opciones?.where) {
            const where = opciones.where as {
              clienteId?: string;
              especialidad?: string;
              estado?: { value?: unknown; _value?: unknown };
            };
            const valorEstado =
              where.estado?.value ?? where.estado?._value;
            const estados = Array.isArray(valorEstado)
              ? valorEstado
              : [];
            return (
              existentes.find(
                (solicitud) =>
                  solicitud.clienteId === where.clienteId &&
                  solicitud.especialidad === where.especialidad &&
                  (estados.length === 0 ||
                    estados.includes(solicitud.estado)),
              ) ?? null
            );
          }
          return null;
        },
      );
    }

    it('permite publicar cuando el cliente no tiene solicitudes previas', async () => {
      configurarEscenario();

      const resultado = await service.crearSolicitud(
        CLIENTE_ID,
        crearDto(),
      );

      expect(resultado.especialidad).toBe(EspecialidadTipo.PLOMERIA);
      expect(resultado.estado).toBe(EstadoSolicitud.PUBLICADA);
      expect(manager.save).toHaveBeenCalledWith(
        Solicitud,
        expect.objectContaining({
          clienteId: CLIENTE_ID,
          especialidad: EspecialidadTipo.PLOMERIA,
          estado: EstadoSolicitud.PUBLICADA,
        }),
      );
      expect(manager.save).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          solicitudId: SOLICITUD_ID,
          estado: EstadoSolicitud.PUBLICADA,
        }),
      );
    });

    for (const estado of ESTADOS_ACTIVOS) {
      it(`rechaza con 409 una solicitud de la misma especialidad si existe una activa en estado ${estado}`, async () => {
        configurarEscenario([
          crearSolicitud({ estado, especialidad: EspecialidadTipo.PLOMERIA }),
        ]);

        const promesa = service.crearSolicitud(
          CLIENTE_ID,
          crearDto(),
        );

        await expect(promesa).rejects.toBeInstanceOf(ConflictException);
        await expect(promesa).rejects.toMatchObject({
          status: 409,
          message: MENSAJE_DUPLICADA,
        });
        expect(solicitudRepository.create).not.toHaveBeenCalled();
        expect(manager.save).not.toHaveBeenCalled();
      });
    }

    for (const estado of ESTADOS_INACTIVOS) {
      it(`permite publicar si la única solicitud de la misma especialidad está en estado ${estado}`, async () => {
        configurarEscenario([
          crearSolicitud({ estado, especialidad: EspecialidadTipo.PLOMERIA }),
        ]);

        const resultado = await service.crearSolicitud(
          CLIENTE_ID,
          crearDto(),
        );

        expect(resultado.estado).toBe(EstadoSolicitud.PUBLICADA);
        expect(manager.save).toHaveBeenCalledWith(
          Solicitud,
          expect.objectContaining({
            clienteId: CLIENTE_ID,
            especialidad: EspecialidadTipo.PLOMERIA,
          }),
        );
      });
    }

    it('permite publicar otra especialidad aunque el cliente tenga una solicitud activa', async () => {
      configurarEscenario([
        crearSolicitud({ especialidad: EspecialidadTipo.PLOMERIA }),
      ]);

      const resultado = await service.crearSolicitud(
        CLIENTE_ID,
        crearDto({ especialidad: EspecialidadTipo.ELECTRICIDAD }),
      );

      expect(resultado.especialidad).toBe(
        EspecialidadTipo.ELECTRICIDAD,
      );
      expect(manager.save).toHaveBeenCalledWith(
        Solicitud,
        expect.objectContaining({
          clienteId: CLIENTE_ID,
          especialidad: EspecialidadTipo.ELECTRICIDAD,
        }),
      );
    });

    it('no bloquea la publicación por solicitudes activas de otros clientes', async () => {
      configurarEscenario([
        crearSolicitud({
          clienteId: OTRO_CLIENTE_ID,
          especialidad: EspecialidadTipo.PLOMERIA,
        }),
      ]);

      const resultado = await service.crearSolicitud(
        CLIENTE_ID,
        crearDto(),
      );

      expect(resultado.cliente_id).toBe(CLIENTE_ID);
      expect(manager.save).toHaveBeenCalledWith(
        Solicitud,
        expect.objectContaining({ clienteId: CLIENTE_ID }),
      );
    });

    it('si rechaza la solicitud no guarda una nueva solicitud ni registra historial de creación', async () => {
      configurarEscenario([
        crearSolicitud({
          estado: EstadoSolicitud.PUBLICADA,
          especialidad: EspecialidadTipo.PLOMERIA,
        }),
      ]);

      await expect(
        service.crearSolicitud(CLIENTE_ID, crearDto()),
      ).rejects.toBeInstanceOf(ConflictException);

      expect(dataSource.transaction).toHaveBeenCalledTimes(1);
      expect(manager.save).not.toHaveBeenCalled();
      expect(manager.update).not.toHaveBeenCalled();
    });

    it('bloquea la fila del cliente antes de consultar duplicados y de guardar', async () => {
      configurarEscenario();

      await service.crearSolicitud(CLIENTE_ID, crearDto());

      const llamadaCliente = manager.findOne.mock.calls.find(
        ([entidad]) => entidad === Usuario,
      );
      expect(llamadaCliente?.[1]).toEqual({
        where: { id: CLIENTE_ID },
        lock: { mode: 'pessimistic_write' },
      });

      const llamadaSolicitud = manager.findOne.mock.calls.find(
        ([entidad]) => entidad === Solicitud,
      );
      const opciones = llamadaSolicitud?.[1] as {
        where: {
          clienteId: string;
          especialidad: string;
          estado: { value?: unknown; _value?: unknown };
        };
      };
      expect(opciones.where.clienteId).toBe(CLIENTE_ID);
      expect(opciones.where.especialidad).toBe(
        EspecialidadTipo.PLOMERIA,
      );
      const estados =
        opciones.where.estado.value ?? opciones.where.estado._value;
      expect(estados).toEqual(ESTADOS_ACTIVOS);

      const indiceCliente = manager.findOne.mock.calls.findIndex(
        ([entidad]) => entidad === Usuario,
      );
      const indiceSolicitud = manager.findOne.mock.calls.findIndex(
        ([entidad]) => entidad === Solicitud,
      );
      expect(
        manager.findOne.mock.invocationCallOrder[indiceCliente],
      ).toBeLessThan(
        manager.findOne.mock.invocationCallOrder[indiceSolicitud],
      );
      expect(
        manager.findOne.mock.invocationCallOrder[indiceSolicitud],
      ).toBeLessThan(manager.save.mock.invocationCallOrder[0]);
    });
  });
});
