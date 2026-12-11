import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LocalStorageDriver } from './local-storage.driver.js';

describe('LocalStorageDriver', () => {
  let raiz: string;
  let driver: LocalStorageDriver;

  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'arreglalo-storage-'));
    process.env.STORAGE_DIR = raiz;
    delete process.env.UPLOADS_DIR;
    delete process.env.DOCUMENTOS_DIR;
    driver = new LocalStorageDriver();
  });

  afterEach(async () => {
    delete process.env.STORAGE_DIR;
    await rm(raiz, { recursive: true, force: true });
  });

  it('guarda un documento privado sin URL publica', async () => {
    const resultado = await driver.guardar(
      {
        buffer: Buffer.from('pdf-privado'),
        originalname: 'carnet.pdf',
        mimetype: 'application/pdf',
      },
      { carpeta: 'documentos', privado: true },
    );

    expect(resultado.clave).toMatch(
      /^private:\/\/documentos\/[0-9a-f-]+\.pdf$/,
    );
    expect(resultado.url).toBe('');

    const leido = await driver.leer(resultado.clave);
    expect(leido.buffer.toString()).toBe('pdf-privado');
    expect(leido.mime).toBe('application/pdf');
  });

  it('sirve imagenes publicas por /uploads/imagenes', async () => {
    const resultado = await driver.guardar(
      {
        buffer: Buffer.from('png-publico'),
        originalname: 'foto.png',
        mimetype: 'image/png',
      },
      { carpeta: 'imagenes', privado: false },
    );

    expect(resultado.url).toMatch(/^\/uploads\/imagenes\/[0-9a-f-]+\.png$/);
    const nombre = resultado.url.split('/').at(-1) ?? '';
    const leido = await driver.leer(`public://imagenes/${nombre}`);
    expect(leido.buffer.toString()).toBe('png-publico');
  });

  it('elimina archivos y rechaza referencias invalidas', async () => {
    const resultado = await driver.guardar(
      {
        buffer: Buffer.from('x'),
        originalname: 'doc.jpg',
        mimetype: 'image/jpeg',
      },
      { carpeta: 'documentos', privado: true },
    );

    expect(await driver.eliminar(resultado.clave)).toBe(true);
    await expect(driver.leer(resultado.clave)).rejects.toMatchObject({
      status: 404,
    });
    await expect(driver.leer('../secreto')).rejects.toMatchObject({
      status: 400,
    });
  });

  it('no genera URL firmada porque el backend controla el acceso', async () => {
    expect(await driver.urlFirmada('private://documentos/x.pdf')).toBeNull();
  });
});
