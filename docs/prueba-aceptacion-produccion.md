# Prueba de aceptación en producción

**Sistema:** Arréglalo Ya
**Fecha de ejecución:** 11 de diciembre de 2026
**Commit de referencia:** `de16985` (`main`)
**Ambiente:** producción desplegada

| Componente | URL |
| --- | --- |
| Frontend (Vercel) | https://arreglalo-ya.vercel.app |
| API (Render) | https://arreglalo-ya-api-n3ct.onrender.com |
| Base de datos | PostgreSQL (Neon) |

**Objetivo.** Verificar sobre el sistema desplegado, y no solo sobre el código, que el recorrido
completo del dinero funciona: elegir oferta, pagar el 25 % por QR, registrar y aprobar el precio
final, marcar el trabajo como terminado, confirmar el saldo del 75 % en persona, registrar la
transferencia al técnico con la comisión descontada, cerrar la solicitud y calificar.

**Alcance.** Un caso end-to-end ejecutado con las cuentas demo del sistema. Las operaciones de
pago y transferencia son simuladas por diseño (no hay pasarela bancaria ni convenio con entidad
financiera); lo que se verifica aquí es la lógica de negocio, el cálculo de porcentajes, el
registro de transacciones y las transiciones de estado, que es lo exigible al proyecto.

## Cuentas y datos utilizados

| Rol | Teléfono | Contraseña |
| --- | --- | --- |
| Cliente | 7225028655 | `Demo-Arr3glo-2026!` |
| Trabajador | 7154344274 | `Demo-Arr3glo-2026!` |

Solicitud: `aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2` — «Cortocircuito en la cocina», Electricidad,
zona Norte, marcada como urgente, dirección «Calle Los Álamos 45, Zona Norte».
Oferta del trabajador: Bs 350 más Bs 20 de transporte.

## Resultado por paso

| # | Paso | Resultado esperado | Resultado obtenido | Estado | Evidencia |
| --- | --- | --- | --- | --- | --- |
| 1 | Cliente elige la oferta | Se calcula el pago inicial del 25 %, se crea el QR y la solicitud pasa a *Pendiente de pago* | Precio acordado Bs 385,00 (350 + 10 % urgente); inicial Bs 96,50; parte del técnico Bs 77,00; saldo Bs 288,50; estado *Pendiente de pago* | ✅ | `03-cliente-precio-final-pendiente.png` |
| 2 | Cliente confirma el pago del QR | La solicitud pasa a *Confirmada* y se revelan dirección y WhatsApp | Estado *Confirmada*; dirección «Calle Los Álamos 45» y enlace `wa.me/7225028655` visibles; historial persistido | ✅ | `01-trabajador-solicitud-confirmada.png` |
| 3 | Trabajador registra el precio final | Se registra el monto final y queda pendiente de aprobación del cliente | Se registró el precio final; el cliente vio el monto pendiente de aprobación | ⚠️ | `02-precio-final-registrado.png` |
| 4 | Cliente aprueba el precio final | La solicitud pasa a *En progreso* y el saldo se recalcula | Estado *En progreso*; total Bs 423,50; saldo Bs 327,00 | ⚠️ | `04-cliente-solicitud-en-progreso.png` |
| 5 | Trabajador marca el trabajo como terminado | Estado *Terminada por el trabajador* y el cliente habilita «Ya pagué» | Estado *Terminada por el trabajador*; aparece «Confirmar cobro» y «Reportar impago» | ✅ | — |
| 6 | Cliente marca «Ya pagué el 75 %» | Se registra la declaración del cliente y queda pendiente la confirmación del técnico | «Cliente marcó "Ya pagué": Sí» y «Técnico confirmó el saldo: Todavía no» | ✅ | `05-cliente-ya-pague.png` |
| 7 | Trabajador confirma el cobro | Se registra la transferencia simulada, se descuenta la comisión y la solicitud pasa a *Finalizada* | Transferencia *Completada*: bruto Bs 96,50, comisión −Bs 19,50, neto Bs 77,00; estado *Finalizada* con historial | ✅ | `06-trabajador-finalizada-transferencia.png` |
| 8 | Cliente califica el trabajo | Se registra la calificación y se actualiza la reputación del técnico | «Calificación registrada correctamente»; promedio 5.0, trabajos calificados 2, comentario visible para el técnico | ✅ | `07-cliente-calificacion-enviada.png`, `08-trabajador-reputacion.png` |

