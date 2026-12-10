#!/usr/bin/env node
/**
 * db:setup — crea la base de datos (si no existe) y aplica db/schema.sql + db/seed.sql.
 *
 * Uso:
 *   cd backend
 *   npm run db:setup
 *
 * Lee la configuración de `backend/.env` (DB_HOST, DB_PORT, DB_USERNAME,
 * DB_PASSWORD, DB_DATABASE). Si no hay `.env`, usa los valores por defecto de
 * desarrollo. Deja siempre el mismo estado demo, pero ojo: `db/schema.sql`
 * elimina y recrea las tablas del proyecto, así que no lo ejecutes sobre una
 * base con datos que quieras conservar.
 */
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import pg from 'pg';

const { Client } = pg;

const aqui = dirname(fileURLToPath(import.meta.url));
const raizBackend = resolve(aqui, '..');
const raizRepo = resolve(raizBackend, '..');
const archivoEnv = join(raizBackend, '.env');

// Carga .env sin dependencias externas (Node >= 20.6).
if (existsSync(archivoEnv)) {
  try {
    process.loadEnvFile(archivoEnv);
  } catch (error) {
    console.error(`No se pudo leer ${archivoEnv}:`, error.message);
    process.exit(1);
  }
}

const config = {
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  user: process.env.DB_USERNAME ?? 'postgres',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_DATABASE ?? 'arreglalo_ya_db',
};

if (!Number.isInteger(config.port) || config.port <= 0) {
  console.error(`DB_PORT inválido: "${process.env.DB_PORT}"`);
  process.exit(1);
}

function conectar(database) {
  return new Client({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database,
  });
}

/** Escapa un identificador para usarlo en CREATE DATABASE. */
function citarIdentificador(nombre) {
  return `"${nombre.replaceAll('"', '""')}"`;
}

/** Ejecuta un archivo .sql completo dentro de una sola conexión. */
async function ejecutarSql(client, ruta, etiqueta) {
  if (!existsSync(ruta)) {
    throw new Error(`No se encontró ${etiqueta}: ${ruta}`);
  }
  const sql = readFileSync(ruta, 'utf8');
  process.stdout.write(`  · aplicando ${etiqueta}... `);
  await client.query(sql);
  console.log('ok');
}

async function crearBaseSiFalta() {
  const admin = conectar('postgres');
  await admin.connect();
  try {
    const { rowCount } = await admin.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [config.database],
    );
    if (rowCount === 0) {
      process.stdout.write(`Creando base de datos "${config.database}"... `);
      await admin.query(
        `CREATE DATABASE ${citarIdentificador(config.database)} ENCODING 'UTF8'`,
      );
      console.log('ok');
    } else {
      console.log(`La base de datos "${config.database}" ya existe.`);
    }
  } catch (error) {
    if (error.code === '42P04') {
      console.log(`La base de datos "${config.database}" ya existe.`);
      return;
    }
    throw error;
  } finally {
    await admin.end();
  }
}

async function main() {
  console.log('Arréglalo Ya · preparación de base de datos');
  console.log(
    `  destino: ${config.user}@${config.host}:${config.port}/${config.database}`,
  );

  await crearBaseSiFalta();

  const client = conectar(config.database);
  await client.connect();
  try {
    await ejecutarSql(
      client,
      join(raizRepo, 'db', 'schema.sql'),
      'db/schema.sql',
    );
    await ejecutarSql(client, join(raizRepo, 'db', 'seed.sql'), 'db/seed.sql');

    const { rows } = await client.query(
      `SELECT
         (SELECT COUNT(*) FROM public.usuario)  AS usuarios,
         (SELECT COUNT(*) FROM public.zona)     AS zonas,
         (SELECT COUNT(*) FROM public.solicitud) AS solicitudes`,
    );
    console.log('\nListo. Resumen de datos demo:');
    console.log(
      `  usuarios=${rows[0].usuarios} zonas=${rows[0].zonas} solicitudes=${rows[0].solicitudes}`,
    );
    console.log('\nCuentas demo (contraseña: Demo-Arr3glo-2026!):');
    console.log('  cliente    7225028655');
    console.log('  trabajador 7154344274');
    console.log('  supervisor 7302147771');
    console.log('  superadmin 7854100849');
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error('\nError preparando la base de datos:', error.message);
  if (error.detail) console.error('  detalle:', error.detail);
  process.exit(1);
});
