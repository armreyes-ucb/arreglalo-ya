import { TipoDocumento } from '../enums/tipo-documento.enum.js';

/** Documentos obligatorios para la verificación del trabajador. */
export const TIPOS_VERIFICACION: TipoDocumento[] = [
  TipoDocumento.CARNET_ANVERSO,
  TipoDocumento.CARNET_REVERSO,
  TipoDocumento.SELFIE,
  TipoDocumento.REJAP,
  TipoDocumento.CERTIFICADO,
];
