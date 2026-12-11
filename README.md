# Arréglalo Ya

Plataforma web que conecta **clientes** con **trabajadores técnicos** (plomería,
albañilería, electricidad y electrodomésticos) en Cochabamba, con verificación de
trabajadores, pago inicial del 25 %, saldo contra entrega, reputación y
supervisión de reclamos.

- **Backend:** NestJS 12 + TypeORM 1.1 + PostgreSQL
- **Frontend:** Angular 22 (standalone) + Vitest
- **Repositorio:** <https://github.com/armreyes-ucb/arreglalo-ya>

---

## 1. Requisitos

| Herramienta | Versión recomendada | Notas |
|---|---|---|
| Node.js | 22 LTS o superior | Probado con Node 26. `db:setup` usa `process.loadEnvFile` (Node ≥ 20.6). |
| npm | 10 o superior | Probado con npm 12. |
| PostgreSQL | 14 o superior | Probado con PostgreSQL 19. |
| Git | cualquiera reciente | Para clonar y crear ramas. |

No se necesita Docker. El proyecto usa una base local de PostgreSQL.

---

## 2. Estructura del repositorio

```
arreglalo-ya/
├── backend/            API REST NestJS (16 tablas, reglas de negocio y e2e)
│   ├── src/
│   ├── test/           Pruebas e2e (25 casos)
│   ├── scripts/        db-setup.mjs (npm run db:setup)
│   └── .env.example
├── frontend/           Aplicación Angular de 4 roles
│   └── .env.example    (referencia: Angular no carga .env)
├── db/
│   ├── schema.sql      Esquema reproducible (16 tablas)
│   ├── seed.sql        Datos demo idempotentes
│   └── migrations/     Convención de migraciones numeradas
├── docs/
│   ├── 5.5-modelo-negocio.md
│   ├── 5.6-requerimientos.md
│   ├── 5.8-base-datos.md
│   ├── 5.11-interfaces-funcionalidades.md
│   ├── despliegue-produccion.md
│   ├── auditoria-funcionalidad.md
│   └── matriz-pruebas.md
├── scripts/            predefensa.ps1 y tunnel.ps1 (respaldo de demo)
├── render.yaml         Blueprint del backend en Render
└── README.md
```

---

## 3. Instalación de dependencias

```bash
git clone https://github.com/armreyes-ucb/arreglalo-ya.git
cd arreglalo-ya/backend
npm ci

cd ../frontend
npm ci
```

---

## 4. Crear la base de datos y cargar datos demo

### Opción A — Automática (recomendada)

1. Copia el archivo de variables de entorno:

   ```bash
   cd backend
   cp .env.example .env          # Linux / macOS
   Copy-Item .env.example .env   # Windows PowerShell
   ```

2. Edita `backend/.env` con tus credenciales de PostgreSQL (`DB_HOST`,
   `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`). Usa una contraseña
   local cualquiera; no subas `.env` al repositorio.

3. Ejecuta:

   ```bash
   npm run db:setup
   ```

   El script:
   - crea la base `arreglalo_ya_db` si no existe,
   - aplica `db/schema.sql` (16 tablas, tipos, PK, FK, índices),
   - aplica `db/seed.sql` (4 cuentas demo, zonas y datos de los e2e).

   Es **repetible**: deja siempre el mismo estado demo. **Atención:**
   `schema.sql` elimina y recrea las tablas del proyecto, así que no ejecutes
   `db:setup` sobre una base con datos que quieras conservar.

### Opción B — Manual con `psql`

```bash
createdb -h localhost -U postgres arreglalo_ya_db
psql -h localhost -U postgres -d arreglalo_ya_db -f db/schema.sql
psql -h localhost -U postgres -d arreglalo_ya_db -f db/seed.sql
```

> En PowerShell, si `createdb`/`psql` no están en el `PATH`, usa la ruta
> completa, por ejemplo
> `"C:\Program Files\PostgreSQL\19\bin\psql.exe"`.

---

## 5. Variables de entorno

### Backend (`backend/.env`)

