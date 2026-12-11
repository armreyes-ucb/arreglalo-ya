import { Injectable, Logger } from '@nestjs/common';
import { CloudinaryStorageDriver } from './drivers/cloudinary-storage.driver.js';
import { LocalStorageDriver } from './drivers/local-storage.driver.js';
import type {
  ArchivoEntrada,
  ArchivoGuardado,
  ArchivoLeido,
  OpcionesGuardado,
  StorageDriver,
  StorageDriverName,
} from './storage.types.js';

/**
 * Fachada unica de almacenamiento. El driver se elige con `STORAGE_DRIVER`:
 * - `local` (por defecto): disco del servidor, ideal para desarrollo.
 * - `cloudinary`: produccion, con documentos privados y URL firmada.
 */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly driver: StorageDriver;

  constructor() {
    const solicitado = (
      process.env.STORAGE_DRIVER ?? 'local'
    ).toLowerCase();
    this.driver = this.crearDriver(solicitado);
    this.logger.log(`Almacenamiento activo: ${this.driver.nombre}`);
  }

  get driverName(): StorageDriverName {
    return this.driver.nombre;
  }

  guardar(
    archivo: ArchivoEntrada,
    opciones: OpcionesGuardado,
  ): Promise<ArchivoGuardado> {
    return this.driver.guardar(archivo, opciones);
  }

  leer(clave: string): Promise<ArchivoLeido> {
    return this.driver.leer(clave);
  }

  eliminar(clave: string): Promise<boolean> {
    return this.driver.eliminar(clave);
  }

  urlFirmada(
    clave: string,
    expiraSegundos?: number,
  ): Promise<string | null> {
    return this.driver.urlFirmada(clave, expiraSegundos);
  }

  private crearDriver(nombre: string): StorageDriver {
    if (nombre === 'local') {
      return new LocalStorageDriver();
    }
    if (nombre === 'cloudinary') {
      return new CloudinaryStorageDriver();
    }
    throw new Error(
      `STORAGE_DRIVER invalido: "${nombre}". Usa "local" o "cloudinary".`,
    );
  }
}
