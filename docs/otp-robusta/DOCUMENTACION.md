# OTP robusta — Documentación de la implementación

**Proyecto:** Arréglalo Ya (Angular + NestJS + PostgreSQL + TypeORM)  
**Autor:** Samuel Nostas  
**Rama:** `feature/samuel-nostas-otp`  
**Base:** `main` @ `625facc`  
**Commit de implementación:** `4556dd0`  
**Fecha:** 8 de diciembre de 2026

---

## 1. Resumen

Se implementó la lógica interna real de un OTP de 6 dígitos para el registro de usuarios. El canal SMS
sigue simulado porque el proyecto no integra un proveedor externo, pero el ciclo completo es real:

- generación criptográfica del código;
- expiración a los 5 minutos;
- máximo 3 intentos por código;
- un solo código vigente por teléfono;
- invalidación inmediata del código anterior;
- registro de cada envío (teléfono, fecha, resultado y canal);
- visibilidad del código solo en desarrollo/demo, nunca en producción.

### Resultados

| Suite | Archivos | Casos | Resultado |
|---|---|---|---|
| Backend · unitarias | 36 | 266 | ✅ 266/266 |
| Backend · e2e | 5 | 25 | ✅ 25/25 |
| Frontend · unitarias | 13 | 41 | ✅ 41/41 |
| Backend · build | — | — | ✅ |
| Frontend · build | — | — | ✅ |

---

## 2. Requerimiento y solución

| Requisito | Solución |
|---|---|
| Código de 6 dígitos | `crypto.randomInt(0, 1_000_000)` + `padStart(6, '0')` |
| Expiración 5 minutos | `EXPIRACION_MS = 5 * 60 * 1000` |
| Máximo 3 intentos | `MAX_INTENTOS = 3`; al tercero se invalida el código |
| Almacenamiento por teléfono | `Map<string, CodigoVerificacion>` en memoria |
| Invalidar el anterior | `this.codigos.delete(telefono)` antes de guardar el nuevo |
| Registro de envíos | `EnvioOtp[]` con teléfono, fecha, resultado y canal |
| Código solo en demo/dev | `debeMostrarCodigoOtp()`; producción siempre devuelve `false` |
| Pruebas | unitarias, e2e y flujo real contra la API |

---

## 3. Cambios técnicos

### 3.1 Archivos

| Archivo | Tipo | Cambio |
|---|---|---|
| `backend/src/auth/otp-visibility.ts` | Nuevo | Regla única de visibilidad |
| `backend/src/auth/otp-visibility.spec.ts` | Nuevo | Pruebas por entorno |
| `backend/src/auth/sms-verification.service.ts` | Modificado | 5 min, 3 intentos, invalidación y auditoría |
| `backend/src/auth/sms-verification.service.spec.ts` | Modificado | Pruebas del ciclo completo |
| `backend/src/auth/auth.service.ts` | Modificado | Expone código/motivo solo en demo/dev |
| `backend/src/auth/auth.service.spec.ts` | Modificado | Pruebas de desarrollo y producción |
| `backend/src/auth/interfaces/solicitar-codigo-response.interface.ts` | Modificado | Campo `motivo_desarrollo` |
| `backend/.env.example` | Modificado | `NODE_ENV` y `OTP_MOSTRAR_CODIGO` |

### 3.2 Regla de visibilidad

```ts
export function debeMostrarCodigoOtp(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  const entorno = (env.NODE_ENV ?? '').trim().toLowerCase();

  // En producción NUNCA se muestra, aunque el flag esté activo.
  if (entorno === 'production') {
    return false;
  }

  const flagActivo =
    (env.OTP_MOSTRAR_CODIGO ?? '').trim().toLowerCase() === 'true';

  return entorno === 'development' || entorno === 'demo' || flagActivo;
}
```

### 3.3 Servicio OTP

