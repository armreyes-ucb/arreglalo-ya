# Migraciones de base de datos

`db/schema.sql` es la **línea base** del esquema (16 tablas y sus restricciones).
Cualquier cambio posterior al esquema debe registrarse aquí como una migración
numerada, nunca editando `schema.sql` como si fuera un parche.

## Responsabilidad

- **Dueño de las migraciones:** Adrián Méndez.
- **Coordinación de cambios de esquema:** Sebastián y Luis.
- Si necesitas un cambio de esquema, **solicítalo** describiendo la tabla, el
  motivo y el impacto. Adrián escribe y versiona la migración.

## Convención de nombres

```
NNN-descripcion-corta.sql
```

- `NNN`: número consecutivo de 3 dígitos (`001`, `002`, ...).
- `descripcion-corta`: minúsculas, separadas por guiones.
- Ejemplos:
  - `001-agregar-indice-solicitud-urgente.sql`
  - `002-crear-tabla-notificaciones.sql`
  - `003-agregar-columna-motivo-cierre.sql`

## Reglas

1. **Una migración = un cambio lógico.** No mezcles creación de tablas con
   cambios de datos no relacionados.
2. **Idempotencia cuando sea posible:** usa `IF NOT EXISTS` / `IF EXISTS`.
3. **Sin datos de producción.** Los datos demo van en `db/seed.sql`.
4. **Reversible o documentado.** Si la migración no es trivialmente reversible,
   incluye al final un bloque comentado con el `DOWN` propuesto.
5. **Transaccional:** envuelve el cambio en `BEGIN; ... COMMIT;` cuando el motor
   lo permita.
6. **Nombres legibles:** mantén la convención del esquema base
   (`pk_<tabla>`, `fk_<tabla>_<columna>`, `uq_<tabla>_<columnas>`,
   `idx_<tabla>_<columnas>`).
7. **No modificar migraciones ya publicadas.** Si algo salió mal, agrega una
   migración correctiva.

## Plantilla

```sql
-- 00X · Descripción breve del cambio
-- Autor: <nombre>
-- Fecha: YYYY-MM-DD
-- Motivo: <por qué se necesita>
-- Impacto: <tablas/endpoints afectados>

BEGIN;

-- Cambios aquí
-- ALTER TABLE public.solicitud
--   ADD COLUMN IF NOT EXISTS nuevo_campo text;

COMMIT;

-- DOWN (opcional, si aplica)
-- BEGIN;
-- ALTER TABLE public.solicitud DROP COLUMN IF EXISTS nuevo_campo;
-- COMMIT;
```

## Aplicación

Las migraciones se aplican en orden sobre una base ya inicializada con
`schema.sql`:

```bash
psql -h localhost -U postgres -d arreglalo_ya_db -f db/migrations/001-....sql
```

En una base nueva, el orden es:

1. `db/schema.sql`
2. `db/migrations/NNN-*.sql` en orden ascendente
3. `db/seed.sql`

`npm run db:setup` aplica `schema.sql` y `seed.sql`; si en el futuro se agregan
migraciones obligatorias para una base nueva, el script deberá encadenarlas
aquí y actualizarse en el mismo cambio.
