import { afterEach, describe, expect, it } from 'vitest';
import { StorageService } from './storage.service.js';

describe('StorageService', () => {
  const anterior = process.env.STORAGE_DRIVER;

  afterEach(() => {
    if (anterior === undefined) {
      delete process.env.STORAGE_DRIVER;
    } else {
      process.env.STORAGE_DRIVER = anterior;
    }
  });

  it('usa local por defecto', () => {
    delete process.env.STORAGE_DRIVER;
    expect(new StorageService().driverName).toBe('local');
  });

  it('selecciona cloudinary cuando se configura', () => {
    process.env.STORAGE_DRIVER = 'cloudinary';
    process.env.CLOUDINARY_CLOUD_NAME = 'demo';
    process.env.CLOUDINARY_API_KEY = 'key';
    process.env.CLOUDINARY_API_SECRET = 'secret';
    try {
      expect(new StorageService().driverName).toBe('cloudinary');
    } finally {
      delete process.env.CLOUDINARY_CLOUD_NAME;
      delete process.env.CLOUDINARY_API_KEY;
      delete process.env.CLOUDINARY_API_SECRET;
    }
  });

  it('rechaza un driver desconocido en vez de caer en local', () => {
    process.env.STORAGE_DRIVER = 's3';
    expect(() => new StorageService()).toThrow(/STORAGE_DRIVER invalido/);
  });
});