```ts
const EXPIRACION_MS = 5 * 60 * 1000;
const MAX_INTENTOS = 3;

generarCodigo(telefono: string) {
  const ahora = Date.now();
  this.limpiarExpirados(ahora);

  // Un solo código vigente por teléfono.
  this.codigos.delete(telefono);

  const codigo = this.generarCodigoAleatorio();
  this.codigos.set(telefono, {
    codigo,
    expiraEn: ahora + EXPIRACION_MS,
    intentos: 0,
    creadoEn: ahora,
  });

  this.registrarEnvio(telefono, ahora, 'ENVIADO');
  this.logger.log(
    debeMostrarCodigoOtp()
      ? `OTP simulado enviado a ${telefono}: ${codigo} (vence en 5 min)`
      : `OTP simulado enviado a ${telefono} (vence en 5 min)`,
  );

  return { codigo, expiraEnSegundos: EXPIRACION_MS / 1000 };
}
```

La validación comprueba existencia, expiración, intentos y coincidencia. Si el código es correcto se
consume; si es incorrecto se incrementa el contador y al tercer fallo se invalida.

### 3.4 Respuesta

```json
{
  "mensaje": "Código de verificación generado",
  "expira_en_segundos": 300,
  "codigo_desarrollo": "722719",
  "motivo_desarrollo": "Canal SMS simulado: el código se muestra solo en entorno demo/desarrollo."
}
```

En producción:

```json
{
  "mensaje": "Código de verificación generado",
  "expira_en_segundos": 300
}
```

---

## 4. Seguridad

| Riesgo | Control |
|---|---|
| Fuga en producción | `production` siempre devuelve `false`, incluso con el flag |
| Fuerza bruta | 3 intentos por código |
| Reutilización | El código se elimina al validarse |
| Código viejo | Se borra al pedir uno nuevo |
| Código eterno | Expiración de 5 minutos |
| Fuga por logs | El código solo se registra en dev/demo |
| Configuración ambigua | `NODE_ENV` explícito y `OTP_MOSTRAR_CODIGO` |

### Limitaciones

- Los códigos viven en memoria: se pierden al reiniciar y no se comparten entre instancias.
- No hay rate limiting; se recomienda en el gateway.
- El SMS es simulado; en producción se integraría un proveedor.
- El registro de envíos está en memoria y logs; se puede persistir en una tabla.

---

## 5. Manual de instalación y configuración (5.13)

### 5.1 Requisitos

| Componente | Versión |
|---|---|
| Node.js | 24.20.0 |
| npm | 12.2.3 |
| PostgreSQL | 19.0 |
| NestJS | 12.0.1 |
| Angular | 22.2 |
| TypeORM | 1.1.2 |
| TypeScript | 6.0.2 |

### 5.2 Obtener el código

```bash
git clone https://github.com/armreyes-ucb/arreglalo-ya.git
cd arreglalo-ya
git fetch origin
git switch -c feature/samuel-nostas-otp origin/main
git rev-parse origin/main   # 625facc
```

### 5.3 Base de datos

La aplicación usa PostgreSQL con el esquema de 17 tablas del equipo. Restaura el dump/seed del equipo o
ejecuta los scripts de base disponibles. La base local usada fue `arreglalo_ya_db`.

> `backend/seed-demo.sql` está desactualizado: usa `email` y `rol`, columnas que no existen en el esquema
> actual (`usuario` usa `telefono` y `roles text[]`). No lo ejecutes tal cual.

### 5.4 Variables de entorno

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=...
DB_DATABASE=arreglalo_ya_db
JWT_SECRET=...
JWT_EXPIRES_IN=7d
PORT=3000
NODE_ENV=development
OTP_MOSTRAR_CODIGO=false
```

No se versiona `.env`.

### 5.5 Ejecución

```bash
cd backend
npm ci
npm run start:dev        # http://localhost:3000

cd ../frontend
npm ci
npm start                # http://localhost:4200
```

### 5.6 Pruebas

```bash
cd backend
npm test                 # 266 unitarias
npm run build
npm run test:e2e         # 25 e2e (requiere base demo)

