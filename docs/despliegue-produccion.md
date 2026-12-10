# Despliegue en producción

Arquitectura: **Vercel** (frontend Angular) → **Render** (API NestJS) →
**Neon** (PostgreSQL con SSL) y **Cloudinary** (archivos). Los secretos viven
solo en las variables de entorno del hosting; el repositorio únicamente
versiona `.env.example` y `render.yaml` con placeholders.

```
Usuario
  │ HTTPS
  ▼
Vercel  ── HTTPS ──►  Render /health  ── SSL ──►  Neon
  │                        │
  │                        └── API Cloudinary (documentos privados)
  └── rewrite SPA /(.*) → /index.html
```

## 0. Estado del despliegue (10/12/2026)

| Componente | Estado | Evidencia |
|---|---|---|
| Neon (PostgreSQL 18 + SSL) | **Desplegado** | `db:deploy` aplicado: `usuarios=4`, `zonas=3`, `solicitudes=3` y migración `CoberturaGeografica1795747200000`. |
| Render (API NestJS) | **Desplegado** | <https://arreglalo-ya-api-n3ct.onrender.com/health> → HTTP 200, `status=ok`, `checks.database=up`. Plan free (puede dormir). |
| Cloudinary | **Validado en producción** | `POST /uploads/imagen` con una sesión real devolvió una URL `res.cloudinary.com/yldmotiu/...` y la imagen respondió HTTP 200. |
| Smoke de los 4 roles | **OK** | Ver [`evidencias/smoke-produccion.txt`](evidencias/smoke-produccion.txt). |
| Vercel (frontend) | **Desplegado** | <https://arreglalo-ya.vercel.app> sirve el frontend Angular; login de supervisor y `/supervisor/alertas-sin-ofertas` con datos reales de Neon. Captura [C-17](evidencias/c17-produccion-vercel.jpeg). |

La rama desplegada en Render es `feature/luis-claros-deploy-storage`. Cuando el
PR #11 se fusione a `main`, cambiar la rama del servicio a `main` en el panel de
Render (o volver a crear el servicio desde `render.yaml`) para que los
despliegues automáticos sigan el tronco principal.

---

## 1. Base de datos en Neon (SSL)

1. Crear un proyecto en <https://neon.tech> y copiar la cadena de conexión
   (`postgresql://usuario:password@ep-xxxx.region.aws.neon.tech/db?sslmode=require`).
2. Configurar en Render:
   - `DATABASE_URL` = cadena de Neon (secreto, `sync: false`).
   - `DB_SSL=true`.
   - `DB_SSL_REJECT_UNAUTHORIZED=true` (Neon encadena a una CA de confianza;
     usar `false` solo si el proveedor lo exige).
3. Aplicar esquema, migraciones y seed **sin destruir datos**:

   ```bash
   cd backend
   DATABASE_URL="postgresql://...neon.tech/...?sslmode=require" npm run db:deploy
   ```

   `db:deploy`:
   - aplica `db/schema.sql` solo si `public.usuario` no existe;
   - aplica los scripts idempotentes que complementan el esquema base:
     `backend/database/2026-11-clientes-conflictivos.sql`,
     `backend/database/alertas-sin-ofertas.sql` y
     `backend/sql/devoluciones-parciales.sql`;
   - aplica en orden `db/migrations/NNN-*.sql`;
   - aplica la migración TypeORM `1795747200000-CoberturaGeografica`. Si
     `backend/dist/` no existe, compila el backend automáticamente antes de
     ejecutarla;
   - carga `db/seed.sql` solo si la base no tiene usuarios o si
     `SEED_DEMO=true`.

   El comando es idempotente: se puede repetir sobre la misma base sin duplicar
   filas ni recrear la configuración.

   **Coordinación:** las migraciones SQL de `db/migrations/` son
   responsabilidad de Adrián Méndez. La migración TypeORM de cobertura vive en
   `backend/src/database/migrations/` y se versiona con el código. No se debe
   ejecutar `db:setup` (destructivo) sobre Neon.

4. Verificar: los 4 usuarios demo existen y `GET /health` reporta
   `checks.database=up`.

---

## 2. Backend en Render

El archivo [`render.yaml`](../render.yaml) define el Blueprint:

| Campo | Valor |
|---|---|
| Root directory | `backend` |
| Build command | `npm ci && npm run build` |
| Start command | `node dist/main.js` |
| Health check | `/health` |
| Plan | free |

Variables que se configuran en el panel de Render:

