# Transferencia al trabajador — Documentación de la implementación

**Proyecto:** Arréglalo Ya (Angular + NestJS + PostgreSQL + TypeORM)  
**Autor:** Sebastián Mejía  
**Rama:** `feature/sebastian-mejia-transferencia`  
**Base:** `main` @ `f3eb78c`  
**Fecha:** 9 de diciembre de 2026

---

## 1. Resumen

Se reemplazó la transferencia simulada del 25 % al trabajador por un registro con
lógica de negocio real. La **operación bancaria externa sigue simulada** (no se
integra un proveedor de pagos), pero el sistema ya se comporta como si la
transferencia existiera:

- desglose explícito de **monto bruto, comisión y monto neto**;
- máquina de estados `PENDIENTE → EN_PROCESO → COMPLETADA / FALLIDA`;
- una sola transferencia por pago, sin duplicados;
- referencia/comprobante asociado al pago;
- trazabilidad de quién ejecutó la operación, cuándo y con qué resultado;
- estado y desglose visibles en la pantalla de seguimiento.

Con esto se corrige el hallazgo **H-02** de la auditoría funcional: la interfaz
ya no presenta la transferencia como una simulación y el backend deja de exponer
el modelo `TransferenciaSimulada` con `simulada: true`.

### Resultados de la verificación

| Suite | Archivos | Casos | Resultado |
|---|---|---|---|
| Backend · unitarias | 36 | 273 | ✅ 273/273 |
| Frontend · unitarias | 13 | 42 | ✅ 42/42 |
| Backend · build | — | — | ✅ |
| Frontend · build | — | — | ✅ |
| Backend · e2e | 5 | 25 | ✅ 25/25 (entorno temporal) |

---

## 2. Requerimiento y solución

| Requisito | Solución implementada |
|---|---|
| Comisión desde `ConfiguracionService` | Se lee `comision_pct` al crear la transferencia y se guarda en `comision_pct`. Los montos usan la comisión ya congelada en el pago (CP35); si el pago no trae una comisión válida, se recalcula con `comision_pct / pago_inicial_pct`. |
| Desglose bruto / comisión / neto | El registro guarda `monto_bruto`, `comision`, `comision_pct` y `monto_neto`; la UI los muestra por separado. |
| Estados y transiciones válidas | `PENDIENTE → EN_PROCESO → COMPLETADA` o `FALLIDA`. Las transiciones inválidas responden `400`. `COMPLETADA` y `FALLIDA` son terminales. |
| Una transferencia por pago | El registro vive dentro del pago y se reutiliza si ya existe. Las transiciones usan bloqueo pesimista (`pessimistic_write`). |
| Comprobante o referencia | Se genera una referencia `TRF-...` y se expone en `transferencia.referencia` y en `pago.comprobante_transferencia`. |
| Trazabilidad | Cada cambio agrega un evento con estado, fecha, usuario y resultado. Además se guardan `ejecutado_por`, `ejecutado_en`, `resultado` y `motivo_fallo`. |
| UI sin textos de simulación | `seguimiento.ts` muestra estado, desglose, referencia, ejecutor y fecha; se eliminó «Transferencia simulada». |
| Migraciones | **No se agregaron columnas ni tablas.** Se usa la columna existente `pago.comprobante_transferencia` (ver §3.1). |

---

## 3. Cambios técnicos

### 3.1 Archivos

