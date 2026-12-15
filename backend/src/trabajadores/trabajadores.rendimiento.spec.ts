import { NotFoundException } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EspecialidadTipo } from '../common/enums/especialidad-tipo.enum.js';
import { EstadoSolicitud } from '../common/enums/estado-solicitud.enum.js';
import { EstadoTrabajador } from '../common/enums/estado-trabajador.enum.js';
import { EstadoUsuario } from '../common/enums/estado-usuario.enum.js';
import { CONFIGURACION_POR_DEFECTO } from '../configuracion/configuracion.constants.js';
import type { ConfiguracionService } from '../configuracion/configuracion.service.js';
import type { PerfilTrabajador } from '../entities/perfil-trabajador.entity.js';
import type { Solicitud } from '../entities/solicitud.entity.js';
import { TrabajadoresService } from './trabajadores.service.js';

const USUARIO_ID = '11111111-1111-4111-8111-111111111111';
const PERFIL_ID = '22222222-2222-4222-8222-222222222222';

function crearPerfil(
  overrides: Partial<PerfilTrabajador> = {},
): PerfilTrabajador {
  return {
    id: PERFIL_ID,
    usuarioId: USUARIO_ID,
    especialidades: [EspecialidadTipo.PLOMERIA],
    horarios: null,
    preciosEstimados: {},
    nivelVerificacion: 3,
    promedio: 4.5,
    trabajosCompletados: 0,
    aceptoContratoDigital: true,
    estado: EstadoTrabajador.ACTIVO,
    fechaPausa: null,
    venceAntecedentes: '2099-01-01',
    usuario: {
      id: USUARIO_ID,
      nombreCompleto: 'Trabajador Prueba',
      telefono: '+59170000002',
      passwordHash: 'hash',
      roles: ['TRABAJADOR'],
      estado: EstadoUsuario.ACTIVO,
      intentosFallidos: 0,
      bloqueadoHasta: null,
      aceptoTerminos: true,
      fechaRegistro: new Date('2026-01-01T00:00:00.000Z'),
      cuentaBancaria: {
        id: 'cuenta-1',
        usuarioId: USUARIO_ID,
        banco: 'Banco Demo',
        numeroCuentaCifrado: 'cifrado',
        titular: 'Trabajador Prueba',
      },
    },
    ...overrides,
  } as unknown as PerfilTrabajador;
}

function estados(...items: EstadoSolicitud[]): Partial<Solicitud>[] {
  return items.map((estado) => ({ estado }));
}