| Variable | Origen | Nota |
|---|---|---|
| `NODE_ENV` | Blueprint | `production`. |
| `DATABASE_URL` | Neon | Secreto (`sync: false`). |
| `DB_SSL` | Blueprint | `true`. |
| `DB_SSL_REJECT_UNAUTHORIZED` | Blueprint | `true`. |
| `JWT_SECRET` | Render | `generateValue: true`; mínimo 32 caracteres. |
| `JWT_EXPIRES_IN` | Blueprint | `7d`. |
| `CUENTA_BANCARIA_KEY` | Render | `generateValue: true`. |
| `CORS_ORIGIN` | Panel | Dominio exacto de Vercel, sin barra final. |
| `STORAGE_DRIVER` | Blueprint | `cloudinary`. |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary | Secreto. |
| `CLOUDINARY_API_KEY` | Cloudinary | Secreto. |
| `CLOUDINARY_API_SECRET` | Cloudinary | Secreto. |
| `OTP_MOSTRAR_CODIGO` | Blueprint | `false`. |

> `main.ts` falla al arrancar en producción si `JWT_SECRET` tiene menos de 32
> caracteres. También advierte si `CORS_ORIGIN` sigue apuntando a localhost.

Comprobar:

```bash
curl -i https://<servicio>.onrender.com/health
# HTTP 200, {"status":"ok",...,"checks":{"database":"up"}}
```

---

## 3. Frontend en Vercel

1. Importar el repositorio en Vercel y seleccionar **Root Directory**:
   `frontend`.
2. Framework preset: **Angular**.
3. Build command: `npm run build`.
4. Output directory: `dist/frontend/browser`.
5. El archivo [`frontend/vercel.json`](../frontend/vercel.json) ya define:
   - `rewrites` de `/(.*)` a `/index.html` para que funcionen las rutas SPA
     (`/cliente/...`, `/supervisor/...`, `/admin/...`) al recargar;
   - el directorio de salida.
6. Ajustar `frontend/src/environments/environment.prod.ts` con la URL real de
   Render:

   ```ts
   export const environment = {
     production: true,
     apiUrl: 'https://<servicio>.onrender.com',
   };
   ```

   `angular.json` reemplaza `environment.ts` por `environment.prod.ts` en la
   configuración `production`, por lo que `ng build` usa esa URL y el desarrollo
   local sigue usando `localhost:3000`.

7. En Render, actualizar `CORS_ORIGIN` con el dominio final de Vercel
   (por ejemplo `https://arreglalo-ya.vercel.app`). HTTPS lo terminan Vercel y
   Render; no se guardan certificados en el repositorio.

**Estado:** desplegado en <https://arreglalo-ya.vercel.app> (proyecto
`arreglalo-ya`, dominio automático `arreglalo-ya.vercel.app`). El frontend
compilado apunta a `https://arreglalo-ya-api-n3ct.onrender.com` mediante
`environment.prod.ts`. En Render, `CORS_ORIGIN` quedó con el dominio de Vercel y
se verificó el preflight: `OPTIONS /auth/login` responde `204` con
`access-control-allow-origin: https://arreglalo-ya.vercel.app`.

El despliegue actual se hizo con `vercel deploy --prod` desde `frontend/`. La
cuenta de Vercel todavía no tiene conectado GitHub (exige un *Login Connection*),
así que los siguientes despliegues se hacen con el mismo comando o conectando el
repositorio desde el panel; `frontend/vercel.json` ya contiene la configuración
de build y las rutas SPA.

![C-17 Frontend en producción](evidencias/c17-produccion-vercel.jpeg)

*C-17 · Frontend en producción:* sesión de supervisor iniciada en Vercel y
`/supervisor/alertas-sin-ofertas` mostrando la alerta real de Neon (1 activa,
1471 minutos de espera) servida por la API de Render.

---

## 4. Cloudinary y documentos privados

1. Crear una cuenta/cloud en <https://cloudinary.com>.
2. Copiar `Cloud Name`, `API Key` y `API Secret` a Render.
3. `StorageService` elige el driver con `STORAGE_DRIVER=cloudinary`:
   - **Imágenes de solicitudes:** se suben como públicas y se devuelve
     `secure_url`.
   - **Documentos de verificación:** se suben con `type=private`; la base guarda
     una clave opaca (`cloudinary://private/...`) y nunca una URL pública.
4. La descarga sigue pasando por
   `GET /verificacion/:trabajadorId/documentos/:documentoId/archivo`, que valida
   JWT/rol y usa una **URL firmada de 300 segundos** para leer el archivo desde
   Cloudinary. Así el documento no es accesible sin sesión.
5. En desarrollo se mantiene `STORAGE_DRIVER=local`, con documentos en
   `backend/storage/private/documentos` (ignorado por `.gitignore`).

Prueba local del contrato sin Cloudinary:

```bash
cd backend
npm test -- src/storage
```

---

## 5. Migraciones y seed en el entorno desplegado

Ya descrito en la sección 1. El comando es idempotente y seguro:

```bash
cd backend
DATABASE_URL="..." npm run db:deploy
```