| Archivo | Tipo | Cambio |
|---|---|---|
| `backend/src/common/enums/estado-transferencia.enum.ts` | Nuevo | Estados `PENDIENTE`, `EN_PROCESO`, `COMPLETADA`, `FALLIDA`. |
| `backend/src/pagos/interfaces/transferencia.interface.ts` | Nuevo | Tipos públicos `TransferenciaPublica` y `EventoTransferencia`. |
| `backend/src/pagos/utils/transferencia.ts` | Nuevo | Persistencia JSON, lectura de registros antiguos, desglose, referencia y eventos. |
| `backend/src/pagos/dto/actualizar-transferencia.dto.ts` | Nuevo | Validación de `estado`, `motivo` y `referencia`. |
| `backend/src/pagos/pagos.service.ts` | Modificado | Creación, transiciones, idempotencia, control de acceso y ejecución automática. |
| `backend/src/pagos/pagos.controller.ts` | Modificado | `GET/POST/PATCH /pagos/:id/transferencia` con guards y roles. |
| `backend/src/pagos/interfaces/pago-publico.interface.ts` | Modificado | Expone `transferencia` en la representación pública del pago. |
| `backend/src/common/mappers/pago-publico.mapper.ts` | Modificado | Convierte el registro persistido y expone una referencia legible. |
| `backend/src/pagos/interfaces/resolucion-pago-final.interface.ts` | Modificado | Usa `TransferenciaPublica` en lugar de `TransferenciaSimulada`. |
| `backend/src/solicitudes/interfaces/resolucion-cancelacion.interface.ts` | Modificado | Usa `TransferenciaPublica`. |
| `backend/src/solicitudes/solicitudes.service.ts` | Modificado | La cancelación con menos de 2 horas registra la transferencia por el flujo real. |
| `backend/src/pagos/pagos.service.spec.ts` | Modificado | Pruebas de desglose, comisión, idempotencia, transición inválida, fallo y compatibilidad. |
| `backend/src/solicitudes/solicitudes.service.spec.ts` | Modificado | Ajuste del mock y del resultado esperado. |
| `frontend/src/app/core/models.ts` | Modificado | `EstadoTransferencia`, `Transferencia`, `EventoTransferencia` y actualización de `Pago`. |
| `frontend/src/app/core/catalogos.ts` | Modificado | Etiquetas y tonos de los estados de transferencia. |
| `frontend/src/app/core/pagos.service.ts` | Modificado | Consulta `GET /pagos/:id/transferencia`. |
| `frontend/src/app/features/seguimiento/seguimiento.ts` | Modificado | Tarjeta de transferencia con estado y desglose; se eliminó el texto de simulación. |
| `frontend/src/app/features/seguimiento/seguimiento.spec.ts` | Modificado | Prueba de renderizado del estado, desglose y referencia. |
| `frontend/src/app/features/cliente/detalle-solicitud.spec.ts` | Modificado | Fixture actualizado con `transferencia: null`. |
| `docs/auditoria-funcionalidad.md` | Modificado | H-02 marcado como corregido. |

### 3.2 Persistencia sin cambios de esquema

El DDL del proyecto está congelado (`synchronize: false` y sin carpeta de
migraciones), por lo que **no se agregaron columnas ni tablas**. El registro
estructurado se serializa como JSON en la columna de texto ya existente
`pago.comprobante_transferencia`:

```json
{
  "id": "uuid",
  "pago_id": "uuid",
  "estado": "COMPLETADA",
  "monto_bruto": 100,
  "comision_pct": 5,
  "comision": 20,
  "monto_neto": 80,
  "referencia": "TRF-...",
  "ejecutado_por": "uuid-del-usuario",
  "ejecutado_en": "2026-12-09T18:00:00.000Z",
  "resultado": "Transferencia completada",
  "motivo_fallo": null,
  "creada_en": "2026-12-09T17:59:59.000Z",
  "actualizada_en": "2026-12-09T18:00:00.000Z",
  "eventos": [
    {
      "estado": "PENDIENTE",
      "fecha": "2026-12-09T17:59:59.000Z",
      "usuario_id": "SISTEMA",
      "resultado": "Transferencia creada"
    }
  ]
}
```

El booleano histórico `pago.transferido_al_trabajador` se mantiene sincronizado:
vale `true` únicamente cuando la transferencia está `COMPLETADA`. Los pagos
antiguos que guardaban un comprobante de texto plano (`SIM-...`) se siguen
leyendo como transferencias completadas para no romper datos existentes.

### 3.3 Desglose

El monto bruto es el pago inicial del 25 % ya congelado en el pago. La comisión
se toma del importe congelado `pago.comision5`; si no fuera válido, se calcula
con la configuración vigente:

```text
monto_bruto = pago.pago_inicial_25
comision    = pago.comision_5
              o, si falta, redondear(monto_bruto × comision_pct / pago_inicial_pct)
monto_neto  = redondear(monto_bruto - comision)
```

Ejemplo con un total acordado de Bs 400 y la configuración por defecto
(`comision_pct = 5`, `pago_inicial_pct = 25`):

| Concepto | Valor |
|---|---|
| Monto bruto (25 % del total) | Bs 100 |
| Comisión (5 % del total) | Bs 20 |
| Monto neto al técnico | Bs 80 |

