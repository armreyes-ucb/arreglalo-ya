export interface SolicitarCodigoResponse {
  mensaje: string;
  expira_en_segundos: number;
  /** Solo se incluye en development/demo o con OTP_MOSTRAR_CODIGO=true. */
  codigo_desarrollo?: string;
  /** Explica por qué se muestra el código; nunca se incluye en producción. */
  motivo_desarrollo?: string;
}
