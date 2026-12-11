import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash } from 'node:crypto';
import { basename, extname } from 'node:path';
import type {
  ArchivoEntrada,
  ArchivoGuardado,
  ArchivoLeido,
  OpcionesGuardado,
  StorageDriver,
} from '../storage.types.js';

interface ConfiguracionCloudinary {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  carpetaImagenes: string;
  carpetaDocumentos: string;
}

interface RespuestaSubidaCloudinary {
  public_id: string;
  resource_type: string;
  format?: string;
  secure_url?: string;
}

const PREFIJO_CLAVE = 'cloudinary://private/';

const MIME_POR_FORMATO: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  pdf: 'application/pdf',
};

/**
 * Driver de produccion. Los documentos se suben con `type=private`, por lo
 * que Cloudinary no entrega una URL publica: el backend pide una URL firmada
 * de corta duracion (`expires_at`) y descarga el archivo para servirlo a un
 * usuario ya autenticado.
 */
@Injectable()
export class CloudinaryStorageDriver implements StorageDriver {
  readonly nombre = 'cloudinary' as const;

  private readonly config: ConfiguracionCloudinary;

  constructor(config?: Partial<ConfiguracionCloudinary>) {
    const cloudName =
      config?.cloudName ?? process.env.CLOUDINARY_CLOUD_NAME ?? '';
    const apiKey = config?.apiKey ?? process.env.CLOUDINARY_API_KEY ?? '';
    const apiSecret =
      config?.apiSecret ?? process.env.CLOUDINARY_API_SECRET ?? '';
    if (!cloudName || !apiKey || !apiSecret) {
      throw new Error(
        'STORAGE_DRIVER=cloudinary requiere CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET',
      );
    }
    this.config = {
      cloudName,
      apiKey,
      apiSecret,
      carpetaImagenes:
        config?.carpetaImagenes ??
        process.env.CLOUDINARY_IMAGENES_FOLDER ??
        'arreglalo-ya/imagenes',
      carpetaDocumentos:
        config?.carpetaDocumentos ??
        process.env.CLOUDINARY_DOCUMENTOS_FOLDER ??
        'arreglalo-ya/documentos',
    };
  }

  async guardar(
    archivo: ArchivoEntrada,
    opciones: OpcionesGuardado,
  ): Promise<ArchivoGuardado> {
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = this.carpeta(opciones);
    const parametrosFirma: Record<string, string> = {
      folder,
      timestamp: String(timestamp),
      type: opciones.privado ? 'private' : 'upload',
    };
    const firma = this.firmar(parametrosFirma);

    const formulario = new FormData();
    formulario.append(
      'file',
      new Blob([new Uint8Array(archivo.buffer)], {
        type: archivo.mimetype || 'application/octet-stream',
      }),
      archivo.originalname,
    );
    formulario.append('api_key', this.config.apiKey);
    formulario.append('timestamp', String(timestamp));
    formulario.append('signature', firma);
    formulario.append('folder', folder);
    formulario.append('type', opciones.privado ? 'private' : 'upload');

    const respuesta = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(this.config.cloudName)}/auto/upload`,
      { method: 'POST', body: formulario },
    );
    if (!respuesta.ok) {
      const detalle = await respuesta.text();
      throw new BadGatewayException(
        `Cloudinary rechazo la subida (${respuesta.status}): ${detalle.slice(0, 300)}`,
      );
    }
    const datos = (await respuesta.json()) as RespuestaSubidaCloudinary;
    if (!datos.public_id || !datos.resource_type) {
      throw new BadGatewayException(
        'Cloudinary devolvio una respuesta incompleta',
      );
    }

    if (opciones.privado) {
      const formato = datos.format ?? this.extension(archivo.originalname);
      return {
        clave: `${PREFIJO_CLAVE}${datos.resource_type}/${formato}/${datos.public_id}`,
        url: '',
        driver: this.nombre,
      };
    }

    return {
      clave: datos.secure_url ?? '',
      url: datos.secure_url ?? '',
      driver: this.nombre,
    };
  }

  async leer(clave: string): Promise<ArchivoLeido> {
    const url = await this.urlFirmada(clave);
    if (!url) {
      throw new BadRequestException('Referencia de archivo invalida');
    }
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
      throw new NotFoundException('Archivo no encontrado');
    }
    const buffer = Buffer.from(await respuesta.arrayBuffer());
    const { formato, publicId } = this.descomponer(clave);
    const extension = extname(publicId);
    return {
      buffer,
      mime:
        respuesta.headers.get('content-type') ??
        MIME_POR_FORMATO[formato] ??
        'application/octet-stream',
      nombre: `${basename(publicId)}${extension ? '' : `.${formato}`}`,
    };
  }

  async eliminar(clave: string): Promise<boolean> {
    try {
      const { resourceType, publicId } = this.descomponer(clave);
      const timestamp = Math.floor(Date.now() / 1000);
      const parametrosFirma: Record<string, string> = {
        invalidate: 'true',
        public_id: publicId,
        timestamp: String(timestamp),
        type: 'private',
      };
      const cuerpo = new URLSearchParams({
        ...parametrosFirma,
        api_key: this.config.apiKey,
        signature: this.firmar(parametrosFirma),
      });
      const respuesta = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(this.config.cloudName)}/${resourceType}/destroy`,
        { method: 'POST', body: cuerpo },
      );
      if (!respuesta.ok) {
        return false;
      }
      const datos = (await respuesta.json()) as { result?: string };
      return datos.result === 'ok';
    } catch {
      return false;
    }
  }

  async urlFirmada(
    clave: string,
    expiraSegundos = 300,
  ): Promise<string | null> {
    if (!clave.startsWith(PREFIJO_CLAVE)) {
      return null;
    }
    const { resourceType, formato, publicId } = this.descomponer(clave);
    const expiraEn = Math.floor(Date.now() / 1000) + expiraSegundos;
    const parametrosFirma: Record<string, string> = {
      expires_at: String(expiraEn),
      format: formato,
      public_id: publicId,
      timestamp: String(Math.floor(Date.now() / 1000)),
    };
    const consulta = new URLSearchParams({
      ...parametrosFirma,
      api_key: this.config.apiKey,
      signature: this.firmar(parametrosFirma),
    });
    return `https://res.cloudinary.com/${encodeURIComponent(this.config.cloudName)}/${resourceType}/download?${consulta.toString()}`;
  }

  private carpeta(opciones: OpcionesGuardado): string {
    return opciones.privado
      ? this.config.carpetaDocumentos
      : this.config.carpetaImagenes;
  }

  private extension(nombre: string): string {
    return extname(nombre).replace('.', '').toLowerCase() || 'bin';
  }

  private descomponer(clave: string): {
    resourceType: string;
    formato: string;
    publicId: string;
  } {
    const referencia = clave.slice(PREFIJO_CLAVE.length);
    const [resourceType, formato, ...resto] = referencia.split('/');
    const publicId = resto.join('/');
    if (!resourceType || !formato || !publicId) {
      throw new BadRequestException('Referencia de archivo invalida');
    }
    return { resourceType, formato, publicId };
  }

  /**
   * Cloudinary firma con SHA-1 de los parametros ordenados alfabeticamente
   * seguido del API secret. No se envia el secret al navegador.
   */
  private firmar(parametros: Record<string, string>): string {
    const cadena = Object.keys(parametros)
      .sort()
      .filter((clave) => parametros[clave] !== '')
      .map((clave) => `${clave}=${parametros[clave]}`)
      .join('&');
    return createHash('sha1')
      .update(`${cadena}${this.config.apiSecret}`)
      .digest('hex');
  }
}
