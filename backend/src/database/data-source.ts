import { DataSource } from 'typeorm';
import { CoberturaGeografica1795747200000 } from './migrations/1795747200000-CoberturaGeografica.js';

try {
  process.loadEnvFile();
} catch {
  // Si no existe .env, se usan las variables ya presentes en el entorno.
}

function requerido(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor) {
    throw new Error(`Falta la variable de entorno ${nombre}`);
  }
  return valor;
}

/**
 * Neon y otros Postgres administrados entregan una unica cadena
 * `DATABASE_URL` con SSL obligatorio. Se mantiene el modo local por
 * variables sueltas (`DB_HOST`, `DB_PORT`, ...) para no romper el flujo
 * de desarrollo.
 */
const databaseUrl = process.env.DATABASE_URL;
const host = process.env.DB_HOST ?? '';
const sslSolicitado =
  process.env.DB_SSL?.toLowerCase() === 'true' ||
  host.includes('neon.tech') ||
  (databaseUrl?.includes('sslmode=require') ?? false);
const ssl = sslSolicitado
  ? {
      rejectUnauthorized:
        process.env.DB_SSL_REJECT_UNAUTHORIZED?.toLowerCase() !== 'false',
    }
  : false;

const conexion = databaseUrl
  ? { url: databaseUrl }
  : {
      host: requerido('DB_HOST'),
      port: Number(requerido('DB_PORT')),
      username: requerido('DB_USERNAME'),
      password: requerido('DB_PASSWORD'),
      database: requerido('DB_DATABASE'),
    };

/**
 * DataSource exclusivo para migraciones versionadas.
 * No se registra en AppModule ni habilita `synchronize`.
 */
export const dataSource = new DataSource({
  type: 'postgres',
  ...conexion,
  ssl,
  // Las migraciones son SQL puro; no se necesita metadata de entidades.
  entities: [],
  migrations: [CoberturaGeografica1795747200000],
  synchronize: false,
});
