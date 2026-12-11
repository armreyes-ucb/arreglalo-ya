import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminModule } from './admin/admin.module.js';
import { AlertasModule } from './alertas/alertas.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { ConfiguracionModule } from './configuracion/configuracion.module.js';
import { PagosModule } from './pagos/pagos.module.js';
import { ReputacionModule } from './reputacion/reputacion.module.js';
import { SolicitudesModule } from './solicitudes/solicitudes.module.js';
import { TrabajadoresModule } from './trabajadores/trabajadores.module.js';
import { UploadsModule } from './uploads/uploads.module.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { VerificacionModule } from './verificacion/verificacion.module.js';
import { ZonasModule } from './zonas/zonas.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const databaseUrl = configService.get<string>('DATABASE_URL');
        const host = configService.get<string>('DB_HOST') ?? '';
        const sslSolicitado =
          configService.get<string>('DB_SSL')?.toLowerCase() === 'true' ||
          host.includes('neon.tech') ||
          (databaseUrl?.includes('sslmode=require') ?? false);
        const ssl = sslSolicitado
          ? {
              rejectUnauthorized:
                configService
                  .get<string>('DB_SSL_REJECT_UNAUTHORIZED')
                  ?.toLowerCase() !== 'false',
            }
          : false;
        const base = {
          type: 'postgres' as const,
          ssl,
          autoLoadEntities: true,
          synchronize: false,
        };

        // Neon entrega una unica cadena `DATABASE_URL` con SSL obligatorio.
        if (databaseUrl) {
          return { ...base, url: databaseUrl };
        }

        const port = Number(configService.getOrThrow<string>('DB_PORT'));
        if (!Number.isInteger(port) || port <= 0) {
          throw new Error('DB_PORT debe ser un número válido');
        }
        return {
          ...base,
          host: configService.getOrThrow<string>('DB_HOST'),
          port,
          username: configService.getOrThrow<string>('DB_USERNAME'),
          password: configService.getOrThrow<string>('DB_PASSWORD'),
          database: configService.getOrThrow<string>('DB_DATABASE'),
        };
      },
    }),
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    ScheduleModule.forRoot(),
    ConfiguracionModule,
    AuthModule,
    UsuariosModule,
    ZonasModule,
    TrabajadoresModule,
    VerificacionModule,
    SolicitudesModule,
    PagosModule,
    ReputacionModule,
    UploadsModule,
    AdminModule,
    AlertasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