cd ../frontend
npm test                 # 41 unitarias
npm run build
```

### 5.7 Demostración del OTP

1. Configura `NODE_ENV=development` (o `OTP_MOSTRAR_CODIGO=true`).
2. Abre `http://localhost:4200/registro`.
3. Completa los datos y solicita el código.
4. En desarrollo se muestra el código de 6 dígitos; en producción no.
5. Ingresa el código y confirma; el usuario se crea en PostgreSQL.

### 5.8 Problemas comunes

| Síntoma | Solución |
|---|---|
| No aparece el código | Define `NODE_ENV=development` o `OTP_MOSTRAR_CODIGO=true` |
| Aparece el código en producción | Verifica `NODE_ENV=production`; la regla lo oculta siempre |
| “El código expiró” | Pasaron 5 minutos; solicita uno nuevo |
| “Máximo de intentos” | Tres fallos; solicita un nuevo código |
| Los e2e fallan en login | Faltan las cuentas demo o el perfil del trabajador |
| Error de conexión | Verifica PostgreSQL y las variables `DB_*` |

---

## 6. Aporte a interfaces (5.11)

La pantalla **Crear cuenta** tiene dos pasos:

1. **Datos:** nombre, teléfono, contraseña y aceptación de términos.
2. **Código:** entrada de 6 dígitos y confirmación.

En desarrollo se muestra un aviso con el código; en producción no. Los errores del backend se muestran
en la pantalla: código incorrecto, expirado, máximo de intentos, teléfono ya registrado.

La interfaz consume:

```http
POST /auth/solicitar-codigo   { "telefono": "..." }
POST /auth/registro            { "nombre_completo", "telefono", "password",
                                "acepto_terminos", "codigo" }
```

No fue necesario modificar `frontend/src/app/core/models.ts`; la respuesta adicional
(`motivo_desarrollo`) es ignorada por Angular y el campo `codigo_desarrollo` ya existía.

---

## 7. Justificación del SMS simulado (5.4 / 5.12)

El canal SMS es externo y se mantiene simulado porque no hay proveedor ni credenciales. La simulación
no reemplaza la lógica: el código se genera, expira, se invalida y se valida con reglas reales. Solo se
simula la entrega.

| Aspecto | Real | Simulado |
|---|---|---|
| Generación, expiración, intentos, invalidación | ✅ | — |
| Auditoría de envíos | ✅ | — |
| Entrega del SMS | — | ✅ |
| Exposición en producción | ✅ se oculta | — |

Para producción se propone: interfaz `ProveedorSms`, adaptador Twilio/AWS SNS, código hasheado en Redis
con TTL, rate limiting y persistencia del registro de envíos.

---

## 8. Contribución individual (5.15)

| Integrante | Funcionalidades | Commits / PR | Evidencias |
|---|---|---|---|
| **Samuel Nostas** | OTP robusta: 6 dígitos, 5 min, 3 intentos, invalidación, auditoría, visibilidad demo/dev y pruebas | `4556dd0` · rama `feature/samuel-nostas-otp` · PR pendiente | 266 + 25 + 41 pruebas, builds OK, PDF y JSON de evidencias |

**Enlace para abrir el PR:**
`https://github.com/armreyes-ucb/arreglalo-ya/pull/new/feature/samuel-nostas-otp`

---

## 9. Evidencias

- `docs/otp-robusta/evidencias/otp-dev.json`
- `docs/otp-robusta/evidencias/otp-produccion.json`
- `docs/otp-robusta/evidencias/otp-flujo.json`
- `docs/otp-robusta/evidencias/backend-unit.txt`
- `docs/otp-robusta/evidencias/backend-e2e.txt`
- `docs/otp-robusta/evidencias/frontend-unit.txt`
- `docs/otp-robusta/OTP-Robusta-Samuel-Nostas.pdf`