Este criterio respeta **CP35**: cambiar la comisión en la configuración no
altera los montos de un pago ya generado. La transferencia registra igualmente
el porcentaje vigente en `comision_pct` para dejar evidencia.

### 3.4 Máquina de estados

```text
PENDIENTE ──► EN_PROCESO ──► COMPLETADA
                   │
                   └────────► FALLIDA
```

| Estado actual | Transiciones permitidas |
|---|---|
| `PENDIENTE` | `EN_PROCESO` |
| `EN_PROCESO` | `COMPLETADA`, `FALLIDA` |
| `COMPLETADA` | Ninguna (terminal) |
| `FALLIDA` | Ninguna (terminal) |

Reglas adicionales:

- una transición no permitida lanza `400 Bad Request` con el mensaje
  `Transición de transferencia inválida: ORIGEN -> DESTINO`;
- repetir el mismo estado es idempotente y no genera un evento nuevo;
- para pasar a `FALLIDA` el motivo es obligatorio (`motivo` de 3 a 500
  caracteres);
- `FALLIDA` conserva el motivo en `motivo_fallo` y no marca el pago como
  transferido.

### 3.5 Idempotencia: una transferencia por pago

- `crearTransferenciaPendiente()` devuelve el registro existente si el pago ya
  tiene transferencia.
- `registrarTransferencia()` no vuelve a ejecutar el ciclo si el registro ya es
  terminal (`COMPLETADA` o `FALLIDA`).
- `actualizarTransferencia()` y `iniciarTransferencia()` leen el pago con
  bloqueo pesimista dentro de una transacción de base de datos.
- La transferencia se guarda en el propio pago, por lo que no puede existir más
  de una para el mismo `pago_id`.

### 3.6 Referencia y trazabilidad

La referencia se genera al crear el registro:

```text
TRF-<primeros 12 caracteres del pago_id>-<marca de tiempo en base 36>
```

Cada transición agrega un evento de auditoría:

```ts
interface EventoTransferencia {
  estado: EstadoTransferencia;
  fecha: string;        // ISO 8601
  usuario_id: string;   // usuario que ejecutó el cambio o "SISTEMA"
  resultado: string;
}
```

El registro también expone `ejecutado_por`, `ejecutado_en`, `resultado` y
`motivo_fallo`, de modo que la UI y los supervisores pueden responder quién
ejecutó la transferencia, cuándo y con qué resultado.

### 3.7 API

| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| `GET` | `/pagos/:id/transferencia` | `CLIENTE`, `TRABAJADOR`, `SUPERVISOR`, `SUPERADMIN` | Devuelve la transferencia si el usuario tiene acceso al pago. |
| `POST` | `/pagos/:id/transferencia` | `SUPERVISOR`, `SUPERADMIN` | Crea el registro `PENDIENTE` de un pago confirmado. Es idempotente. |
| `PATCH` | `/pagos/:id/transferencia` | `SUPERVISOR`, `SUPERADMIN` | Avanza el estado. Cuerpo: `{ "estado": "...", "motivo"?: "...", "referencia"?: "..." }`. |

El `GET` aplica control de acceso por recurso:

- el cliente solo ve la transferencia de sus propias solicitudes;
- el trabajador solo la de las solicitudes donde fue confirmado;
- supervisores y superadministradores pueden consultar cualquiera;
- un usuario sin acceso recibe `404` para no revelar la existencia del pago.

El flujo automático no requiere llamar estos endpoints: al finalizar la
solicitud (confirmación del 75 %) o al cancelar con menos de 2 horas, el sistema
ejecuta el ciclo completo y deja el registro `COMPLETADA`, salvo que un
supervisor lo marque manualmente como `FALLIDA`.

### 3.8 Interfaz de seguimiento

La pantalla `frontend/src/app/features/seguimiento/seguimiento.ts` muestra una
tarjeta «Transferencia al técnico» con:

- insignia de estado (`Pendiente`, `En proceso`, `Completada`, `Fallida`);
- monto bruto, comisión con su porcentaje y monto neto;
- referencia de la operación;
- usuario ejecutor y fecha de ejecución;
- motivo del fallo cuando corresponde;
- mensaje de confirmación o de revisión por supervisor.

El texto «Transferencia simulada realizada al técnico» fue eliminado. La UI
también sigue mostrando correctamente los pagos antiguos que solo tienen un
comprobante `SIM-...`, porque el backend los transforma a una transferencia
completada legible.