describe('TrabajadoresService - resumen de rendimiento', () => {
  let perfil: PerfilTrabajador;
  let perfilRepository: { findOne: ReturnType<typeof vi.fn> };
  let solicitudRepository: { find: ReturnType<typeof vi.fn> };
  let zonaRepository: { find: ReturnType<typeof vi.fn> };
  let trabajadorZonaRepository: { find: ReturnType<typeof vi.fn> };
  let documentoRepository: { find: ReturnType<typeof vi.fn> };
  let service: TrabajadoresService;

  beforeEach(() => {
    perfil = crearPerfil();
    perfilRepository = { findOne: vi.fn(async () => perfil) };
    solicitudRepository = { find: vi.fn(async () => []) };
    zonaRepository = { find: vi.fn(async () => []) };
    trabajadorZonaRepository = { find: vi.fn(async () => []) };
    documentoRepository = { find: vi.fn(async () => []) };

    service = new TrabajadoresService(
      perfilRepository as never,
      zonaRepository as never,
      trabajadorZonaRepository as never,
      documentoRepository as never,
      { findOne: vi.fn() } as never,
      {} as DataSource,
      solicitudRepository as never,
      { find: vi.fn(async () => []) } as never,
      { findOne: vi.fn(), update: vi.fn() } as never,
      {
        get: () => ({ ...CONFIGURACION_POR_DEFECTO }),
      } as unknown as ConfiguracionService,
    );
  });

  it('clasifica los servicios asignados y calcula porcentajes que suman 100', async () => {
    solicitudRepository.find.mockResolvedValue(
      estados(
        EstadoSolicitud.FINALIZADA,
        EstadoSolicitud.FINALIZADA,
        EstadoSolicitud.CANCELADA,
        EstadoSolicitud.ANULADA,
        EstadoSolicitud.CONFIRMADA,
        EstadoSolicitud.EN_PROGRESO,
        EstadoSolicitud.TERMINADA_TRABAJADOR,
      ),
    );

    const resultado = await service.obtenerRendimiento(USUARIO_ID);

    expect(solicitudRepository.find).toHaveBeenCalledWith({
      where: { trabajadorConfirmadoId: PERFIL_ID },
      select: { estado: true },
    });
    expect(resultado).toEqual({
      total_servicios: 7,
      completados: { cantidad: 2, porcentaje: 28.6 },
      cancelados: { cantidad: 2, porcentaje: 28.6 },
      pendientes: { cantidad: 3, porcentaje: 42.8 },
    });
    const suma =
      resultado.completados.porcentaje +
      resultado.cancelados.porcentaje +
      resultado.pendientes.porcentaje;
    expect(suma).toBeCloseTo(100, 5);
  });

  it('reparte tercios con un decimal sin perder el 100 %', async () => {
    solicitudRepository.find.mockResolvedValue(
      estados(
        EstadoSolicitud.FINALIZADA,
        EstadoSolicitud.CANCELADA,
        EstadoSolicitud.EN_PROGRESO,
      ),
    );

    const resultado = await service.obtenerRendimiento(USUARIO_ID);

    expect(resultado.completados.porcentaje).toBe(33.4);
    expect(resultado.cancelados.porcentaje).toBe(33.3);
    expect(resultado.pendientes.porcentaje).toBe(33.3);
    expect(
      resultado.completados.porcentaje +
        resultado.cancelados.porcentaje +
        resultado.pendientes.porcentaje,
    ).toBeCloseTo(100, 5);
  });

  it('devuelve todo en cero cuando el prestador no tiene servicios asignados', async () => {
    solicitudRepository.find.mockResolvedValue([]);

    const resultado = await service.obtenerRendimiento(USUARIO_ID);

    expect(resultado).toEqual({
      total_servicios: 0,
      completados: { cantidad: 0, porcentaje: 0 },
      cancelados: { cantidad: 0, porcentaje: 0 },
      pendientes: { cantidad: 0, porcentaje: 0 },
    });
  });

  it('ignora estados que no corresponden a un servicio ya asignado', async () => {
    solicitudRepository.find.mockResolvedValue(
      estados(
        EstadoSolicitud.FINALIZADA,
        EstadoSolicitud.PENDIENTE_PAGO,
        EstadoSolicitud.PUBLICADA,
      ),
    );

    const resultado = await service.obtenerRendimiento(USUARIO_ID);

    expect(resultado).toEqual({
      total_servicios: 1,
      completados: { cantidad: 1, porcentaje: 100 },
      cancelados: { cantidad: 0, porcentaje: 0 },
      pendientes: { cantidad: 0, porcentaje: 0 },
    });
  });

  it('responde 404 si el usuario autenticado no tiene perfil de trabajador', async () => {
    perfilRepository.findOne.mockResolvedValue(null);

    await expect(service.obtenerRendimiento(USUARIO_ID)).rejects.toThrow(
      NotFoundException,
    );
    expect(solicitudRepository.find).not.toHaveBeenCalled();
  });

  it('incluye el rendimiento en el perfil público que ven los clientes', async () => {
    solicitudRepository.find.mockResolvedValue(
      estados(
        EstadoSolicitud.FINALIZADA,
        EstadoSolicitud.FINALIZADA,
        EstadoSolicitud.CANCELADA,
        EstadoSolicitud.EN_PROGRESO,
        EstadoSolicitud.CONFIRMADA,
      ),
    );

    const perfilPublico = await service.obtenerPerfilPublico(PERFIL_ID);

    expect(solicitudRepository.find).toHaveBeenCalledWith({
      where: { trabajadorConfirmadoId: PERFIL_ID },
      select: { estado: true },
    });
    expect(perfilPublico.rendimiento).toEqual({
      total_servicios: 5,
      completados: { cantidad: 2, porcentaje: 40 },
      cancelados: { cantidad: 1, porcentaje: 20 },
      pendientes: { cantidad: 2, porcentaje: 40 },
    });
  });
});
