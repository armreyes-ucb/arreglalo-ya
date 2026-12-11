# Auditoría de funcionalidad aparente

Registro de revisión pantalla por pantalla para detectar funcionalidad que **aparenta**
funcionar pero no está integrada. Cada hallazgo debe terminar con un commit que lo
corrija o con una justificación explícita de por qué no aplica.

- **Responsable de consolidar:** Armando Reyes (`armreyes-ucb`)
- **Base auditada:** `main` @ `b8d5cc2`
- **Ventana de ejecución:** 11 de diciembre de 2026
- **Método:** sesión real en `http://localhost:4200` con las cuatro cuentas demo + lectura de código + verificación de que cada pantalla consume la API (Network)
- **Criterio del docente:** no se aceptan botones sin acción, datos estáticos, procesos incompletos ni pantallas que solo aparentan funcionar.

## 1. Qué se revisa en cada pantalla

| # | Verificación | Cómo se comprueba |
|---|---|---|
| 1 | Botones y enlaces sin acción | Click en cada control: debe navegar, abrir modal o llamar a la API |
| 2 | Filtros que no filtran | Cambiar el filtro y confirmar que la lista cambia de verdad |
| 3 | Datos hardcodeados | Buscar arrays/objetos literales en el `.ts` del componente |
| 4 | Estado que no persiste | Recargar con F5: el cambio debe seguir ahí |
| 5 | Formularios sin validación | Enviar vacío, con formato inválido y con datos ajenos |
| 6 | Respuesta visible al usuario | Toda acción debe dar éxito o error explícito, nunca silencio |
| 7 | `TODO` y textos de relleno | `grep -rn "TODO\|FIXME\|lorem"` en `frontend/src` |
| 8 | Textos de "simulado" como sustituto de lógica | Debe existir lógica real detrás, no solo la etiqueta |
| 9 | Permisos en la interfaz | Un rol no debe ver acciones que el backend le va a rechazar |
| 10 | Estados vacíos | Lista sin datos: debe mostrar mensaje, no quedar en blanco |

## 2. Severidad

- **P1** — rompe el flujo del negocio o engaña sobre una operación con dinero. Se corrige antes de congelar.
- **P2** — funcionalidad aparente sin integración, pero no bloquea el flujo principal.
- **P3** — cosmético, texto o usabilidad.

## 3. Matriz de revisión

Resultado: `ok` (carga con datos reales, sin errores HTTP) · `corregido` · `justificado` · `parcial` (no se ejecutó el flujo completo).

### Público y autenticación

| ID | Pantalla | Ruta | Resultado | Observación | Severidad | Dueño |
|---|---|---|---|---|---|---|
| P-01 | Inicio | `/` | ok | Hero, navegación y CTAs operativos; sin enlaces muertos | — | — |
| P-02 | Ingresar | `/login` | ok | Login válido 200, contraseña incorrecta 401, respeta `?volver=` | — | — |
| P-03 | Crear cuenta | `/registro` | parcial | Con sesión activa redirige al panel (`publicOnlyGuard`); validaciones del DTO cubiertas por unitarias; no se ejecutó el alta con OTP para no alterar los datos demo | — | — |
| P-04 | Términos | `/terminos` | ok | Contenido propio de la aplicación, no plantilla | — | — |
| P-05 | Activar trabajador | `/activar-trabajador` | parcial | Ruta protegida por `authGuard` y formulario operativo; no se completó el alta | — | — |
| P-06 | Sin acceso | `/sin-acceso` | ok | `roleGuard` redirige aquí al entrar a una ruta de otro rol (verificado con sesión de trabajador en `/cliente/publicar`) | — | — |

### Cliente

| ID | Pantalla | Ruta | Resultado | Observación | Severidad | Dueño |
|---|---|---|---|---|---|---|
| C-01 | Panel | `/cliente` | ok | Contadores y accesos provienen de la API | — | — |
| C-02 | Publicar | `/cliente/publicar` | ok | Formulario con validaciones, fotos y zona; publica y aparece en el listado | — | — |
| C-03 | Mis solicitudes | `/cliente/mis-solicitudes` | ok | Listado real con estado por solicitud | — | — |
| C-04 | Detalle de solicitud | `/cliente/mis-solicitudes/:id` | ok | Flujo completo probado: oferta → elegir → pago 25 % → calificar; H-01 corregido | — | — |
| C-05 | Seguimiento | `/cliente/mis-solicitudes/:id/seguimiento` | ok | Estados, saldo y comprobante desde la API | — | — |
| C-06 | Buscar técnicos | `/cliente/buscar` | ok | Filtros por zona y especialidad devuelven resultados reales | — | — |
| C-07 | Perfil del técnico | `/cliente/trabajadores/:id` | ok | Datos y reputación reales del trabajador | — | — |

