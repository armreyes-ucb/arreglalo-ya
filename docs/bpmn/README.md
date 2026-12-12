# Modelos BPMN 2.0 — Arréglalo Ya

Esta carpeta contiene los modelos formales de los cuatro procesos de negocio
documentados en `docs/5.5-modelo-negocio.md` y en la sección 5.5 del documento
técnico final.

| Archivo | Proceso | Participantes / carriles | Elementos principales |
|---|---|---|---|
| `01-contratacion-principal.bpmn` | Contratación: de la solicitud al cierre | Cliente, Trabajador, Sistema | Publicación, oferta, elección, pago inicial, ejecución, cierre y calificación |
| `02-verificacion-trabajador.bpmn` | Verificación del trabajador | Trabajador, Supervisor, Sistema | Perfil, documentos, revisión, nivel de verificación y habilitación para ofertar |
| `03-reclamo-sancion.bpmn` | Reclamo y sanción | Cliente, Trabajador, Supervisor, Sistema | Plazo de 7 días, respuesta en 48 h, revisión con SLA de 72 h y resolución |
| `04-cancelacion-devolucion.bpmn` | Cancelación con devolución | Cliente, Trabajador, Sistema | Anticipación de 2 h, devolución, penalidad y suspensión |

## Contenido de cada archivo

Cada modelo es un documento BPMN 2.0 XML con:

- un `collaboration` y un `participant` que representa a la plataforma;
- un `process` no ejecutable (`isExecutable="false"`);
- un `laneSet` con carriles por actor;
- eventos de inicio y fin, tareas, compuertas exclusivas y flujos de secuencia;
- un `BPMNDiagram` con coordenadas (`BPMNShape`/`BPMNEdge`) para su visualización.

Los identificadores de actividades y compuertas coinciden con la tabla de
correspondencia BPMN incluida en la sección 5.5. Las compuertas llevan el nombre
de la condición de negocio y los flujos de salida indican `Sí`/`No` o la decisión
correspondiente.

## Cómo abrirlos

Los archivos pueden importarse en herramientas compatibles con BPMN 2.0, por
ejemplo:

- Camunda Modeler;
- bpmn.io (arrastrar el archivo al navegador);
- Visual Studio Code con una extensión de BPMN;
- Enterprise Architect, Bizagi o Signavio, según su soporte de importación.

## Alcance y límites

- Los modelos describen el proceso de negocio; no son definiciones ejecutables
  para un motor BPMN.
- Los actores externos (pasarela bancaria, proveedor SMS, REJAP) no se modelan
  como participantes separados porque el sistema los representa mediante
  operaciones simuladas o validaciones manuales.
- Las reglas de negocio se referencian en los nombres de las actividades y
  compuertas (`RN03`, `RN05`, `RN07`, `RN10`, `RN12`), pero su implementación
  detallada está en el código y en `docs/5.5-modelo-negocio.md`.
- Los archivos se validaron como XML bien formado y se comprobó que todos los
  `sequenceFlow` referencian elementos existentes y que ningún evento de fin
  tiene flujos de salida.

## Trazabilidad

Los procesos se relacionan con los requerimientos y casos de uso de
`docs/5.6-requerimientos.md`. La contratación principal cubre el ciclo de
solicitud, oferta, pago y cierre; la verificación corresponde al requisito de
trabajadores habilitados; el reclamo materializa el SLA y las sanciones; la
cancelación aplica las reglas de penalidad y devolución.