Los pasos 3 y 4 se marcan con advertencia porque durante su ejecución se detectó el defecto
**B-01** descrito abajo. La secuencia completa se completó igual y el sistema cerró la solicitud
correctamente.

## Cadena de estados verificada

```
Publicada (08/12 11:47)
→ Con ofertas (09/12 11:47)
→ Pendiente de pago (11/12 17:57)
→ Confirmada (11/12 17:57)
→ En progreso (11/12 18:04)
→ Terminada por el trabajador (11/12 18:05)
→ Finalizada (11/12 18:06)
```

Cada transición quedó registrada en `historial_estado` con fecha y actor, y es visible en las
pantallas de cliente y de trabajador.

## Defectos y observaciones

### B-01 (alto) — Doble aplicación del recargo urgente en el precio final

En solicitudes urgentes, el recargo del 10 % se aplica dos veces.

1. El precio acordado al elegir la oferta ya incluye la urgencia: 350 × 1,10 = **385,00**.
2. El formulario de precio final se precarga con ese precio acordado (385).
3. Al registrarlo, `calcularPrecioFinal` vuelve a aplicar el factor de urgencia: 385 × 1,10 = **423,50**.

Ubicación: `backend/src/common/services/business-rules.service.ts` (`calcularPrecioFinal`) invocado
desde `backend/src/solicitudes/solicitudes.service.ts` (`registrarPrecioFinal`). El método no puede
distinguir si el monto recibido ya incluye la urgencia, y el frontend envía el precio acordado ya
recargado.

**Consecuencia adicional.** Al aprobarse el precio final se actualiza el total y el saldo del 75 %,
pero el pago inicial y la comisión no se recalculan. El detalle mostró total Bs 423,50 con inicial
Bs 96,50 y comisión Bs 19,50, que corresponden al total anterior de Bs 385. Es decir, el 25 % y el
5 % quedaron desfasados respecto del total vigente (deberían ser Bs 106,00 y Bs 21,00).

**Corrección propuesta.** No aplicar el factor de urgencia sobre el precio final, porque la urgencia
ya está incluida en el precio acordado; alternativamente, precargar el formulario con el precio base
y aplicar el factor una sola vez al aprobar. En ambos casos corresponde recalcular inicial y comisión
cuando cambia el total, y cubrir el caso con una prueba unitaria para solicitud urgente y otra para
no urgente.

### B-02 (medio) — El frontend desplegado está desactualizado

El sitio en producción sigue mostrando el texto anterior a la corrección de copy del PR #13
(«cobra de forma segura», «Pago seguro» en la tarjeta del cliente y «Pago seguro con QR» en el pie),
aunque esos cambios están en `main`. El despliegue de Vercel no tomó el merge. Requiere volver a
desplegar; no afecta la funcionalidad.

### O-01 (bajo) — Botón «Cancelar solicitud» visible en estados finales

La pantalla de seguimiento ofrece cancelar incluso cuando la solicitud está *Terminada por el
trabajador* o *Finalizada*. El backend rechaza la operación, pero la interfaz no debería ofrecer una
acción inválida.

### O-02 (bajo) — La calificación por habilidad no se envía desde la interfaz

El cliente califica con estrellas y comentario, pero las cuatro habilidades (calidad, puntualidad,
trato, precio) quedan sin valor («—») en la vista del técnico. El modelo y los endpoints las admiten;
falta el control en el formulario.

### O-03 (bajo) — El precio final no anticipa el recargo

El formulario no advierte que, en solicitudes urgentes, el monto a registrar se recargará. Además de
B-01, esto hace que el técnico no pueda prever el monto que verá el cliente.

## Conclusión

El recorrido completo del dinero funciona en producción: los porcentajes se calculan, las
transacciones se registran, los estados avanzan y quedan auditados, y la reputación se actualiza.
De los ocho pasos verificados, seis cumplieron lo esperado sin observaciones y dos quedaron
afectados por el defecto B-01, que es un error de cálculo acotado a solicitudes urgentes y no un
proceso incompleto.

## Nota sobre la simulación de servicios externos

El envío de SMS, la confirmación del QR y la transferencia bancaria están simulados porque dependen
de servicios externos con costo o de convenios con entidades financieras. La lógica asociada
—cálculo de la comisión, registro de la transacción, historial y cambio de estado— sí está
implementada y se verifica en esta prueba. La aplicación no presenta estas operaciones como
confirmaciones bancarias reales.
