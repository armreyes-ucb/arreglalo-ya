/**
 * Contrato comun de almacenamiento de archivos.
 *
 * La aplicacion no habla directamente con el disco ni con Cloudinary: usa
 * `StorageService`, que delega en un driver (`local` o `cloudinary`).
 * Los documentos de verificacion se guardan siempre como privados.
 */
export type StorageDriverName = 'local' | 'cloudinary';

export interface ArchivoEntrada {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
}

export interface OpcionesGuardado {
  /** Carpeta logica: `imagenes` para fotos publicas, `documentos` para privados. */
  carpeta: string;
  /** Un archivo privado nunca se expone por URL publica. */
  privado: boolean;
}

export interface ArchivoGuardado {
  /** Referencia persistible en base de datos (no es una URL publica). */
  clave: string;
  /** URL publica solo para archivos publicos; cadena vacia para privados. */
  url: string;
  driver: StorageDriverName;
}

export interface ArchivoLeido {
  buffer: Buffer;
  mime: string;
  nombre: string;
}

export interface StorageDriver {
  readonly nombre: StorageDriverName;
  guardar(
    archivo: ArchivoEntrada,
    opciones: OpcionesGuardado,
  ): Promise<ArchivoGuardado>;
  leer(clave: string): Promise<ArchivoLeido>;
  eliminar(clave: string): Promise<boolean>;
  /** URL firmada y de corta duracion para un archivo privado. */
  urlFirmada(clave: string, expiraSegundos?: number): Promise<string | null>;
}