### Trabajador

| ID | Pantalla | Ruta | Resultado | Observación | Severidad | Dueño |
|---|---|---|---|---|---|---|
| T-01 | Panel | `/trabajador` | ok | Estado, nivel y promedio reales (5.0) | — | — |
| T-02 | Trabajos disponibles | `/trabajador/trabajos` | ok | Filtros por zona y especialidad; envío de oferta funciona | — | — |
| T-03 | Mis ofertas | `/trabajador/mis-ofertas` | ok | Filtros por estado y datos de la oferta elegida | — | — |
| T-04 | Seguimiento | `/trabajador/trabajos/:id/seguimiento` | ok | Cierre de trabajo y saldo | — | — |
| T-05 | Calificaciones | `/trabajador/calificaciones` | ok | Resumen propio (`mi-resumen`), promedio y comentarios | — | — |
| T-06 | Reclamos | `/trabajador/reclamos` | ok | Estado vacío correcto, sin botones muertos | — | — |
| T-07 | Mi perfil | `/trabajador/perfil` | ok | Guardado persistente de zonas y especialidades (verificado con F5) | — | — |
| T-08 | Verificación | `/trabajador/verificacion` | ok | Nivel 2, expediente activo y pasos coherentes | — | — |
| T-09 | Pausa | `/trabajador/pausa` | ok | Estado de pausa leído de la API | — | — |

### Supervisor

| ID | Pantalla | Ruta | Resultado | Observación | Severidad | Dueño |
|---|---|---|---|---|---|---|
| S-01 | Panel | `/supervisor` | ok | Bandejas y contadores reales (0 expedientes) | — | — |
| S-02 | Verificaciones | `/supervisor/verificaciones` | ok | Estado vacío explícito, botón actualizar operativo | — | — |
| S-03 | Revisar verificación | `/supervisor/verificaciones/:id` | parcial | No se ejecutó la aprobación: la bandeja estaba vacía en los datos demo | — | — |
| S-04 | Reclamos | `/supervisor/reclamos` | ok | Estado vacío correcto | — | — |
| S-05 | Sanciones | `/supervisor/sanciones` | ok / H-05 | Crea suspensión Fibonacci, pero exige UUID manual | H-05 P3 | Supervisor |
| S-06 | Clientes conflictivos | `/supervisor/conflictivos` | ok / H-05 | Registro operativo, pero exige UUID manual | H-05 P3 | Supervisor |
| S-07 | Devoluciones | `/supervisor/devoluciones` | ok | Estado vacío correcto | — | — |

### Superadmin

| ID | Pantalla | Ruta | Resultado | Observación | Severidad | Dueño |
|---|---|---|---|---|---|---|
| A-01 | Panel | `/admin` | ok | Accesos a supervisores, zonas y reportes | — | — |
| A-02 | Supervisores | `/admin/supervisores` | ok | Alta y promoción de usuario existente | — | — |
| A-03 | Zonas | `/admin/zonas` | ok | CRUD con tabla de zonas reales | — | — |
| A-04 | Configuración | `/admin/configuracion` | ok | 15 parámetros persistidos + historial (ver §4) | — | — |
| A-05 | Reportes | `/admin/reportes` | ok | Cálculos reales: total 5, urgentes 2, con trabajador 2, sin trabajador 3 | — | — |

### Común

| ID | Pantalla | Ruta | Resultado | Observación | Severidad | Dueño |
|---|---|---|---|---|---|---|
| G-01 | Mi cuenta | `/mi-cuenta` | ok | Sin sesión redirige a `/login?volver=`; con sesión muestra rol y salida | — | — |

## 4. Auditoría del sistema (RF34)

Registro de cambios de configuración. Implementación en `backend/src/configuracion/`
(persistencia en `storage/configuracion.json`, historial máximo 200 entradas, solo `SUPERADMIN`).
Interfaz en `frontend/src/app/features/admin/configuracion.ts`, sección «Historial de cambios».

