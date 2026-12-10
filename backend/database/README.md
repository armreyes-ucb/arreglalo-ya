# Scripts de base de datos

TypeORM se ejecuta con `synchronize: false`: el esquema se versiona con
scripts SQL y con migraciones de TypeORM. La configuración normal de la API no
crea ni modifica tablas en tiempo de ejecución.

## Un solo comando: `npm run db:deploy`

Desde `backend/`, con la base local o con `DATABASE_URL` apuntando a Neon:

```powershell
cd backend
npm run db:deploy
```

El script [`scripts/db-deploy.mjs`](../scripts/db-deploy.mjs) aplica, en orden:

1. `db/schema.sql` solo si la base está vacía (no existe `public.usuario`).
2. `backend/database/2026-11-clientes-conflictivos.sql`.
3. `backend/database/alertas-sin-ofertas.sql`.
4. `backend/sql/devoluciones-parciales.sql`.
5. `db/migrations/NNN-*.sql` (migraciones SQL de Postgres).
6. La migración TypeORM `CoberturaGeografica1795747200000`; si `dist/` no
   existe, compila el backend antes de ejecutarla.
7. `db/seed.sql` solo si la base no tiene usuarios o si `SEED_DEMO=true`.

Todos los scripts son idempotentes: se pueden volver a ejecutar sin duplicar
filas, sin reinicializar la configuración y sin tocar el historial.

## Scripts versionados

| Script | Qué agrega |
|---|---|
| `backend/database/2026-11-clientes-conflictivos.sql` | Tipos ENUM de conflictivos, columnas nuevas de `cliente_conflictivo`, `reclamo.origen`, `configuracion_clientes_conflictivos` y `cliente_conflictivo_resolucion`. |
| `backend/database/alertas-sin-ofertas.sql` | `solicitud.vence_en`, `solicitud.ultima_ampliacion_en`, `configuracion_alerta_sin_ofertas` y `alerta_solicitud_sin_ofertas`. |
| `backend/sql/devoluciones-parciales.sql` | Elimina la unicidad de `devolucion.pago_id` y agrega el índice para varias devoluciones por pago. |
| `backend/src/database/migrations/1795747200000-CoberturaGeografica.ts` | `zona.activa`, `oferta.fuera_de_zona`, `oferta.distancia_zona`, `oferta.justificacion_fuera_zona` e índices de cobertura. |

## Migraciones TypeORM

```powershell
cd backend
npm run migration:run      # compila y aplica las migraciones pendientes
npm run migration:revert   # revierte la última migración
```

`src/database/data-source.ts` acepta `DATABASE_URL` con SSL (Neon) o las
variables locales `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD` y
`DB_DATABASE`. Para Neon usar `DB_SSL=true` y
`DB_SSL_REJECT_UNAUTHORIZED=true`.

## Reconstruir la base local desde cero

```powershell
$env:PGPASSWORD = '<password>'
psql -h localhost -p 5432 -U postgres -d postgres `
     -c "DROP DATABASE IF EXISTS arreglalo_ya_db WITH (FORCE);" `
     -c "CREATE DATABASE arreglalo_ya_db;"

cd backend
npm run db:deploy
```

Resultado esperado con el seed demo: `usuarios=4 zonas=3 solicitudes=3` y la
migración `CoberturaGeografica1795747200000` registrada en la tabla
`migrations`.

> Los scripts no deben ejecutarse sobre una base remota o de producción sin
> autorización. `db:setup` es destructivo: no usarlo sobre Neon.
