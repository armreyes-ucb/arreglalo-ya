import { Injectable } from '@nestjs/common';
import { StorageService } from '../storage/storage.service.js';
import type { ArchivoSubido } from './interfaces/archivo-subido.interface.js';

export interface ArchivoDescargado {
  buffer: Buffer;
  mime: string;
  nombre: string;
}

/**
 * Documentos de verificacion. La referencia que se guarda en la base de datos
 * nunca es publica: en local es `private://documentos/<uuid>` y en Cloudinary
 * es una clave `cloudinary://private/...` que solo se resuelve con una URL
 * firmada de corta duracion.
 */
@Injectable()
export class DocumentStorageService {
  constructor(private readonly storage: StorageService) {}

  async guardar(archivo: ArchivoSubido): Promise<string> {
    const resultado = await this.storage.guardar(archivo, {
      carpeta: 'documentos',
      privado: true,
    });
    return resultado.clave;
  }

  async leer(url: string): Promise<ArchivoDescargado> {
    return this.storage.leer(url);
  }

  /**
   * Elimina un archivo privado. Devuelve `false` si la referencia no es
   * valida o si el archivo ya no existe, sin lanzar excepciones.
   */
  eliminar(url: string): Promise<boolean> {
    return this.storage.eliminar(url);
  }

  /**
   * URL firmada de corta duracion. Se usa para descargar el documento desde
   * Cloudinary sin exponerlo publicamente; en local no aplica (null).
   */
  urlFirmada(url: string, expiraSegundos = 300): Promise<string | null> {
    return this.storage.urlFirmada(url, expiraSegundos);
  }
}
