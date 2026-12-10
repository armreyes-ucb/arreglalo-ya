#!/usr/bin/env node
/**
 * db:deploy - prepara una base administrada (Neon) sin destruir datos.
 *
 * - Si la base esta vacia (no existe public.usuario), aplica db/schema.sql.
 * - Aplica los scripts versionados que complementan el esquema base:
 *   conflictivos, alertas sin ofertas y devoluciones parciales.
 * - Aplica las migraciones versionadas de Postgres (db/migrations/*.sql).
 * - Aplica la migracion TypeORM de cobertura geografica (compilada).
 * - Carga db/seed.sql solo si la base no tiene usuarios (o si SEED_DEMO=true).
 *
 * Uso:
 *   cd backend
 *   DATABASE_URL="postgresql://...neon.tech/..." npm run db:deploy
 *
 * No subas DATABASE_URL al repositorio: debe venir de las variables del
 * hosting (Render) o de tu terminal.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Client } = pg;
const aqui = dirname(fileURLToPath(import.meta.url));
const raizBackend = resolve(aqui, '..');
const raizRepo = resolve(raizBackend, '..');
const archivoEnv = join(raizBackend, '.env');

if (existsSync(archivoEnv)) {
  process.loadEnvFile(archivoEnv);
}

const databaseUrl = process.env.DATABASE_URL;
const usarSsl =
  process.env.DB_SSL?.toLowerCase() === 'true' ||
  (databaseUrl ?? '').includes('neon.tech') ||
  (process.env.DB_HOST ?? '').includes('neon.tech');

const config = databaseUrl
  ? {
      connectionString: databaseUrl,
      ssl: usarSsl
        ? {
            rejectUnauthorized:
              process.env.DB_SSL_REJECT_UNAUTHORIZED?.toLowerCase() !==
              'false',
          }
        : false,
    }
  : {
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      user: process.env.DB_USERNAME ?? 'postgres',
      password: process.env.DB_PASSWORD ?? '',
      database: process.env.DB_DATABASE ?? 'arreglalo_ya_db',
      ssl: usarSsl
        ? {
            rejectUnauthorized:
              process.env.DB_SSL_REJECT_UNAUTHORIZED?.toLowerCase() !==
              'false',
          }
        : false,
    };

/**
 * Scripts idempotentes que el `db/schema.sql` base no incluye. Se aplican
 * siempre (tanto en una base nueva como existente) porque todos usan
 * `IF NOT EXISTS` / `IF EXISTS`.
 */
const scriptsEsquema = [
  {
    ruta: join(raizBackend, 'database', '2026-11-clientes-conflictivos.sql'),
    etiqueta: 'backend/database/2026-11-clientes-conflictivos.sql',
  },
  {
    ruta: join(raizBackend, 'database', 'alertas-sin-ofertas.sql'),
    etiqueta: 'backend/database/alertas-sin-ofertas.sql',
  },
  {
    ruta: join(raizBackend, 'sql', 'devoluciones-parciales.sql'),
    etiqueta: 'backend/sql/devoluciones-parciales.sql',
  },
];

function ejecutarSql(client, ruta, etiqueta) {
  if (!existsSync(ruta)) {
    throw new Error(`No se encontro ${etiqueta}: ${ruta}`);
  }
  const sql = readFileSync(ruta, 'utf8');
  process.stdout.write(`  -> ${etiqueta}... `);
  return client.query(sql).then(() => console.log('ok'));
}

/**
 * Aplica la migracion TypeORM de cobertura geografica usando el DataSource
 * compilado. Si no existe `dist/`, compila el backend primero para que un
 * unico `npm run db:deploy` deje la base lista.
 */
function aplicarMigracionTypeOrm() {
  const distMigrate = join(raizBackend, 'dist', 'database', 'migrate.js');

  if (!existsSync(distMigrate)) {
    console.log('  -> dist/ no existe: compilando backend...');
    const build = spawnSync('npm run build', {
      cwd: raizBackend,
      stdio: 'inherit',
      shell: true,
      env: process.env,
    });
    if (build.status !== 0) {
      throw new Error('No se pudo compilar el backend para las migraciones');
    }
  }

  process.stdout.write('  -> migracion TypeORM (cobertura)... ');
  const migracion = spawnSync(process.execPath, [distMigrate], {
    cwd: raizBackend,
    stdio: 'inherit',
    env: process.env,
  });
  if (migracion.status !== 0) {
    throw new Error('Fallo la migracion TypeORM de cobertura geografica');
  }
  console.log('ok');
}

async function main() {
  console.log('Arreglalo Ya - despliegue de base de datos');
  const client = new Client(config);
  await client.connect();
  try {
    const { rows: tabla } = await client.query(
      "SELECT to_regclass('public.usuario') AS existe",
    );
    if (!tabla[0]?.existe) {
      console.log('Base vacia: aplicando esquema inicial.');
      await ejecutarSql(
        client,
        join(raizRepo, 'db', 'schema.sql'),
        'db/schema.sql',
      );
    } else {
      console.log('Esquema existente: no se vuelve a aplicar schema.sql.');
    }

    for (const script of scriptsEsquema) {
      await ejecutarSql(client, script.ruta, script.etiqueta);
    }

    const dirMigraciones = join(raizRepo, 'db', 'migrations');
    const migraciones = existsSync(dirMigraciones)
      ? readdirSync(dirMigraciones)
          .filter((archivo) => /^\d{3}-.+\.sql$/i.test(archivo))
          .sort()
      : [];
    if (migraciones.length === 0) {
      console.log('  -> migraciones SQL: no hay archivos pendientes.');
    }
    for (const migracion of migraciones) {
      await ejecutarSql(
        client,
        join(dirMigraciones, migracion),
        `db/migrations/${migracion}`,
      );
    }

    aplicarMigracionTypeOrm();

    const { rows: conteo } = await client.query(
      'SELECT COUNT(*)::int AS usuarios FROM public.usuario',
    );
    const sembrar =
      conteo[0].usuarios === 0 ||
      process.env.SEED_DEMO?.toLowerCase() === 'true';
    if (sembrar) {
      await ejecutarSql(client, join(raizRepo, 'db', 'seed.sql'), 'db/seed.sql');
    } else {
      console.log(
        `  -> seed omitido: la base ya tiene ${conteo[0].usuarios} usuarios.`,
      );
    }

    const { rows } = await client.query(
      `SELECT
         (SELECT COUNT(*) FROM public.usuario) AS usuarios,
         (SELECT COUNT(*) FROM public.zona) AS zonas,
         (SELECT COUNT(*) FROM public.solicitud) AS solicitudes`,
    );
    console.log(
      `\nListo: usuarios=${rows[0].usuarios} zonas=${rows[0].zonas} solicitudes=${rows[0].solicitudes}`,
    );
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error('\nError preparando la base desplegada:', error.message);
  if (error.detail) console.error('  detalle:', error.detail);
  process.exit(1);
});
