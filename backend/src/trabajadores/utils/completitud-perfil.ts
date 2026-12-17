import { TIPOS_VERIFICACION } from '../../common/constants/documentos-verificacion.js';
import { EstadoRevision } from '../../common/enums/estado-revision.enum.js';
import { TipoDocumento } from '../../common/enums/tipo-documento.enum.js';
import { hoyISO } from '../../common/utils/fechas.js';
import type {
  CompletitudPerfil,
  ItemCompletitudPerfil,
} from '../interfaces/completitud-perfil.interface.js';

export interface DocumentoCompletitud {
  tipo: string;
  estadoRevision: EstadoRevision;
}

export interface DatosCompletitudPerfil {
  nombreCompleto: string | null | undefined;
  telefono: string | null | undefined;
  especialidades: string[] | null | undefined;
  zonas: number;
  horarios: string | null | undefined;
  preciosEstimados: Record<string, number> | null | undefined;
  fotosTrabajos: string[] | null | undefined;
  cuentaBancariaRegistrada: boolean;
  documentos: DocumentoCompletitud[];
  aceptoContratoDigital: boolean;
  venceAntecedentes: string | null | undefined;
  hoy?: string;
}

const DOCUMENTOS_VERIFICACION: Record<
  TipoDocumento,
  { etiqueta: string; sugerencia: string }
> = {
  [TipoDocumento.CARNET_ANVERSO]: {
    etiqueta: 'Carnet de identidad (anverso)',
    sugerencia: 'Carga o actualiza el anverso de tu carnet de identidad',
  },
  [TipoDocumento.CARNET_REVERSO]: {
    etiqueta: 'Carnet de identidad (reverso)',
    sugerencia: 'Carga o actualiza el reverso de tu carnet de identidad',
  },
  [TipoDocumento.SELFIE]: {
    etiqueta: 'Selfie de verificación',
    sugerencia: 'Carga o actualiza tu selfie de verificación',
  },
  [TipoDocumento.REJAP]: {
    etiqueta: 'Certificado de antecedentes (REJAP)',
    sugerencia: 'Carga o actualiza tu certificado de antecedentes (REJAP)',
  },
  [TipoDocumento.CERTIFICADO]: {
    etiqueta: 'Certificado de especialidad',
    sugerencia: 'Carga o actualiza tu certificado de especialidad',
  },
  [TipoDocumento.FOTO_TRABAJO]: {
    etiqueta: 'Foto de trabajo',
    sugerencia: 'Carga una foto de tus trabajos',
  },
};

function textoCompleto(valor: string | null | undefined): boolean {
  return typeof valor === 'string' && valor.trim().length > 0;
}

function documentoVigente(
  documentos: DocumentoCompletitud[],
  tipo: TipoDocumento,
): boolean {
  return documentos.some(
    (documento) =>
      documento.tipo === tipo &&
      (documento.estadoRevision === EstadoRevision.PENDIENTE ||
        documento.estadoRevision === EstadoRevision.APROBADO),
  );
}

/**
 * Calcula la completitud del perfil de un trabajador. Los pesos de los
 * indicadores suman 100 para que el porcentaje sea directamente el puntaje
 * obtenido. Nunca lanza errores: los datos ausentes se reportan como faltantes.
 */
export function calcularCompletitudPerfil(
  datos: DatosCompletitudPerfil,
): CompletitudPerfil {
  const hoy = datos.hoy ?? hoyISO();
  const especialidades = datos.especialidades ?? [];
  const precios = Object.values(datos.preciosEstimados ?? {});
  const fotos = datos.fotosTrabajos ?? [];
  const documentos = datos.documentos ?? [];
  const venceAntecedentes = datos.venceAntecedentes ?? null;

  const antecedentesVigentes = Boolean(
    venceAntecedentes && venceAntecedentes > hoy,
  );
  const sugerenciaAntecedentes = venceAntecedentes
    ? 'Renueva tu certificado de antecedentes (REJAP), está vencido'
    : 'Registra tu certificado de antecedentes (REJAP)';

  const items: ItemCompletitudPerfil[] = [
    {
      clave: 'datos_personales',
      etiqueta: 'Datos personales',
      sugerencia: 'Completa tu nombre y teléfono',
      peso: 10,
      completado:
        textoCompleto(datos.nombreCompleto) && textoCompleto(datos.telefono),
    },
    {
      clave: 'especialidades',
      etiqueta: 'Especialidades',
      sugerencia: 'Selecciona al menos una especialidad',
      peso: 15,
      completado: especialidades.length > 0,
    },
    {
      clave: 'zonas',
      etiqueta: 'Zonas de trabajo',
      sugerencia: 'Selecciona al menos una zona donde trabajas',
      peso: 15,
      completado: datos.zonas > 0,
    },
    {
      clave: 'horarios',
      etiqueta: 'Horarios de atención',
      sugerencia: 'Describe tus horarios de atención',
      peso: 10,
      completado: textoCompleto(datos.horarios),
    },
    {
      clave: 'precios',
      etiqueta: 'Precios referenciales',
      sugerencia: 'Registra al menos un precio referencial',
      peso: 10,
      completado: precios.some(
        (precio) => Number.isFinite(precio) && precio > 0,
      ),
    },
    {
      clave: 'fotos',
      etiqueta: 'Fotos de trabajos',
      sugerencia: 'Sube al menos una foto de un trabajo realizado',
      peso: 5,
      completado: fotos.length > 0,
    },
    {
      clave: 'cuenta_bancaria',
      etiqueta: 'Cuenta bancaria',
      sugerencia: 'Registra tu cuenta bancaria para recibir pagos',
      peso: 10,
      completado: datos.cuentaBancariaRegistrada,
    },
    ...TIPOS_VERIFICACION.map((tipo): ItemCompletitudPerfil => {
      const info = DOCUMENTOS_VERIFICACION[tipo];
      return {
        clave: `documento_${tipo.toLowerCase()}`,
        etiqueta: info.etiqueta,
        sugerencia: info.sugerencia,
        peso: 3,
        completado: documentoVigente(documentos, tipo),
      };
    }),
    {
      clave: 'contrato_digital',
      etiqueta: 'Contrato digital',
      sugerencia: 'Acepta el contrato digital de trabajador',
      peso: 5,
      completado: datos.aceptoContratoDigital,
    },
    {
      clave: 'antecedentes',
      etiqueta: 'Antecedentes vigentes',
      sugerencia: sugerenciaAntecedentes,
      peso: 5,
      completado: antecedentesVigentes,
    },
  ];

  const puntaje = items.reduce(
    (total, item) => total + (item.completado ? item.peso : 0),
    0,
  );
  const porcentaje = Math.max(0, Math.min(100, Math.round(puntaje)));

  return {
    porcentaje,
    completo: porcentaje === 100,
    faltantes: items
      .filter((item) => !item.completado)
      .map((item) => item.sugerencia),
    items,
  };
}
