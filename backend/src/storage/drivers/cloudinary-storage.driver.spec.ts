import { afterEach, describe, expect, it, vi } from 'vitest';
import { CloudinaryStorageDriver } from './cloudinary-storage.driver.js';

const CONFIG = {
  cloudName: 'demo-cloud',
  apiKey: 'api-key',
  apiSecret: 'api-secret',
};

function respuestaJson(cuerpo: unknown): Response {
  return new Response(JSON.stringify(cuerpo), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
}

describe('CloudinaryStorageDriver', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('exige credenciales cuando se elige el driver cloudinary', () => {
    const anterior = process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;
    try {
      expect(() => new CloudinaryStorageDriver()).toThrow(
        /CLOUDINARY_CLOUD_NAME/,
      );
    } finally {
      if (anterior !== undefined) {
        process.env.CLOUDINARY_CLOUD_NAME = anterior;
      }
    }
  });

  it('sube documentos como privados y devuelve una clave, no una URL', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      respuestaJson({
        public_id: 'arreglalo-ya/documentos/carnet',
        resource_type: 'image',
        format: 'pdf',
        secure_url: 'https://res.cloudinary.com/demo/image/upload/carnet.pdf',
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const driver = new CloudinaryStorageDriver(CONFIG);
    const resultado = await driver.guardar(
      {
        buffer: Buffer.from('pdf'),
        originalname: 'carnet.pdf',
        mimetype: 'application/pdf',
      },
      { carpeta: 'documentos', privado: true },
    );

    expect(resultado.clave).toBe(
      'cloudinary://private/image/pdf/arreglalo-ya/documentos/carnet',
    );
    expect(resultado.url).toBe('');

    const [url, opciones] = fetchMock.mock.calls[0] as [
      string,
      RequestInit,
    ];
    expect(url).toContain('/auto/upload');
    const formulario = opciones.body as FormData;
    expect(formulario.get('type')).toBe('private');
    expect(formulario.get('folder')).toContain('documentos');
    expect(formulario.get('api_key')).toBe('api-key');
    const firma = formulario.get('signature');
    expect(typeof firma).toBe('string');
    expect(firma as string).toMatch(/^[0-9a-f]{40}$/);
  });

  it('genera URL firmada de corta duracion para un documento privado', async () => {
    const driver = new CloudinaryStorageDriver(CONFIG);
    const url = await driver.urlFirmada(
      'cloudinary://private/raw/pdf/arreglalo-ya/documentos/rejap',
      120,
    );

    expect(url).toContain(
      'https://res.cloudinary.com/demo-cloud/raw/download?',
    );
    const parametros = new URL(url ?? '').searchParams;
    expect(parametros.get('public_id')).toBe(
      'arreglalo-ya/documentos/rejap',
    );
    expect(parametros.get('format')).toBe('pdf');
    expect(parametros.get('api_key')).toBe('api-key');
    expect(parametros.get('signature')).toMatch(/^[0-9a-f]{40}$/);
    expect(Number(parametros.get('expires_at'))).toBeGreaterThan(
      Math.floor(Date.now() / 1000),
    );
  });

  it('descarga el documento usando la URL firmada', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(Buffer.from('contenido'), {
        status: 200,
        headers: { 'content-type': 'application/pdf' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const driver = new CloudinaryStorageDriver(CONFIG);

    const archivo = await driver.leer(
      'cloudinary://private/raw/pdf/arreglalo-ya/documentos/rejap',
    );

    expect(archivo.buffer.toString()).toBe('contenido');
    expect(archivo.mime).toBe('application/pdf');
    expect(String(fetchMock.mock.calls[0][0])).toContain('signature=');
  });
});
