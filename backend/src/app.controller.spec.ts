import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let appController: AppController;
  let dataSource: { query: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    dataSource = { query: vi.fn().mockResolvedValue([{ '?column?': 1 }]) };
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });

  describe('health', () => {
    it('devuelve 200 con la base de datos arriba', async () => {
      const salud = await appController.getHealth();
      expect(salud.status).toBe('ok');
      expect(salud.checks.database).toBe('up');
      expect(dataSource.query).toHaveBeenCalledWith('SELECT 1');
    });

    it('devuelve 503 si la base de datos no responde', async () => {
      dataSource.query.mockRejectedValueOnce(new Error('sin conexion'));
      await expect(appController.getHealth()).rejects.toMatchObject({
        status: 503,
      });
    });
  });
});
