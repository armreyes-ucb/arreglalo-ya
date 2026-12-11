import { BadRequestException, Injectable } from '@nestjs/common';
import { basename } from 'node:path';
import { StorageService } from '../storage/storage.service.js';
import type { ArchivoImagen } from './interfaces/archivo-imagen.interface.js';

const NOMBRE_VALIDO =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$/i;

export interface ImagenDescargada {
  buffer: Buffer;
  mime: string;
  nombre: string;
}

/**
 * Imagenes publicas de solicitudes. En local se sirven desde este backend;
 * en Cloudinary `guardar` devuelve directamente la URL `secure_url`.
 */
@Injectable()
export class ImageStorageService {
  constructor(private readonly storage: StorageService) {}

  async guardar(archivo: ArchivoImagen): Promise<string> {
    const resultado = await this.storage.guardar(archivo, {
      carpeta: 'imagenes',
      privado: false,
    });
    return resultado.url || resultado.clave;
  }

  async leer(nombre: string): Promise<ImagenDescargada> {
    if (!NOMBRE_VALIDO.test(nombre) || basename(nombre) !== nombre) {
      throw new BadRequestException('Imagen no encontrada');
    }
    const archivo = await this.storage.leer(
      `public://imagenes/${nombre}`,
    );
    return {
      buffer: archivo.buffer,
      mime: archivo.mime,
      nombre: archivo.nombre,
    };
  }
}