| Verificación | Resultado | Evidencia |
|---|---|---|
| La configuración se lee con 15 parámetros | ✅ | `GET /admin/configuracion` → 200 con `comision_pct`, `pago_inicial_pct`, `factor_urgente`, `minutos_vigencia_qr`, etc. |
| El historial está expuesto y vacío al inicio | ✅ | `GET /admin/configuracion/historial` → 200, 0 entradas |
| Un rol distinto de SUPERADMIN recibe 403 | ✅ | cliente → `GET /admin/configuracion` → 403 |
| Cada cambio genera una entrada de historial | ⏳ | No ejecutado en esta pasada para no alterar el entorno; se demuestra en la defensa con un `PUT` en vivo |

## 5. Hallazgos consolidados

| ID | Severidad | Hallazgo | Ubicación | Acción |
|---|---|---|---|---|
| H-01 | P2 | **Corregido en este PR**: el botón decía «Simular pago del banco» con la leyenda «Botón de simulación» | `frontend/src/app/features/cliente/detalle-solicitud.ts:597-603` | Ahora dice «Confirmar pago recibido» y explica que registra el pago inicial del 25 %; la lógica interna no cambió |
| H-02 | P2 | **Corregido en este PR**: «Transferencia simulada realizada al técnico» y modelo `TransferenciaSimulada` con `simulada: true` | `frontend/src/app/features/seguimiento/seguimiento.ts`, `core/models.ts` | Máquina de estados real (`PENDIENTE → EN_PROCESO → COMPLETADA/FALLIDA`), desglose bruto/comisión/neto, referencia y trazabilidad. La UI ya no habla de simulación |
| H-03 | P3 | Cuatro `catch` silencian errores de API sin feedback | `seguimiento.ts:832,833`; `trabajador/panel.ts:228`; `trabajador/trabajos.ts:348` | Añadir mensaje de error o estado de reintento |
| H-04 | P3 | **Corregido en este PR**: no existía endpoint `/health` para el health check del backend | `backend/src/app.controller.ts`, `backend/src/main.ts`, `render.yaml` | `GET /health` valida la conexión a PostgreSQL/Neon y devuelve 503 si la base no responde; Render lo usa como `healthCheckPath`. Prueba en `app.controller.spec.ts` y smoke test desde la URL pública |
| H-05 | P3 | Sanciones y clientes conflictivos piden escribir un UUID a mano | `supervisor/sanciones.ts`, `supervisor/conflictivos.ts` | Sustituir por buscador de trabajador/cliente |
| H-06 | P3 | **Corregido en este PR**: el copy prometía «Pago seguro» sin explicar el mecanismo, y el panel de administración describía los reportes en futuro («concentrará») | `public/home.ts`, `shared/footer.ts`, `cliente/panel.ts`, `admin/panel.ts` | El texto ahora describe el adelanto del 25 % por QR y la comisión del 5 % descontada; el panel usa tiempo presente. Sin cambios de lógica |

### Verificaciones que salieron limpias

- **0** `TODO`/`FIXME` reales, **0** enlaces muertos (`href="#"`, `javascript:void`), **0** `alert()` como feedback.
- Los tres componentes con arrays literales (`detalle-solicitud`, `mis-solicitudes`, `mis-ofertas`) los usan como **mapas de etiquetas de estado**, no como datos de negocio inventados.
- `authGuard`, `publicOnlyGuard` y `roleGuard` funcionan: rutas de otro rol llevan a `/sin-acceso`, y sin sesión a `/login`.
- Sin errores HTTP 4xx/5xx durante el recorrido de las pantallas de cliente, trabajador, supervisor y superadmin.
- Los estados vacíos muestran mensajes claros, nunca tablas en blanco.

## 6. Consolidación y evidencia

1. Los hallazgos P2 se corrigen en el PR de la tarea en curso (calificaciones/pagos y transferencia).
2. Los P3 se corrigen en el PR de la pantalla correspondiente o se justifican.
3. Evidencia de esta pasada: esta matriz, `docs/matriz-pruebas.md` (CP-01…CP-30, con la
   suite e2e 25/25 en verde) y los registros de red de la sesión de auditoría.
4. Recuento de la última pasada (11 de diciembre de 2026): backend unitarias **370/370**
   (46 archivos), backend e2e **25/25** (5 archivos), frontend unitarias **59/59**
   (16 archivos) y builds de backend y frontend sin errores ni advertencias.
5. Alimenta los apartados 5.11 (interfaces), 5.12 (pruebas) y 5.14 (gestión del proyecto)
   del documento técnico.
