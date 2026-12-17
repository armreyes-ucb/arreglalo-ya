import { describe, expect, it } from 'vitest';
import { EstadoRevision } from '../../common/enums/estado-revision.enum.js';
import { TipoDocumento } from '../../common/enums/tipo-documento.enum.js';
import {
  calcularCompletitudPerfil,
  type DatosCompletitudPerfil,
  type DocumentoCompletitud,
} from './completitud-perfil.js';

const HOY = '2026-11-09';

function documentosCompletos(): DocumentoCompletitud[] {
  return [
    TipoDocumento.CARNET_ANVERSO,
    TipoDocumento.CARNET_REVERSO,
    TipoDocumento.SELFIE,
    TipoDocumento.REJAP,
    TipoDocumento.CERTIFICADO,
  ].map((tipo) => ({
    tipo,
    estadoRevision: EstadoRevision.APROBADO,
  }));
}

function perfilCompleto(
  overrides: Partial<DatosCompletitudPerfil> = {},
): DatosCompletitudPerfil {
  return {
    nombreCompleto: 'Ana Pérez',
    telefono: '+59170000001',
    especialidades: ['PLOMERIA'],
    zonas: 1,
    horarios: 'Lunes a sábado de 08:00 a 18:00',
    preciosEstimados: { PLOMERIA: 80 },
    fotosTrabajos: ['https://fotos/trabajo.jpg'],
    cuentaBancariaRegistrada: true,
    documentos: documentosCompletos(),
    aceptoContratoDigital: true,
    venceAntecedentes: '2027-01-01',
    hoy: HOY,
    ...overrides,
  };
}

describe('calcularCompletitudPerfil', () => {
  it('devuelve 100% cuando el perfil tiene toda la información', () => {
    const resultado = calcularCompletitudPerfil(perfilCompleto());
    expect(resultado.porcentaje).toBe(100);
    expect(resultado.completo).toBe(true);
    expect(resultado.faltantes).toEqual([]);
    expect(resultado.items.every((item) => item.completado)).toBe(true);
  });

  it('devuelve 0% y lista todo lo faltante cuando no hay información', () => {
    const resultado = calcularCompletitudPerfil({
      nombreCompleto: null,
      telefono: null,
      especialidades: null,
      zonas: 0,
      horarios: null,
      preciosEstimados: null,
      fotosTrabajos: null,
      cuentaBancariaRegistrada: false,
      documentos: [],
      aceptoContratoDigital: false,
      venceAntecedentes: null,
      hoy: HOY,
    });
    expect(resultado.porcentaje).toBe(0);
    expect(resultado.completo).toBe(false);
    expect(resultado.faltantes.length).toBe(resultado.items.length);
    expect(resultado.faltantes).toContain('Selecciona al menos una especialidad');
    expect(resultado.faltantes).toContain('Registra tu cuenta bancaria para recibir pagos');
  });

  it('suma solo los pesos de los indicadores completados', () => {
    const resultado = calcularCompletitudPerfil(
      perfilCompleto({
        horarios: null,
        preciosEstimados: {},
        fotosTrabajos: [],
        cuentaBancariaRegistrada: false,
        documentos: [
          { tipo: TipoDocumento.CARNET_ANVERSO, estadoRevision: EstadoRevision.PENDIENTE },
        ],
        aceptoContratoDigital: false,
        venceAntecedentes: null,
      }),
    );
    // datos personales 10 + especialidades 15 + zonas 15 + un documento 3 = 43
    expect(resultado.porcentaje).toBe(43);
    expect(resultado.completo).toBe(false);
    expect(resultado.faltantes).toContain('Describe tus horarios de atención');
  });

  it('cuenta como faltantes los documentos rechazados o que requieren datos', () => {
    const documentos = documentosCompletos().map((documento) =>
      documento.tipo === TipoDocumento.REJAP
        ? { ...documento, estadoRevision: EstadoRevision.RECHAZADO }
        : documento,
    );
    const resultado = calcularCompletitudPerfil(
      perfilCompleto({ documentos }),
    );
    expect(resultado.porcentaje).toBe(97);
    expect(resultado.faltantes).toContain(
      'Carga o actualiza tu certificado de antecedentes (REJAP)',
    );
  });

  it('marca los antecedentes vencidos como faltantes', () => {
    const resultado = calcularCompletitudPerfil(
      perfilCompleto({ venceAntecedentes: HOY }),
    );
    expect(resultado.porcentaje).toBe(95);
    expect(resultado.faltantes).toContain(
      'Renueva tu certificado de antecedentes (REJAP), está vencido',
    );
  });

  it('no considera precios inválidos como completados', () => {
    const resultado = calcularCompletitudPerfil(
      perfilCompleto({ preciosEstimados: { PLOMERIA: 0, ELECTRICIDAD: Number.NaN } }),
    );
    expect(resultado.porcentaje).toBe(90);
    expect(resultado.faltantes).toContain('Registra al menos un precio referencial');
  });
});