| Variable | Obligatoria | Descripción |
|---|---|---|
| `DB_HOST` | sí | Host de PostgreSQL (por defecto `localhost`). |
| `DB_PORT` | sí | Puerto (por defecto `5432`). |
| `DB_USERNAME` | sí | Usuario de PostgreSQL. |
| `DB_PASSWORD` | sí | Contraseña del usuario. |
| `DB_DATABASE` | sí | Nombre de la base (`arreglalo_ya_db`). |
| `DATABASE_URL` | producción | Cadena de Neon; tiene prioridad sobre `DB_*`. |
| `DB_SSL` | producción | `true` para conectar a Neon con SSL. |
| `DB_SSL_REJECT_UNAUTHORIZED` | no | `true` por defecto; `false` solo si el proveedor lo exige. |
| `JWT_SECRET` | sí | Clave larga y aleatoria (mínimo 32 caracteres en producción). |
| `JWT_EXPIRES_IN` | no | Vigencia del token (por defecto `7d`). |
| `PORT` | no | Puerto del API (por defecto `3000`). |
| `NODE_ENV` | no | `development` / `demo` / `production`. |
| `CORS_ORIGIN` | no | Orígenes permitidos, separados por comas. |
| `OTP_MOSTRAR_CODIGO` | no | Muestra el OTP en desarrollo. Nunca en producción. |
| `CUENTA_BANCARIA_KEY` | no | Clave AES-256-GCM para cuentas bancarias; si falta se deriva de `JWT_SECRET`. |
| `STORAGE_DRIVER` | no | `local` (desarrollo) o `cloudinary` (producción). |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | producción | Credenciales de Cloudinary; solo en el hosting. |
| `UPLOADS_DIR`, `DOCUMENTOS_DIR` | no | Rutas de almacenamiento local. |
| `CONFIGURACION_ARCHIVO` | no | Archivo JSON de parámetros de plataforma. |
| `OBSERVE_APP_KEY` / `OBSERVE_APP_SECRET` | no | Telemetría NestJS Observe. |

El archivo completo y comentado está en `backend/.env.example`.

### Frontend (`frontend/.env.example`)

Angular **no** carga `.env` de forma nativa. La URL del API está definida en
`frontend/src/app/core/api.ts`:

```ts
export const API_URL = 'http://localhost:3000';
```

`frontend/.env.example` se incluye solo como referencia. Para apuntar a otro
backend, cambia `API_URL` en ese archivo TypeScript.

---

## 6. Correr el proyecto

Abre dos terminales.

**Backend** (API en `http://localhost:3000`):

```bash
cd backend
npm run start:dev
```

**Frontend** (app en `http://localhost:4200`):

```bash
cd frontend
npm start
```

El backend debe estar arriba antes de usar la interfaz, porque Angular consume
la API real.

---

## 7. Cuentas demo

Todas usan la contraseña **`Demo-Arr3glo-2026!`**.

| Rol | Teléfono | Uso principal |
|---|---|---|
| Cliente | `7225028655` | Publicar solicitudes, elegir ofertas, pagar, calificar |
| Trabajador | `7154344274` | Ver trabajos, ofertar, cerrar trabajos, responder |
| Supervisor | `7302147771` | Verificaciones, reclamos, sanciones, devoluciones |
| Superadmin | `7854100849` | Supervisores, zonas, configuración y reportes |

> El trabajador demo tiene únicamente el rol `TRABAJADOR` para que el login
> devuelva `rol_activo = TRABAJADOR` (el sistema prioriza `CLIENTE` cuando
> ambos roles están presentes).

Datos demo incluidos: 3 zonas, perfil de trabajador verificado (nivel 2,
promedio 5.00), 3 solicitudes (`PUBLICADA`, `CON_OFERTAS`, `FINALIZADA`),
1 oferta, historial de estados, 1 pago con transferencia completada y
1 calificación de 5 estrellas.

---

## 8. Pruebas

```bash
# Backend
cd backend
npm run test        # unitarias
npm run test:e2e    # integración contra PostgreSQL real

# Frontend
cd ../frontend
npm test
```

Resultados medidos en la validación de este repositorio (base vacía + seed), 11 de diciembre de 2026:

| Suite | Comando | Resultado |
|---|---|---|
| Backend unitarias | `npm test` | **370/370** (46 archivos) |
| Backend e2e | `npm run test:e2e` | **25/25** (5 archivos) |
| Frontend unitarias | `ng test --watch=false` | **59/59** (16 archivos) |
| Backend build | `npm run build` | OK (`dist/main.js`) |
| Frontend build | `npm run build` | OK (`dist/frontend/browser`) |