### 3.9 Integración con los flujos existentes

| Flujo | Punto de integración | Comportamiento |
|---|---|---|
| Finalización normal | `PagosService.finalizarSolicitud()` | Ejecuta `PENDIENTE → EN_PROCESO → COMPLETADA` y registra la trazabilidad. |
| Cancelación del cliente con menos de 2 horas | `SolicitudesService.cancelar()` | Transfiere el 20 % al trabajador mediante el flujo real. |
| Supervisión manual | `POST/PATCH /pagos/:id/transferencia` | Permite iniciar, completar o marcar como fallida con motivo. |

---

## 4. Nota de coordinación

- No se modificó el esquema de la base de datos; por tanto no se requiere la
  coordinación de migraciones con Adrián.
- Se modificaron `backend/src/pagos/pagos.service.ts` y
  `frontend/src/app/features/seguimiento/seguimiento.ts`, archivos compartidos
  con Luis; corresponde avisarle en el grupo antes de abrir el PR.
- El PR debe apuntar a `main`, sin coautores ni colaboradores adicionales.

---

## 5.10 Seguridad

Esta sección documenta los mecanismos de seguridad que protegen la plataforma y,
en particular, la transferencia al trabajador.

### 5.10.1 Autenticación con JWT

- La autenticación usa **Passport + JWT** (`@nestjs/passport`,
  `passport-jwt`).
- El token se envía en la cabecera `Authorization: Bearer <token>`.
- El secreto se lee de `JWT_SECRET` con `getOrThrow`, por lo que el backend no
  arranca si falta; la expiración se configura con `JWT_EXPIRES_IN` (7 días por
  defecto).
- `JwtStrategy.validate()` vuelve a consultar al usuario en la base de datos y
  rechaza la petición si la cuenta no existe, no está `ACTIVO` o el rol activo
  del token ya no pertenece al usuario.
- Los endpoints de pago y transferencia usan `JwtAuthGuard`; sin token válido
  responden `401`.

### 5.10.2 Roles y guards

- El decorador `@Roles(...)` declara los roles permitidos por endpoint.
- `RolesGuard` compara el rol activo del usuario con la lista declarada y
  responde `403` cuando no coincide.
- Existe una jerarquía administrativa: un `SUPERADMIN` puede usar endpoints de
  `SUPERVISOR` y `SUPERADMIN`, pero no hereda los flujos de `CLIENTE` ni
  `TRABAJADOR`, porque esos dependen de filas propias como
  `perfil_trabajador`.
- En la transferencia:
  - consultar: cliente, trabajador, supervisor y superadministrador, con
    validación adicional de pertenencia al pago;
  - iniciar o cambiar estado: solo supervisor y superadministrador.

### 5.10.3 Contraseñas con bcrypt

- Las contraseñas se almacenan con **bcrypt** y un costo de **12 rondas**
  (`BCRYPT_ROUNDS = 12`).
- El registro nunca guarda la contraseña en texto plano.
- El login compara con `bcrypt.compare()` y devuelve un mensaje genérico
  («Credenciales inválidas») cuando el teléfono o la contraseña no coinciden.
- Ninguna respuesta pública incluye `password_hash`.

### 5.10.4 Validación de entrada

- `main.ts` registra un `ValidationPipe` global con:
  - `whitelist: true`: elimina propiedades no declaradas;
  - `forbidNonWhitelisted: true`: rechaza campos desconocidos;
  - `transform: true`: convierte los tipos de los DTO.
- Los DTO usan `class-validator` (`IsEnum`, `IsString`, `MinLength`,
  `MaxLength`, etc.). Ejemplos: `ActualizarTransferenciaDto` valida el estado y
  limita el motivo a 500 caracteres; `ConfirmarPago75Dto` valida el booleano y
  el motivo.
- Los identificadores de ruta se validan con `ParseUUIDPipe`.
- La carga de imágenes usa `FileInterceptor` con límite de 5 MB y valida MIME y
  extensión (JPG, PNG o WebP); los documentos privados aceptan JPG, PNG o PDF y
  se validan antes de guardarse.

### 5.10.5 Bloqueo por intentos fallidos

- Tras **5 intentos fallidos** de login, la cuenta queda bloqueada
  temporalmente durante **15 minutos**.