Para una demostración con datos demo en una base vacía, `db:deploy` carga el
seed automáticamente. Si la base ya tiene usuarios reales, el seed se omite
salvo `SEED_DEMO=true`.

Orden real que ejecuta el script sobre una base nueva:

1. `db/schema.sql` (esquema base).
2. `backend/database/2026-11-clientes-conflictivos.sql`.
3. `backend/database/alertas-sin-ofertas.sql`.
4. `backend/sql/devoluciones-parciales.sql`.
5. `db/migrations/NNN-*.sql` (Postgres).
6. Migración TypeORM `CoberturaGeografica1795747200000` (registrada en la
   tabla `migrations` de TypeORM).
7. `db/seed.sql` si la base no tiene usuarios.

Si se necesita revertir la migración de cobertura:

```bash
cd backend
DATABASE_URL="..." npm run migration:revert
```

---

## 6. Smoke test desde la URL pública

```bash
cd backend
SMOKE_BASE_URL=https://arreglalo-ya-api-n3ct.onrender.com npm run smoke:deploy
```

El script comprueba:

1. `GET /health` con base de datos arriba.
2. Login de las 4 cuentas demo.
3. Una operación de lectura por rol:
   - cliente: `GET /solicitudes/mias`;
   - trabajador: `GET /solicitudes/disponibles`;
   - supervisor: `GET /verificacion/bandeja`;
   - superadmin: `GET /admin/reportes`.

La salida no imprime tokens. Guardar la salida como evidencia del PR:

```bash
npm run smoke:deploy | Tee-Object -FilePath ../docs/evidencias/smoke-produccion.txt
```

Las capturas del navegador deben mostrar el panel de cada rol y la respuesta de
`/health`; se adjuntan al PR sin datos sensibles.

---

## 7. Render free se duerme: ping y túnel de respaldo

Antes de la defensa:

```powershell
# Despierta Render y ejecuta el smoke test de los 4 roles
.\scripts\predefensa.ps1 -BaseUrl https://<servicio>.onrender.com
```

Si el servicio no responde o la red bloquea el dominio:

```powershell
# Requiere cloudflared: winget install Cloudflare.cloudflared
.\scripts\tunnel.ps1 -Port 3000
```

El túnel abre una URL `https://xxxx.trycloudflare.com` hacia el backend local.
Como respaldo de la demo se puede:

1. levantar backend local con `npm run start:dev`;
2. abrir el túnel;
3. apuntar temporalmente `environment.prod.ts` a la URL del túnel y redesplegar
   el frontend, o ejecutar el frontend local con `npm start`.

El túnel es solo para la defensa; no reemplaza la configuración permanente de
producción.

---

## 8. Secretos y checklist de seguridad

- [x] `.env` y `.env.*` están en `.gitignore`; solo se versiona `.env.example`.
- [x] `render.yaml` usa `sync: false` para secretos y `generateValue: true` para
      JWT y clave bancaria.
- [x] `JWT_SECRET` se valida (≥ 32 caracteres) en producción.
- [x] CORS se configura con el dominio real de Vercel.
- [x] HTTPS lo terminan Vercel y Render; la API confía en el proxy para leer
      `X-Forwarded-*`.
- [x] Neon se conecta con SSL (`DB_SSL=true`).
- [x] Los documentos de verificación son privados y se leen con URL firmada.
- [x] `GET /health` comprueba la base de datos, no solo el proceso.

---

## 9. Evidencias para el PR

| Evidencia | Comando / captura |
|---|---|
| Build backend | `cd backend && npm run build` → `dist/main.js`. |
| Build frontend | `cd frontend && npm run build` → `dist/frontend/browser`. |
| Unitarias backend | `npm test` → 370/370 (46 archivos). |
| E2E backend | `npm run test:e2e` → 25/25 (5 archivos). |
| Unitarias frontend | `CI=true npm test` → 59/59 (16 archivos). |
| Base local | `npm run db:deploy` → usuarios=4, zonas=3, solicitudes=3 y migración de cobertura aplicada. |
| Health producción | `curl https://arreglalo-ya-api-n3ct.onrender.com/health` → HTTP 200, `status=ok`, `database=up`. |
| Smoke 4 roles | salida de `SMOKE_BASE_URL=https://arreglalo-ya-api-n3ct.onrender.com npm run smoke:deploy`. |
| Frontend producción | <https://arreglalo-ya.vercel.app> → login de supervisor y alertas con datos de Neon ([C-17](evidencias/c17-produccion-vercel.jpeg)). |
| Capturas | paneles de cliente, trabajador, supervisor y superadmin + `/health`. |

> Si el PR se abre antes de contar con las credenciales de Vercel, Render,
> Neon y Cloudinary, los enlaces de producción quedan como placeholder y se
> completan al ejecutar los pasos de este documento.
