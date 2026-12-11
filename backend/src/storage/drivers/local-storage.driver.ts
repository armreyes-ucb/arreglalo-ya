import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import type {
  ArchivoEntrada,
  ArchivoGuardado,
  ArchivoLeido,
  OpcionesGuardado,
  StorageDriver,
} from '../storage.types.js';

const MIME_POR_EXTENSION: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
};

const CARPETA_VALIDA = /^[a-z0-9][a-z0-9_-]{0,63}$/i;
const NOMBRE_VALIDO =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[a-z0-9]{1,10}$/i;

interface RutasLocales {
  publica: string;
  privada: string;
}

/**
 * Driver de desarrollo: escribe en disco y sirve las imagenes publicas a
 * traves del endpoint `/uploads/imagenes/:nombre`. Los documentos privados
 * solo se leen desde el backend autenticado.
 */
@Injectable()
export class LocalStorageDriver implements StorageDriver {
  readonly nombre = 'local' as const;

  private readonly rutas: RutasLocales;

  constructor() {
    const raiz = process.env.STORAGE_DIR ?? join(process.cwd(), 'storage');
    this.rutas = {
      publica:
        process.env.UPLOADS_DIR ?? join(raiz, 'public', 'imagenes'),
      privada:
        process.env.DOCUMENTOS_DIR ?? join(raiz, 'private', 'documentos'),
    };
  }

  async guardar(
    archivo: ArchivoEntrada,
    opciones: OpcionesGuardado,
  ): Promise<ArchivoGuardado> {
    this.validarCarpeta(opciones.carpeta);
    const directorio = this.directorio(opciones.carpeta, opciones.privado);
    await mkdir(directorio, { recursive: true });

    const extension = extname(archivo.originalname).toLowerCase();
    const nombre = `${randomUUID()}${extension}`;
    await writeFile(join(directorio, nombre), archivo.buffer);

    const clave = `${opciones.privado ? 'private' : 'public'}://${opciones.carpeta}/${nombre}`;
    return {
      clave,
      // Solo las imagenes publicas tienen URL accesible sin autenticacion.
      url: opciones.privado ? '' : `/uploads/${opciones.carpeta}/${nombre}`,
      driver: this.nombre,
    };
  }

  async leer(clave: string): Promise<ArchivoLeido> {
    const { carpeta, nombre, privado } = this.descomponer(clave);
    const directorio = this.directorio(carpeta, privado);
    try {
      const buffer = await readFile(join(directorio, nombre));
      return {
        buffer,
        mime:
          MIME_POR_EXTENSION[extname(nombre).toLowerCase()] ??
          'application/octet-stream',
        nombre,
      };
    } catch {
      throw new NotFoundException('Archivo no encontrado');
    }
  }

  async eliminar(clave: string): Promise<boolean> {
    try {
      const { carpeta, nombre, privado } = this.descomponer(clave);
      await unlink(join(this.directorio(carpeta, privado), nombre));
      return true;
    } catch {
      return false;
    }
  }

  /** En local la autorizacion la aplica el backend; no hay URL publica firmada. */
  async urlFirmada(): Promise<string | null> {
    return null;
  }

  private directorio(carpeta: string, privado: boolean): string {
    if (privado && carpeta === 'documentos') {
      return this.rutas.privada;
    }
    if (!privado && carpeta === 'imagenes') {
      return this.rutas.publica;
    }
    const raiz = process.env.STORAGE_DIR ?? join(process.cwd(), 'storage');
    return join(raiz, privado ? 'private' : 'public', carpeta);
  }

  private descomponer(clave: string): {
    carpeta: string;
    nombre: string;
    privado: boolean;
  } {
    const coincidencia = /^(public|private):\/\/([^/]+)\/([^/]+)$/.exec(
      clave,
    );
    if (!coincidencia) {
      throw new BadRequestException('Referencia de archivo invalida');
    }
    const [, visibilidad, carpeta, nombre] = coincidencia;
    this.validarCarpeta(carpeta);
    if (!NOMBRE_VALIDO.test(nombre) || basename(nombre) !== nombre) {
      throw new BadRequestException('Referencia de archivo invalida');
    }
    return {
      carpeta,
      nombre,
      privado: visibilidad === 'private',
    };
  }

  private validarCarpeta(carpeta: string): void {
    if (!CARPETA_VALIDA.test(carpeta)) {
      throw new BadRequestException('Carpeta de almacenamiento invalida');
    }
  }
}