- Mientras el bloqueo está vigente, el login responde `429 Too Many Requests`
  con el tiempo restante.
- Un login correcto reinicia `intentos_fallidos` y limpia `bloqueado_hasta`.
- El OTP de registro tiene su propio ciclo: 5 minutos de vigencia, máximo 3
  intentos y un solo código vigente por teléfono.

### 5.10.6 Variables de entorno y secretos

- `.gitignore` excluye `.env` y `.env.*`, permitiendo únicamente
  `.env.example`.
- El repositorio no contiene contraseñas de base de datos, secretos JWT ni
  claves de observabilidad.
- Las variables principales son `DB_HOST`, `DB_PORT`, `DB_USERNAME`,
  `DB_PASSWORD`, `DB_DATABASE`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`,
  `NODE_ENV`, `OTP_MOSTRAR_CODIGO`, `CORS_ORIGIN` y las claves opcionales de
  NestJS Observe.
- CORS se limita a los orígenes indicados en `CORS_ORIGIN` (por defecto
  `http://localhost:4200` y `http://127.0.0.1:4200`).
- La configuración de plataforma y el almacenamiento en tiempo de ejecución se
  guardan en `backend/storage/`, también excluido del repositorio.

### 5.10.7 Almacenamiento privado

- Los documentos de verificación se guardan en
  `storage/private/documentos` y se referencian con el prefijo
  `private://documentos/`.
- No se sirven como archivos estáticos públicos: solo se leen a través de
  endpoints autorizados, que validan el rol y la propiedad del documento.
- El servicio usa `basename()` y comprueba que el nombre no contenga rutas
  (`nombre === referencia`), evitando *path traversal*.
- Las imágenes públicas se guardan con un UUID y extensión validada; la lectura
  exige un nombre con formato UUID y extensión permitida.
- Al anonimizar una cuenta se eliminan sus documentos privados asociados.

### 5.10.8 Seguridad específica de la transferencia

- El registro se crea y actualiza dentro de una transacción con bloqueo
  pesimista, lo que evita duplicados por concurrencia.
- El estado solo puede avanzar por las transiciones definidas; no se acepta un
  estado arbitrario aunque el usuario sea supervisor.
- Marcar `FALLIDA` exige un motivo, y ese motivo queda en la auditoría.
- El acceso de lectura se valida contra la solicitud y el perfil del
  trabajador, no solo contra el rol.
- Los errores de recurso ajeno se devuelven como `404`, reduciendo la
  enumeración de pagos.
- La referencia y los eventos permiten reconstruir quién hizo qué y cuándo.

### 5.10.9 Limitación declarada

La **operación bancaria externa no está integrada**. El sistema no mueve dinero
real ni se conecta a un banco: registra, valida, audita y muestra la
transferencia como si la operación existiera. Esta limitación es deliberada y
está alineada con el alcance del proyecto; la lógica interna (estados,
desglose, idempotencia y trazabilidad) sí es real.

---

## 5.12 Pruebas

### 5.12.1 Niveles de prueba

| Nivel | Herramienta | Alcance |
|---|---|---|
| Unitarias backend | Vitest | Servicios, reglas de negocio, utilidades y mappers. |
| Unitarias frontend | Vitest + Angular TestBed | Componentes, catálogos y renderizado de la transferencia. |
| Integración e2e | Vitest + Supertest sobre `AppModule` | API real con el `ValidationPipe` de producción, autenticación y permisos. |
| Funcionales | Navegador | Flujos por rol documentados en `docs/matriz-pruebas.md`. |

### 5.12.2 Comandos ejecutados

```bash
# Backend
cd backend
npm test
npm run build

# Frontend
cd frontend
npm test -- --watch=false
npm run build

# Integración (requiere backend/.env y base pre-provisionada)
cd backend
npm run test:e2e
```

### 5.12.3 Matriz de casos de la transferencia