Los e2e usan las cuentas demo y se pueden sobreescribir sin editar código:

```bash
E2E_CLIENTE=7225028655 E2E_TRABAJADOR=7154344274 E2E_PASSWORD=... npm run test:e2e
```

---

## 9. Migraciones de base de datos

`db/schema.sql` es la **línea base** del esquema. Todo cambio posterior debe
entrar como una migración numerada en `db/migrations/` (por ejemplo
`001-agregar-campo-x.sql`). El responsable de las migraciones es **Adrián
Méndez**; los cambios de esquema se coordinan con **Sebastián** y **Luis**.
Ver [`db/migrations/README.md`](db/migrations/README.md).

---

## 10. Solución de problemas

| Síntoma | Causa probable | Solución |
|---|---|---|
| `ECONNREFUSED` al iniciar el backend | PostgreSQL no está corriendo o el puerto/host es incorrecto | Inicia el servicio de PostgreSQL y revisa `DB_HOST`/`DB_PORT`. |
| `password authentication failed` | `DB_PASSWORD` incorrecta | Corrige `backend/.env` o crea un usuario/contraseña local. |
| `database "arreglalo_ya_db" does not exist` | No se ejecutó el setup | Ejecuta `npm run db:setup`. |
| `column ... is of type ... but expression is of type text[]` | Se cargó un `seed.sql` antiguo | Usa el `db/seed.sql` actual del repositorio y vuelve a ejecutar `npm run db:setup`. |
| El login demo devuelve 401 | La base no tiene el seed o la contraseña es distinta | Reejecuta `npm run db:setup` y usa `Demo-Arr3glo-2026!`. |
| El login demo devuelve 401 tras varios intentos | Bloqueo temporal por 5 intentos fallidos (15 min) | Espera 15 minutos o reejecuta el seed, que reinicia los contadores. |
| `uuid-ossp` no se puede crear | El usuario no tiene permisos de extensión | Usa un usuario administrador o instala la extensión una vez como superusuario. |
| El frontend no conecta | El backend no está en la URL configurada | Inicia el backend o revisa `src/environments/environment.ts` / `environment.prod.ts`. |
| `ng test` queda en modo watch | Ejecución interactiva | Define `CI=true` (por ejemplo `CI=true npm test`). |
| `npm ci` bloquea scripts de instalación | Política de scripts de npm | Aprueba los paquetes indicados (`bcrypt`, `esbuild`, etc.) con `npm install-scripts approve <paquete>`. |

---

## 11. Documentación

- [5.5 Modelo de negocio](docs/5.5-modelo-negocio.md)
- [5.6 Requerimientos](docs/5.6-requerimientos.md)
- [5.8 Base de datos](docs/5.8-base-datos.md)
- [5.11 Interfaces y funcionalidades](docs/5.11-interfaces-funcionalidades.md)
- [Despliegue en producción](docs/despliegue-produccion.md)
- [Auditoría de funcionalidad](docs/auditoria-funcionalidad.md)
- [Matriz de pruebas](docs/matriz-pruebas.md)
- [Contribuciones 5.15](docs/5.15-contribuciones.md)

---

## 12. Despliegue en producción

La guía completa está en
[`docs/despliegue-produccion.md`](docs/despliegue-produccion.md). Resumen:

| Componente | Servicio | Configuración |
|---|---|---|
| Frontend | Vercel | Root `frontend`, `vercel.json` con rewrite SPA y `environment.prod.ts`. |
| Backend | Render | `render.yaml`: build `npm ci && npm run build`, start `node dist/main.js`, health `/health`. |
| Base de datos | Neon | `DATABASE_URL` + `DB_SSL=true`; migraciones/seed con `npm run db:deploy`. |
| Archivos | Cloudinary | `STORAGE_DRIVER=cloudinary`; documentos privados con URL firmada. |

Antes de la defensa:

```powershell
.\scripts\predefensa.ps1 -BaseUrl https://<servicio>.onrender.com
# Respaldo si Render free está dormido:
.\scripts\tunnel.ps1 -Port 3000
```

Los secretos se configuran solo en Vercel/Render; no se versionan. `npm run
db:deploy` es idempotente y no borra datos existentes.
