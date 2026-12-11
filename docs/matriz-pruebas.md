# Matriz de casos de prueba — Arréglalo Ya

Evidencia de ejecución de pruebas del sistema. Complementa las pruebas unitarias
(`npm test` en backend y frontend) con casos funcionales sobre la API real y la
interfaz en el navegador.

- **Responsable:** Armando Reyes (`armreyes-ucb`)
- **Base:** `main` @ `b8d5cc2`
- **Fecha de ejecución:** 11 de diciembre de 2026
- **Entorno:** PostgreSQL local (16 tablas), backend NestJS en `:3000`, frontend Angular en `:4200`
- **Datos:** usuarios demo cargados (cliente, trabajador, supervisor, superadmin)

## 1. Resumen de ejecución

| Suite | Comando | Archivos | Casos | Resultado |
|---|---|---|---|---|
| Unitarias backend | `npm test` | 46 | 370 | ✅ 370/370 |
| Unitarias frontend | `ng test --watch=false` | 16 | 59 | ✅ 59/59 |
| **Integración e2e (API real)** | `npm run test:e2e` | 5 | 25 | ✅ 25/25 |
| Funcionales en navegador | manual con Playwright | — | 5 flujos | ✅ con hallazgos documentados |

Salida de la última ejecución e2e:

```
Test Files  5 passed (5)
     Tests  25 passed (25)
  Duration  14.69s
```

## 2. Casos automatizados (CP-01 … CP-24)

Ejecutables con `npm run test:e2e` en `backend/`. Archivos en `backend/test/`.

| ID | Tipo | Módulo | Caso | Resultado esperado | Obtenido | Archivo |
|---|---|---|---|---|---|---|
| CP-01 | Feliz | Sistema | El servicio responde en `/` | 200 | 200 | `flujo-auth` |
| CP-02 | Feliz | Auth | Login con credenciales válidas | 200/201 + `access_token` | 200 + token | `flujo-auth` |
| CP-03 | Error | Auth | Login con contraseña incorrecta | 401 | 401 | `flujo-auth` |
| CP-04 | Error | Auth | Login sin teléfono | 400 | 400 | `flujo-auth` |
| CP-05 | Error | Auth | Login con campo no permitido | 400 | 400 | `flujo-auth` |
| CP-06 | Permisos | Reputación | Resumen sin token | 401 | 401 | `flujo-permisos` |
| CP-07 | Permisos | Reputación | Cliente pide resumen de trabajador | 403 | 403 | `flujo-permisos` |
| CP-08 | Feliz | Reputación | Trabajador pide su resumen | 200 + `promedio` | 200 | `flujo-permisos` |
| CP-09 | Permisos | Admin | Cliente entra a `/admin/reportes` | 403 | 403 | `flujo-permisos` |
| CP-10 | Permisos | Verificación | Cliente lista bandeja | 403 | 403 | `flujo-permisos` |
| CP-11 | Permisos | Auth | Token con formato inválido | 401 | 401 | `flujo-permisos` |
| CP-12 | Feliz | Solicitudes | Cliente lista sus solicitudes | 200 + array | 200 | `flujo-solicitud` |
| CP-13 | Feliz | Solicitudes | Trabajador ve disponibles | 200 + array | 200 | `flujo-solicitud` |
| CP-14 | Feliz | Solicitudes | Trabajador ve sus ofertas | 200 + array | 200 | `flujo-solicitud` |
| CP-15 | Error | Solicitudes | Crear solicitud vacía | 400 | 400 | `flujo-solicitud` |
| CP-16 | Error | Solicitudes | Solicitud inexistente | 404 | 404 | `flujo-solicitud` |
| CP-17 | Permisos | Solicitudes | Listado sin token | 401 | 401 | `flujo-solicitud` |
| CP-18 | Feliz | Calificaciones | Resumen del trabajador | 200 + `promedio` | 200 | `flujo-calificacion` |
| CP-19 | Feliz | Calificaciones | Promedio en rango 0–5 | número válido | 5 | `flujo-calificacion` |
| CP-20 | Feliz | Calificaciones | Calificaciones recibidas | 200 + array | 200 | `flujo-calificacion` |
| CP-21 | Permisos | Calificaciones | Calificar sin token | 401 | 401 | `flujo-calificacion` |
| CP-22 | Error | Calificaciones | Estrellas fuera de rango (9) | 400 | 400 | `flujo-calificacion` |
| CP-23 | Error | Calificaciones | Calificar solicitud inexistente | 400/403/404 | 404 | `flujo-calificacion` |
| CP-24 | Permisos | Calificaciones | Cliente pide resumen propio | 403 | 403 | `flujo-calificacion` |

Nota: `backend/test/e2e-utils.ts` replica el `ValidationPipe` global de `main.ts`
(`whitelist`, `forbidNonWhitelisted`, `transform`), de modo que las validaciones
de DTO se prueban igual que en producción.

## 3. Casos funcionales en navegador (CP-25 … CP-30)

Ejecutados sobre la interfaz real con `http://localhost:4200`, con sesión de cada rol.

| ID | Tipo | Rol | Caso | Resultado esperado | Obtenido | Estado |
|---|---|---|---|---|---|---|
| CP-25 | Permisos | Anónimo | Abrir `/mi-cuenta` sin sesión | Redirige a login | `/login?volver=%2Fmi-cuenta` | ✅ |
| CP-26 | Permisos | Anónimo | Abrir `/admin` sin sesión | Redirige a login | `/login` | ✅ |
| CP-27 | Feliz | Cliente | Recorrer panel, publicar, mis solicitudes, buscar, detalle y seguimiento | Sin errores HTTP ni pantallas en blanco | 0 respuestas 4xx/5xx | ✅ |
| CP-28 | Feliz | Trabajador | Panel, trabajos, ofertas, calificaciones, perfil, verificación, pausa | Datos reales del perfil | Promedio 5.0, 1 oferta elegida, nivel 2 | ✅ |
| CP-29 | Feliz | Supervisor | Panel, verificaciones, reclamos, sanciones, conflictivos, devoluciones | Estados vacíos correctos | 0 expedientes, mensajes claros | ✅ |
| CP-30 | Feliz | Superadmin | Panel, supervisores, zonas, configuración, reportes | Datos calculados reales | Total 5, urgentes 2, con trabajador 2 | ✅ |

## 4. Cómo reproducir

```bash
# 1. Base de datos con datos demo
#    (ver README raíz y db/seed.sql)

# 2. Backend
cd backend
npm ci
npm run test        # unitarias: 370
npm run test:e2e    # integración: 25

# 3. Frontend
cd ../frontend
npm ci
npm test            # unitarias: 59
npm start           # http://localhost:4200
```

Los e2e usan las cuentas demo. Se pueden sobreescribir sin editar código:

```bash
E2E_CLIENTE=7225028655 E2E_TRABAJADOR=7154344274 E2E_PASSWORD=... npm run test:e2e
```

## 5. Hallazgos abiertos

Se detallan en `docs/auditoria-funcionalidad.md`. Ninguno impide la ejecución de
la suite; los de severidad P2 afectan a la presentación de funcionalidades
simuladas y se corrigen en el PR del dueño de cada pantalla.
