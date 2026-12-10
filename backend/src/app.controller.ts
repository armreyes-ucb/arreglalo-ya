import {
  Controller,
  Get,
  ServiceUnavailableException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AppService } from './app.service.js';

export interface HealthResponse {
  status: 'ok';
  service: string;
  timestamp: string;
  uptime_segundos: number;
  checks: {
    database: 'up';
  };
}

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly dataSource: DataSource,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  /**
   * Health check para Render (hallazgo H-04). Comprueba ademas que la
   * conexion a PostgreSQL/Neon responda, no solo que Express este arriba.
   */
  @Get('health')
  async getHealth(): Promise<HealthResponse> {
    try {
      await this.dataSource.query('SELECT 1');
      return {
        status: 'ok',
        service: 'arreglalo-ya-api',
        timestamp: new Date().toISOString(),
        uptime_segundos: Math.floor(process.uptime()),
        checks: { database: 'up' },
      };
    } catch {
      throw new ServiceUnavailableException({
        status: 'error',
        service: 'arreglalo-ya-api',
        timestamp: new Date().toISOString(),
        checks: { database: 'down' },
      });
    }
  }
}