| ID | Tipo | Caso | Resultado esperado | Archivo | Estado |
|---|---|---|---|---|---|
| TR-01 | Unitaria | Desglose correcto: bruto 100, comisión 20, neto 80 | Valores exactos y `comision_pct = 5` | `backend/src/pagos/pagos.service.spec.ts` | ✅ |
| TR-02 | Unitaria | Comisión calculada desde la configuración cuando el pago no la trae | `comision = 20`, `neto = 80` | `backend/src/pagos/pagos.service.spec.ts` | ✅ |
| TR-03 | Unitaria | Pago duplicado | La segunda llamada devuelve el mismo `id`, referencia y 3 eventos; no crea otro registro | `backend/src/pagos/pagos.service.spec.ts` | ✅ |
| TR-04 | Unitaria | Transición inválida `PENDIENTE → COMPLETADA` | `400` con «Transición de transferencia inválida» | `backend/src/pagos/pagos.service.spec.ts` | ✅ |
| TR-05 | Unitaria | Fallo `PENDIENTE → EN_PROCESO → FALLIDA` | Estado `FALLIDA`, motivo guardado, pago no marcado como transferido | `backend/src/pagos/pagos.service.spec.ts` | ✅ |
| TR-06 | Unitaria | Fallo sin motivo | `400` con «El motivo es obligatorio» | `backend/src/pagos/pagos.service.spec.ts` | ✅ |
| TR-07 | Unitaria | Comprobante antiguo `SIM-...` | Se lee como `COMPLETADA` con desglose congelado | `backend/src/pagos/pagos.service.spec.ts` | ✅ |
| TR-08 | Unitaria | Cancelación con menos de 2 horas | Invoca `registrarTransferencia(manager, pago, usuarioId)` | `backend/src/solicitudes/solicitudes.service.spec.ts` | ✅ |
| TR-09 | Frontend | Renderizado de estado, desglose y referencia | Muestra «Transferencia al técnico», «Completada» y la referencia; no muestra «simulada» | `frontend/src/app/features/seguimiento/seguimiento.spec.ts` | ✅ |
| TR-10 | Integración | Suite e2e existente: autenticación, permisos, solicitudes y calificaciones | 25/25 sobre PostgreSQL real | `backend/test/` | ✅ |

La suite e2e existente no incorpora todavía un caso dedicado a los endpoints de
transferencia. La lógica de desglose, estados, idempotencia y fallo está cubierta
por las pruebas unitarias TR-01 a TR-07; la ejecución e2e verifica que la
aplicación arranca y que los flujos protegidos siguen funcionando con la nueva
máquina de estados integrada.

### 5.12.4 Resultado de las suites

```text
Backend · npm test
Test Files  36 passed (36)
     Tests  273 passed (273)

Frontend · npm test -- --watch=false
Test Files  13 passed (13)
     Tests  42 passed (42)

Backend · npm run test:e2e
Test Files  5 passed (5)
     Tests  25 passed (25)

Backend · npm run build  → OK
Frontend · npm run build → OK
```

### 5.12.5 Ejecución e2e

`npm run test:e2e` se ejecutó correctamente con **25/25 casos aprobados** sobre
un PostgreSQL 18 real. El entorno original no tenía `backend/.env` (solo está
versionado `.env.example`), por lo que se levantó un clúster temporal:

1. `initdb` con autenticación `trust` en un directorio temporal y puerto
   alterno (`55432`), para no tocar la instancia local del equipo.
2. Esquema generado desde las entidades TypeORM con `synchronize: true`
   únicamente en esa base temporal; el proyecto sigue usando
   `synchronize: false` y no se agregaron migraciones.
3. Seed temporal con los tres usuarios demo (`CLIENTE`, `TRABAJADOR` con
   perfil, `SUPERVISOR`) y el hash bcrypt de la contraseña de pruebas.
4. `backend/.env` temporal apuntando a ese clúster, eliminado al terminar.
5. `npm run test:e2e` → 5 archivos, 25 casos, todos aprobados.

Este procedimiento es solo de verificación local. En CI o en otro equipo se debe
usar la base demo pre-provisionada indicada en el README y definir `DB_HOST`,
`DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE` y `JWT_SECRET` en
`backend/.env` antes de ejecutar:

```bash
cd backend
npm run test:e2e
```

### 5.12.6 Cobertura de los requisitos de prueba

| Requisito | Cubierto por |
|---|---|
| Comisión correcta | TR-01, TR-02 |
| Transición inválida | TR-04 |
| Pago duplicado / idempotencia | TR-03 |
| Caso de fallo | TR-05, TR-06 |
| UI con estados y desglose | TR-09 |
| Flujo de cancelación | TR-08 |
| Compatibilidad con datos previos | TR-07 |
| Integración HTTP y permisos | TR-10 (suite e2e 25/25) |

---
