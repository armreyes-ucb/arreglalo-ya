# Arréglalo Ya

## Documentación técnica final

**Asignatura:** Sistemas de Información  
**Institución:** Universidad Católica Boliviana «San Pablo» — Sede Cochabamba  
**Equipo:** Armando Reyes Vallejos, Samuel Nostas, Sebastián Mejía, Adrián Méndez y Luis Claros  
**Repositorio:** https://github.com/armreyes-ucb/arreglalo-ya  
**Rama de referencia:** `main` — commit `73dc3e5aafb7f227a15db7f95d0bfceb450591e6`  
**Fecha de consolidación:** 12 de diciembre de 2026

> Documento consolidado a partir de la documentación de los cinco integrantes,
> contrastado con el repositorio, el código fuente y las evidencias de ejecución.
> Los datos históricos se identifican con su fecha y commit; las brechas sin
> evidencia se declaran como **Pendiente de evidencia**.

<div style="page-break-after: always;"></div>

## 5.1 Portada

**Arréglalo Ya**

**Plataforma web para conectar clientes con trabajadores técnicos**

**Documento técnico final del proyecto**

| Campo | Información |
|---|---|
| Asignatura | Sistemas de Información |
| Carrera | Ingeniería de Sistemas |
| Institución | Universidad Católica Boliviana «San Pablo» (UCB) |
| Sede | Cochabamba, Bolivia |
| Grupo | Grupo 6 «Ya no me pegues» |
| Docente | QUEZADA BUSTILLO MAURICIO ALEJANDRO |
| Fecha de presentación | 14 de diciembre de 2026 |
| Fecha de consolidación | 12 de diciembre de 2026 |
| Versión del documento | 1.0 — consolidación documental |
| Repositorio | [armreyes-ucb/arreglalo-ya](https://github.com/armreyes-ucb/arreglalo-ya) |
| Rama de referencia | `main` |
| Commit de referencia | `73dc3e5aafb7f227a15db7f95d0bfceb450591e6` |

### Integrantes y responsabilidades

| Integrante | Responsabilidad documentada |
|---|---|
| Armando Reyes Vallejos | Arquitectura, API de reputación, gestión y aseguramiento de calidad. |
| Samuel Nostas | Implementación de OTP robusta en el registro. |
| Sebastián Mejía | Transferencia al trabajador. |
| Adrián Méndez | Base de datos, seed, README y documentación de negocio y requerimientos. |
| Luis Claros | Despliegue, almacenamiento y salud de la aplicación. |

> **Nota de alcance documental.** Este documento describe el proyecto y su evidencia
> disponible tomando como referencia la rama `main` y el commit indicado. La referencia
> identifica un snapshot de trabajo; no equivale a certificar que dicho commit esté
> desplegado actualmente. El despliegue de ese commit queda **Pendiente de evidencia**.
> Las cifras históricas de pruebas se atribuyen explícitamente a su fecha y commit y no se
> extrapolan al estado actual. No se incluyen credenciales, contraseñas, tokens ni secretos.

---

## 5.2 Índice

- [5.1 Portada](#51-portada)
- [5.2 Índice](#52-índice)
- [5.3 Introducción](#53-introducción)
  - [5.3.1 Contexto y problema](#531-contexto-y-problema)
  - [5.3.2 Solución, actores y valor](#532-solución-actores-y-valor)
  - [5.3.3 Tecnologías y arquitectura resumidas](#533-tecnologías-y-arquitectura-resumidas)
  - [5.3.4 Organización y método de construcción documental](#534-organización-y-método-de-construcción-documental)
  - [5.3.5 Verificación y tratamiento de evidencia](#535-verificación-y-tratamiento-de-evidencia)
- [5.4 Objetivos y alcance](#54-objetivos-y-alcance)
  - [5.4.1 Objetivo general](#541-objetivo-general)
  - [5.4.2 Objetivos específicos](#542-objetivos-específicos)
  - [5.4.3 Alcance incluido](#543-alcance-incluido)
  - [5.4.4 Alcance excluido](#544-alcance-excluido)
  - [5.4.5 Supuestos](#545-supuestos)
  - [5.4.6 Limitaciones conocidas](#546-limitaciones-conocidas)
  - [5.4.7 Entregables](#547-entregables)
- [5.5 Modelo de negocio](#55-modelo-de-negocio)
  - [5.5.1 Problema y propuesta de valor](#551-problema-y-propuesta-de-valor)
  - [5.5.2 Actores y modelo económico](#552-actores-y-modelo-económico)
  - [5.5.3 Procesos de negocio](#553-procesos-de-negocio)
- [5.6 Requerimientos](#56-requerimientos)
  - [5.6.1 Alcance y actores](#561-alcance-y-actores)
  - [5.6.2 Requerimientos funcionales](#562-requerimientos-funcionales)
  - [5.6.3 Requerimientos no funcionales](#563-requerimientos-no-funcionales)
  - [5.6.4 Historias, casos de uso y criterios](#564-historias-casos-de-uso-y-criterios)
  - [5.6.5 Priorización y trazabilidad](#565-priorización-y-trazabilidad)
- [5.7 Arquitectura](#57-arquitectura)
  - [5.7.1 Vista general](#571-vista-general)
  - [5.7.2 Componentes y organización](#572-componentes-y-organización)
  - [5.7.3 Decisiones y despliegue](#573-decisiones-y-despliegue)
- [5.8 Base de datos](#58-base-de-datos)
  - [5.8.1 Modelo conceptual y relacional](#581-modelo-conceptual-y-relacional)
  - [5.8.2 Diccionario y relaciones](#582-diccionario-y-relaciones)
  - [5.8.3 Restricciones e integridad](#583-restricciones-e-integridad)
- [5.9 API REST](#59-api-rest)
  - [5.9.1 Convenciones](#591-convenciones)
  - [5.9.2 Endpoints por módulo](#592-endpoints-por-módulo)
  - [5.9.3 Autorización, respuestas y errores](#593-autorización-respuestas-y-errores)
- [5.10 Seguridad](#510-seguridad)
  - [5.10.1 Autenticación y autorización](#5101-autenticación-y-autorización)
  - [5.10.2 Protección de datos y archivos](#5102-protección-de-datos-y-archivos)
  - [5.10.3 Riesgos y limitaciones](#5103-riesgos-y-limitaciones)
- [5.11 Interfaces](#511-interfaces)
  - [5.11.1 Módulos por actor](#5111-módulos-por-actor)
  - [5.11.2 Flujos, validaciones y resultados](#5112-flujos-validaciones-y-resultados)
  - [5.11.3 Evidencias visuales](#5113-evidencias-visuales)
- [5.12 Pruebas y evidencias](#512-pruebas-y-evidencias)
  - [5.12.1 Estrategia de pruebas](#5121-estrategia-de-pruebas)
  - [5.12.2 Resultados históricos fechados](#5122-resultados-históricos-fechados)
  - [5.12.3 Evidencia manual y límites](#5123-evidencia-manual-y-límites)
- [5.13 Instalación](#513-instalación)
  - [5.13.1 Requisitos previos](#5131-requisitos-previos)
  - [5.13.2 Configuración y base de datos](#5132-configuración-y-base-de-datos)
  - [5.13.3 Ejecución local](#5133-ejecución-local)
- [5.14 Gestión del proyecto](#514-gestión-del-proyecto)
  - [5.14.1 Equipo y responsabilidades](#5141-equipo-y-responsabilidades)
  - [5.14.2 Planificación y colaboración](#5142-planificación-y-colaboración)
  - [5.14.3 Ramas, integración y resolución de problemas](#5143-ramas-integración-y-resolución-de-problemas)
- [5.15 Contribuciones individuales](#515-contribuciones-individuales)
  - [5.15.1 Aportes por integrante](#5151-aportes-por-integrante)
  - [5.15.2 Commits, PR y evidencias](#5152-commits-pr-y-evidencias)
- [5.16 Conclusiones](#516-conclusiones)
  - [5.16.1 Resultados y aprendizajes](#5161-resultados-y-aprendizajes)
  - [5.16.2 Trabajo futuro](#5162-trabajo-futuro)
- [5.17 Referencias y anexos](#517-referencias-y-anexos)
  - [5.17.1 Referencias](#5171-referencias)
  - [5.17.2 Anexos](#5172-anexos)
- [Anexo A. Evidencias de interfaz y despliegue](#anexo-a-evidencias-de-interfaz-y-despliegue)
- [Anexo B. Matriz de pruebas](#anexo-b-matriz-de-pruebas)
- [Anexo C. Documentación complementaria](#anexo-c-documentación-complementaria)

---

## 5.3 Introducción

### 5.3.1 Contexto y problema

La contratación de servicios técnicos en el contexto descrito por el proyecto suele
realizarse mediante recomendaciones y contactos informales. Ese mecanismo dificulta que
un cliente compare propuestas sobre una base común: el precio se acuerda sin una referencia
estructurada, la calidad y confiabilidad del técnico no siempre pueden contrastarse y,
una vez ejecutado el servicio, puede faltar un historial compartido que permita aclarar
responsabilidades. La ausencia de garantías operativas y de mecanismos trazables de
reclamo incrementa la incertidumbre de ambas partes.

El problema también afecta a los trabajadores. Sin un canal digital dedicado, resulta más
difícil acceder de forma organizada a oportunidades compatibles con su zona y especialidad,
construir una reputación verificable y acreditar el resultado de los servicios realizados.
Por ello, el proyecto aborda simultáneamente la búsqueda y contratación para los clientes
y la visibilidad y trazabilidad profesional para los trabajadores.

### 5.3.2 Solución, actores y valor

Arréglalo Ya es una plataforma web que organiza el ciclo de servicio: registro y acceso,
publicación de solicitudes, recepción y comparación de ofertas, selección de un trabajador,
seguimiento de la ejecución, registro de pagos, calificación y gestión de reclamos. La
verificación de trabajadores, el control de estados y el historial de actividad buscan
reducir la incertidumbre sin afirmar que sustituyen una garantía legal o una pasarela
financiera real.

Los actores funcionales identificados son visitante, cliente, trabajador, supervisor,
superadministrador y sistema (tareas programadas). El visitante puede registrarse e iniciar
sesión; el cliente publica, elige, paga, califica y reclama; el trabajador oferta, ejecuta,
cierra trabajos y responde; el supervisor revisa verificaciones, reclamos, sanciones y
devoluciones; el superadministrador gestiona supervisores, zonas, parámetros y reportes.
El sistema ejecuta tareas automáticas relacionadas con vencimientos, antecedentes y plazos
de atención, según la funcionalidad documentada.

El valor diferencial reside en reunir en un único flujo la búsqueda por zona y
especialidad, las ofertas comparables, la verificación por niveles, la reputación pública,
el seguimiento de estados y los mecanismos de revisión. Para el trabajador aporta un canal
de oportunidades y un perfil reputacional; para el cliente, mayor visibilidad de opciones y
un historial de contratación; para los roles de supervisión, herramientas de control y
resolución. El modelo económico descrito contempla una comisión de plataforma y pagos
separados entre anticipo y saldo; su operación bancaria externa se encuentra simulada.

### 5.3.3 Tecnologías y arquitectura resumidas

La solución se compone de un frontend SPA desarrollado con Angular 22 y un backend NestJS
12 con TypeScript, organizado como monolito modular y expuesto mediante API REST. La
persistencia usa PostgreSQL 14 o superior y TypeORM 1.1. El cliente emplea rutas lazy y
guards para la navegación por rol; el backend concentra reglas de negocio, autenticación,
autorización y acceso a datos.

La documentación del proyecto identifica Vitest para pruebas unitarias, Supertest para
pruebas e2e de API y Playwright para automatización de interfaz cuando corresponda. La
infraestructura de referencia descrita utiliza Vercel para el frontend, Render para la
API, Neon para PostgreSQL y Cloudinary para archivos. La existencia de esa configuración
y las verificaciones históricas de salud no demuestran por sí solas que el commit de
referencia esté publicado actualmente.

### 5.3.4 Organización y método de construcción documental

Este documento consolida la documentación elaborada por el equipo y la contrasta con el
repositorio y el código disponible. Para los apartados técnicos se consideran, según el
tema, README, documentos de negocio y requerimientos, esquema y migraciones de base de
datos, controladores, DTO, servicios, pruebas y documentación de despliegue. La información
se presenta como una descripción verificable del snapshot identificado, no como una
afirmación automática sobre versiones posteriores o sobre el estado actual de servicios
externos.

La estructura del documento sigue el orden de la rúbrica: negocio, requerimientos,
arquitectura, datos, API, seguridad, interfaces, pruebas, instalación, gestión,
contribuciones, conclusiones y referencias con anexos. Se procura que cada sección explique
sus propios conceptos y evidencias, y que las relaciones entre requisitos, implementación
y pruebas puedan rastrearse mediante los identificadores y archivos disponibles.

### 5.3.5 Verificación y tratamiento de evidencia

La verificación documental distingue tres niveles. Primero, se consulta la documentación
fuente del equipo para conocer el alcance y las decisiones comunicadas. Segundo, se
contrasta cada afirmación técnica pertinente con los artefactos del repositorio —por
ejemplo, controladores, DTO, servicios, SQL, pruebas, scripts o configuración—. Tercero,
se fecha y vincula la evidencia de ejecución a su commit cuando existe un registro
reproducible. Una prueba ejecutada en un snapshot anterior no se atribuye al commit de
referencia ni al estado presente sin repetir la verificación.

La expresión **«Pendiente de evidencia»** señala que la información no pudo confirmarse
con los materiales consultados. Cuando se utiliza, se indica qué falta y, cuando es
posible, qué comprobación permitiría resolverlo. Esta convención se aplica, entre otros
casos, a la confirmación del despliegue del commit de referencia. Los datos históricos se
identifican como históricos con fecha y commit; no se presentan como mediciones actuales.

---

## 5.4 Objetivos y alcance

### 5.4.1 Objetivo general

Diseñar, implementar y documentar una plataforma web que facilite la contratación de
servicios técnicos mediante solicitudes y ofertas comparables, perfiles con verificación
y reputación, seguimiento del trabajo y mecanismos trazables de pago, reclamo y supervisión,
con evidencia técnica vinculada al repositorio y a su snapshot de referencia.

### 5.4.2 Objetivos específicos

1. **Negocio:** describir el problema de contratación informal, la propuesta de valor para
   clientes y trabajadores, los actores y las reglas económicas y operativas documentadas.
2. **Requisitos:** organizar requerimientos funcionales y no funcionales, historias de
   usuario, criterios de aceptación, casos de uso y prioridades sin asignar identificadores
   inexistentes.
3. **Arquitectura:** explicar la solución cliente-servidor, el frontend SPA y el backend
   modular, así como las responsabilidades de sus componentes.
4. **Datos:** documentar el modelo de persistencia, sus entidades, relaciones, restricciones,
   índices y mecanismos reproducibles de esquema y datos de demostración.
5. **API:** describir los endpoints REST a partir de controladores, DTO y servicios,
   incluyendo métodos, rutas, entradas, respuestas, permisos y errores cuando la evidencia
   permita precisarlos.
6. **Seguridad:** exponer los controles de autenticación, autorización por rol, protección
   de credenciales, validación de entradas, manejo de archivos y configuración de secretos,
   además de sus limitaciones conocidas.
7. **Interfaces:** identificar los módulos por actor y explicar flujos, validaciones y
   resultados de uso, relacionándolos con capturas disponibles cuando existan.
8. **Pruebas:** presentar la estrategia y los resultados de pruebas con fecha, commit,
   alcance y herramientas, diferenciando resultados históricos de una ejecución actual.
9. **Despliegue e instalación:** detallar los requisitos, configuración, base de datos y
   ejecución local, y resumir la infraestructura de referencia sin atribuirle un despliegue
   no confirmado.
10. **Documentación y gestión:** consolidar responsabilidades, contribuciones, referencias
    y evidencias de forma coherente, trazable y útil para mantenimiento y evaluación.

### 5.4.3 Alcance incluido

El alcance funcional documentado comprende las capacidades siguientes:

| Área | Capacidades comprendidas |
|---|---|
| Identidad y acceso | Registro con OTP, autenticación mediante sesión JWT y control de acceso según rol. |
| Trabajadores | Perfil técnico, carga y revisión de documentación, verificación por niveles y búsqueda por zona o especialidad. |
| Contratación | Publicación de solicitudes con fotografías, recepción de ofertas, comparación y selección. |
| Ejecución | Seguimiento de estados, cierre del trabajo y registro del historial correspondiente. |
| Pagos | Cálculo de pago inicial y saldo, flujo de QR y registro de transferencia al trabajador; la operación bancaria real no forma parte del alcance. |
| Reputación | Calificaciones, comentarios, respuestas públicas y consulta de reputación. |
| Atención y control | Reclamos, revisión por supervisor, sanciones, devoluciones y gestión de clientes conflictivos. |
| Administración | Gestión de supervisores y zonas, parámetros de plataforma, alertas y reportes. |
| Ingeniería | Aplicación web, API REST, persistencia PostgreSQL, pruebas, documentación e instrucciones de instalación. |

El flujo económico documentado considera como configuración de referencia una comisión del
5 %, anticipo del 25 % y saldo del 75 %, con parámetros sujetos a configuración según las
reglas del sistema. Esos valores describen el modelo funcional documentado; no representan
una liquidación bancaria real ni deben interpretarse como garantía de que una transacción
externa se haya completado.

### 5.4.4 Alcance excluido

Quedan expresamente fuera del alcance de esta versión:

- Integración con una pasarela bancaria real o procesamiento financiero externo efectivo.
- Envío real de mensajes SMS para la entrega del código OTP.
- Aplicaciones móviles nativas para Android o iOS.
- Facturación electrónica y contabilidad formal.

La notación BPMN 2.0 sí forma parte de los entregables documentales: los cuatro
procesos principales se modelaron en `docs/bpmn/` como archivos XML con carriles,
eventos, tareas, compuertas y DI.

La exclusión de estas capacidades delimita la versión descrita y no impide que puedan
considerarse como evolución posterior del producto.

### 5.4.5 Supuestos

- Se dispone de un entorno compatible con Node.js 22 o superior, npm 10 o superior,
  PostgreSQL 14 o superior y Git para la instalación documentada.
- Los usuarios acceden a la aplicación web y operan conforme a los roles de cliente,
  trabajador, supervisor o superadministrador.
- La zona, especialidad y urgencia participan en la elegibilidad del servicio y en el
  cálculo de precio conforme a las reglas configuradas.
- La verificación, reputación, historial y mecanismos de reclamo aportan información para
  la toma de decisiones, pero no garantizan por sí solos la calidad material de un servicio.
- Las pruebas y cantidades consignadas pertenecen únicamente a los snapshots, fechas y
  entornos señalados; para establecer el estado actual se requiere volver a ejecutar la
  verificación sobre el commit correspondiente.
- La infraestructura identificada es una referencia documental; su disponibilidad y su
  correspondencia con el commit de referencia deben comprobarse al momento de la entrega.

### 5.4.6 Limitaciones conocidas

| Limitación | Efecto y tratamiento documental |
|---|---|
| Pago bancario simulado | La confirmación y transferencia se representan mediante el flujo de la aplicación; no se afirma que exista integración financiera efectiva. |
| SMS simulado | El OTP no se entrega mediante un proveedor SMS real en el alcance descrito. |
| OTP en memoria | El código vigente se mantiene en memoria; no se presenta como mecanismo persistente entre reinicios o instancias. |
| BPMN no ejecutable | Los cuatro procesos se entregan como modelos BPMN 2.0 XML en `docs/bpmn/`; describen el negocio y no están preparados para ejecutarse en un motor BPMN. |
| Despliegue del commit actual no confirmado | La infraestructura respondió en una verificación histórica; que el commit `73dc3e5aafb7f227a15db7f95d0bfceb450591e6` esté desplegado queda **Pendiente de evidencia**. |
| Resultados de pruebas del commit de referencia | Las tres suites se ejecutaron sobre `73dc3e5` el 12 de diciembre de 2026: 372/372 backend, 65/65 frontend y 25/25 e2e. Los builds y los recorridos manuales de navegador siguen siendo evidencia del snapshot `b8d5cc2` (11 de diciembre de 2026) y no se extrapolan al HEAD. |
| Estado actual no medido en esta consolidación | No se afirma disponibilidad actual, latencia vigente ni compatibilidad de servicios externos sin una comprobación fechada. |

### 5.4.7 Entregables

Los entregables documentales y técnicos considerados para el proyecto son:

1. Aplicación web Angular con módulos e interfaces orientados a los roles definidos.
2. Backend NestJS con API REST y módulos de autenticación, usuarios, trabajadores,
   solicitudes, pagos, reputación, reclamos, administración y servicios asociados.
3. Esquema PostgreSQL, migraciones y seed reproducible para datos de demostración.
4. Pruebas unitarias y e2e documentadas y ejecutadas sobre el commit de referencia, con sus
   resultados fechados.
5. README con instrucciones de instalación, configuración, ejecución y solución de problemas.
6. Documentación de negocio, requerimientos, base de datos, interfaces, despliegue,
   auditoría y matriz de pruebas, según los archivos disponibles en el repositorio.
7. Evidencias disponibles de interfaz, salud, despliegue y aceptación, presentadas con el
   alcance temporal y de commit que les corresponde.
8. Documento técnico final organizado en las secciones 5.1 a 5.17 y anexos, con trazabilidad
   explícita y marcas de «Pendiente de evidencia» para hechos no confirmados.

La completitud de cada entregable se evalúa contra la evidencia verificable, no únicamente
por su mención en esta lista. La confirmación de publicación del commit de referencia y
cualquier cifra de pruebas posterior requieren una nueva comprobación fechada.

<div style="page-break-after: always;"></div>

## 5.5 Modelo de negocio

### 5.5.1 Contexto y problemática

Arréglalo Ya es un mercado digital de servicios técnicos para el hogar que conecta clientes con trabajadores de oficios en Cochabamba, Bolivia. Su propósito de negocio es organizar la contratación de plomería, albañilería, electricidad y reparación de electrodomésticos mediante perfiles, ofertas, pagos trazables y mecanismos de supervisión.

La contratación informal presenta una asimetría de información. El cliente suele depender de recomendaciones personales y no dispone necesariamente de antecedentes verificables, referencias de precio ni un canal institucional para reclamar. El acuerdo económico puede quedar sujeto a negociación poco documentada, y el pago puede realizarse sin comprobantes ni mecanismos de seguimiento. Si el resultado no es satisfactorio, el cliente puede carecer de una instancia clara a la cual acudir.

El trabajador también enfrenta dificultades: no cuenta necesariamente con un canal digital para presentar sus capacidades, reputación e historial; invierte tiempo en cotizaciones que no se concretan; y asume el riesgo de impago o de conflictos posteriores. La plataforma busca reducir estas fricciones con un flujo común de publicación, oferta, selección, pago y cierre, sin eliminar la responsabilidad de validar la información presentada por los participantes.

| Situación observada | Efecto para los participantes | Respuesta prevista por la plataforma |
|---|---|---|
| Contratación basada en recomendaciones informales | El cliente dispone de información limitada para decidir si contrata | Perfil de trabajador, niveles de verificación y calificaciones públicas |
| Ausencia de precio de referencia | Negociación y posibles desacuerdos sobre el cobro | Ofertas comparables con precio, transporte y cotización final |
| Pago sin respaldo operativo | Dificultad para reconstruir lo pagado o resolver diferencias | Registro del pago inicial, saldo y comprobantes de transferencia |
| Falta de canal de reclamo | Problemas de calidad pueden quedar sin resolución formal | Reclamo con evidencia, plazos de respuesta y revisión supervisora |
| Riesgo de impago para el trabajador | El trabajador puede completar labores sin cobrar lo acordado | Pago fraccionado y seguimiento del estado de cierre y transferencia |
| Historial laboral fragmentado | La experiencia y el desempeño no son fácilmente demostrables | Reputación asociada a trabajos y calificaciones verificables |
| Conductas conflictivas de usuarios | Riesgo de repetición de incidentes y perjuicio comunitario | Registro de reportes y advertencia al alcanzar el umbral definido |

El documento de negocio consigna plazos operativos para reclamos: respuesta del trabajador dentro de 48 horas y resolución supervisora con SLA de 72 horas. Estos plazos y otros parámetros pueden depender de configuración; su valor aplicable debe interpretarse conforme a la configuración vigente al momento del proceso.

### 5.5.2 Propuesta de valor por actor

| Actor | Necesidad principal | Propuesta de valor | Resultado esperado |
|---|---|---|---|
| Cliente | Encontrar a una persona adecuada y contratar con mayor respaldo | Publica una necesidad por zona y especialidad, compara ofertas, consulta perfil y reputación, sigue el estado, realiza pagos trazables y puede calificar o reclamar dentro del plazo | Decisión informada, condiciones económicas visibles e historial del servicio |
| Trabajador | Acceder a oportunidades y demostrar experiencia | Recibe solicitudes pertinentes a su zona y especialidad, presenta ofertas, construye reputación verificable y consulta pagos y transferencias | Mayor visibilidad de su trabajo, trazabilidad de ingresos y reglas operativas explícitas |
| Supervisor | Resolver verificaciones y controversias de forma ordenada | Dispone de expedientes, reclamos y devoluciones que requieren revisión, con historial de actuaciones y plazos operativos | Decisiones registradas, atención de casos y aplicación consistente de reglas |
| Superadministrador | Mantener la operación y sus parámetros | Administra zonas, supervisores, parámetros de negocio y reportes de solicitudes, comisiones, devoluciones y reclamos | Capacidad de configuración y supervisión global con cambios registrados |

La propuesta se orienta a trazabilidad y coordinación; no debe entenderse como garantía absoluta de calidad del servicio, de solvencia de las partes ni de ejecución de una transferencia bancaria externa.

### 5.5.3 Stakeholders y roles del sistema

| Stakeholder | Interés | Influencia | Expectativa o responsabilidad |
|---|---|---|---|
| Cliente | Servicio confiable, precio comprensible y respaldo | Alta | Publicar necesidades, elegir ofertas, pagar, confirmar cierre y utilizar calificación o reclamo |
| Trabajador | Acceso a oportunidades, pago y reputación | Alta | Mantener perfil y documentos, ofertar cuando sea elegible, ejecutar el trabajo y responder cuando corresponda |
| Supervisor | Resolver verificaciones y conflictos | Media | Revisar expedientes, reclamos, sanciones y devoluciones dentro de los procesos establecidos |
| Superadministrador | Control operativo y configuración | Alta | Gestionar supervisores, zonas, configuración y reportes |
| Administración del negocio | Ingresos y crecimiento | Alta | Revisar indicadores e ingresos asociados a comisiones |
| Soporte y operaciones | Atender incidencias y continuidad | Media | Consultar estados e historial para dar seguimiento a incidencias |
| Entidades externas de verificación | Validez de información consultada | Externa / baja | La interacción con entidades como REJAP o bancos requiere uso correcto de sus datos; la plataforma no acredita por sí misma su validez legal |

| Rol del sistema | Código | Facultades de negocio descritas |
|---|---|---|
| Cliente | `CLIENTE` | Publicar solicitudes, seleccionar ofertas, realizar pagos, confirmar cierre, calificar y reclamar |
| Trabajador | `TRABAJADOR` | Completar perfil, presentar ofertas, ejecutar trabajos, responder calificaciones y atender reclamos |
| Supervisor | `SUPERVISOR` | Revisar verificaciones, resolver reclamos, aplicar sanciones y gestionar devoluciones |
| Superadministrador | `SUPERADMIN` | Administrar supervisores, zonas, configuración y reportes; puede acceder a funciones de supervisor según la jerarquía declarada |
| Sistema programado | No es usuario humano | Ejecutar tareas de expiración, avisos y escalamiento configurados |

Una cuenta puede asociarse a más de un rol, pero cada sesión expone un rol activo. La regla de selección del rol activo y sus implicaciones deben conservarse en la autorización del backend; el comportamiento documentado prioriza `CLIENTE` cuando existe también ese rol. Las cuentas demostrativas y sus credenciales no se reproducen aquí.

### 5.5.4 Modelo económico y reglas de dinero

El modelo contempla que el cliente pague el precio acordado del servicio, que la plataforma retenga una comisión y que el importe restante corresponda al trabajador. La comisión predeterminada documentada es el 5 % del total. El cliente abona inicialmente el 25 % al confirmar la oferta y completa el saldo del 75 % al finalizar el trabajo. Los importes se redondean a múltiplos de 0,5 bolivianos.

Para un precio base `P` y un servicio normal, las operaciones se expresan así:

```text
total = redondear_a_0,5(P)
pago_inicial = redondear_a_0,5(total × porcentaje_inicial)
comision = redondear_a_0,5(total × porcentaje_comision)
parte_trabajador_del_inicial = pago_inicial − comision
saldo = redondear_a_0,5(total − pago_inicial)
```

En un servicio urgente, antes de calcular los componentes económicos se multiplica el precio base por el factor urgente. El valor predeterminado consignado es `1,1`; debe tratarse como parámetro de negocio y no como constante inmutable.

| Concepto | Regla documentada |
|---|---|
| Comisión de plataforma | 5 % del total acordado, por defecto |
| Pago inicial | 25 % del total, por defecto, antes de confirmar la contratación |
| Saldo | 75 % restante, liquidado al cierre según el flujo previsto |
| Redondeo | Múltiplos de 0,5 Bs |
| Servicio urgente | Precio base multiplicado por factor 1,1 por defecto |
| Parámetros | Configurables por el superadministrador conforme a RF34/RF25 |
| Pagos existentes | Un cambio de configuración no altera pagos ya generados |

Ejemplo completo con precio base de 400 Bs, sin urgencia:

| Cálculo | Operación | Importe |
|---|---:|---:|
| Total acordado | 400 Bs | 400 Bs |
| Pago inicial | 400 × 25 % | 100 Bs |
| Comisión | 400 × 5 % | 20 Bs |
| Parte del trabajador correspondiente al inicial | 100 − 20 | 80 Bs |
| Saldo final | 400 − 100 | 300 Bs |

La suma del pago inicial y del saldo es 400 Bs; dentro del inicial, 20 Bs corresponden a la comisión y 80 Bs a la parte del trabajador descrita en el ejemplo. El ejemplo no implica que exista integración bancaria real: la pasarela bancaria externa está fuera del alcance y la confirmación puede ser simulada o manual.

Los parámetros configurables que el documento de negocio enumera incluyen comisión, porcentaje inicial, factor urgente, vigencia del QR, horas sin penalidad, días hábiles de devolución, plazos de cierre, caducidad, pausa, aviso de antecedentes, días de reclamo y SLA. La configuración debe aplicarse al generar una operación nueva y no recalcular pagos históricos ya generados.

### 5.5.5 Reglas de negocio

La tabla recoge reglas con identificadores usados en las fuentes y describe su efecto operativo. Cuando existe discrepancia entre numeración y significado en documentos distintos, se conserva el significado atribuido en cada fuente y se señala el dato como pendiente de conciliación, en vez de reinterpretarlo como hecho.

| Identificador | Enunciado | Efecto en el negocio |
|---|---|---|
| RN03 | La cancelación tardía del trabajador, a menos de dos horas de la cita, genera una falta y puede conducir a suspensión. | Se registra la falta y se deriva al esquema acumulativo de sanciones. |
| RN05 | Las faltas del trabajador se sancionan con días de suspensión según la serie de Fibonacci: 1, 2, 3, 5, 8, 13, 21 días. | La oferta queda impedida durante el período de suspensión correspondiente. |
| RN06 | Una solicitud sin trabajador se anula automáticamente al vencer o al superar el tope de urgencia configurado. | Una tarea programada cierra solicitudes que ya no deben permanecer disponibles. |
| RN07 | El cliente puede registrar un reclamo dentro de los siete días posteriores al cierre. | El sistema acepta el reclamo en plazo y rechaza los presentados fuera de él. |
| RN09 | La pausa del trabajador dura como máximo 30 días; si no se reactiva dentro de 60 días se produce la baja automática según la regla documentada. | Se limita la indisponibilidad voluntaria y se gestiona la reactivación o baja. |
| RN10 | Para ofertar, el trabajador debe estar activo, tener verificación de nivel igual o superior a 2, cuenta bancaria y antecedentes vigentes. | La elegibilidad se evalúa antes de aceptar una oferta. |
| RN12 | Se permite una calificación por día, por trabajo y por autor; el promedio considera cada trabajo como un voto. | Se evita multiplicar artificialmente la influencia de un trabajo en la reputación. |
| RN01–RN09, según configuración | Parámetros predeterminados documentados incluyen comisión 5 %, inicial 25 %, factor urgente 1,1, QR 30 minutos, cierre automático 48 horas, caducidad 30 días, tope urgente 3 días y respuesta del reclamo 48 h / SLA supervisor 72 h. | Sus valores pueden ser ajustables; el valor vigente debe consultarse en configuración y no inferirse de este documento. |
| RF29 asociado | El trabajador puede responder una calificación dentro de 48 horas y una sola vez. | La respuesta se publica una vez; fuera de plazo o ante un segundo intento se rechaza. |
| RF30 asociado | El reclamo dispone de respuesta del trabajador en 48 horas y resolución supervisora con SLA de 72 horas. | Se facilita el seguimiento y escalamiento del reclamo. |
| RF34 asociado | El superadministrador gestiona configuración y parámetros de operación. | Los cambios se registran y no modifican pagos ya generados. |

La numeración RN03, RN05, RN06, RN07, RN09 y RN10 aparece asociada a significados particulares en el documento de negocio; en requerimientos también se usa numeración RN para otras reglas o requerimientos no funcionales. La correspondencia canónica entre identificadores RN y reglas debe revisarse con el equipo antes de mantener una taxonomía única. Pendiente de evidencia: una especificación formal que resuelva toda posible diferencia de numeración entre artefactos.

### 5.5.6 Procesos del negocio

#### a) Contratación principal

El flujo inicia cuando el cliente publica una necesidad con especialidad, zona, descripción, fotos y condición de urgencia. Los trabajadores solo pueden ofertar si cumplen los requisitos de elegibilidad; el cliente compara las ofertas recibidas y elige una. La elección genera el pago inicial y el estado pendiente de pago. Tras la confirmación, el trabajador ejecuta la labor y el cliente confirma el cierre para habilitar la liquidación restante y la calificación.

```mermaid
flowchart TD
  A([Cliente se registra o inicia sesión]) --> B[Publica solicitud con especialidad, zona, descripción, fotos y urgencia]
  B --> C{¿Trabajador elegible según RN10?}
  C -- No --> D[El sistema impide ofertar]
  C -- Sí --> E[Trabajador presenta oferta con precio y transporte]
  E --> F[Cliente compara ofertas recibidas]
  F --> G[Cliente selecciona una oferta]
  G --> H[El sistema genera el pago inicial y resumen económico]
  H --> I{¿Pago inicial confirmado?}
  I -- No --> J[Solicitud permanece pendiente de pago]
  I -- Sí --> K[Solicitud confirmada]
  K --> L[Trabajador ejecuta el trabajo]
  L --> M[Trabajador marca el trabajo como terminado]
  M --> N[Cliente confirma el cierre]
  N --> O[Se registra cierre y se habilita saldo final]
  O --> P[Cliente puede calificar]
  P --> Q([Trabajo finalizado])
```

El diagrama distingue la elección de oferta de la confirmación del servicio: la solicitud no se considera confirmada hasta registrarse el pago inicial. La documentación no acredita el uso de una pasarela bancaria real; el proceso de pago debe leerse como el flujo funcional de la aplicación y no como liquidación externa garantizada.

#### b) Verificación de trabajador

El trabajador completa su perfil y presenta documentos de identidad y antecedentes. El supervisor revisa el expediente, aprueba o solicita información adicional, o rechaza documentación inválida. La aprobación eleva el nivel de verificación; por sí sola no sustituye las demás condiciones de elegibilidad para ofertar.

```mermaid
flowchart LR
  A([Trabajador se registra]) --> B[Completa perfil, especialidades y zonas]
  B --> C[Carga documentos de identidad y antecedentes]
  C --> D[Supervisor revisa el expediente]
  D --> E{¿Documentos válidos y suficientes?}
  E -- Sí --> F[Se actualiza el nivel de verificación]
  E -- No, faltan datos --> G[Estado REQUIERE_DATOS con motivo]
  E -- No, inválidos --> H[Estado RECHAZADO con motivo]
  G --> C
  F --> I{¿Cumple también RN10?}
  I -- Sí --> J[Puede ofertar mientras permanezca activo y elegible]
  I -- No --> K[No puede ofertar hasta cumplir los requisitos restantes]
```

La verificación es un proceso sujeto a revisión humana y al estado de los antecedentes, la cuenta bancaria y la actividad del perfil. La plataforma no debe presentar como validación legal concluyente aquello que dependa de una entidad externa o de comprobación todavía no evidenciada.

#### c) Reclamo y sanción

El cliente presenta el reclamo dentro de los siete días posteriores al cierre, incluyendo motivo y evidencia. El trabajador dispone del plazo operativo para responder. El caso pasa a revisión supervisora, que determina si corresponde una falta, una devolución, otra resolución o el rechazo del reclamo.

```mermaid
flowchart TD
  A([Cliente identifica un problema]) --> B{¿Reclama dentro de 7 días del cierre?}
  B -- No --> C[Se rechaza por extemporáneo]
  B -- Sí --> D[Registra motivo y evidencia]
  D --> E[Reclamo queda ABIERTO]
  E --> F[Trabajador dispone de hasta 48 h para responder]
  F --> G{¿Respondió dentro del plazo?}
  G -- No --> H[Se escala a revisión supervisora]
  G -- Sí --> I[Supervisor revisa ambas versiones y evidencia]
  H --> I
  I --> J{Decisión del supervisor}
  J -- Falta comprobada --> K[Se registra falta y suspensión conforme RN05]
  J -- Procede devolución --> L[Se registra devolución y resolución]
  J -- Improcedente --> M[Se rechaza el reclamo con resolución]
  K --> N([Caso resuelto con sanción])
  L --> O([Caso resuelto con devolución])
  M --> P([Caso resuelto sin devolución])
```

El SLA de resolución supervisora se documenta como 72 horas. Los tiempos se miden conforme a los parámetros aplicables; la evidencia no permite asumir que todo caso se resuelva automáticamente ni que la devolución se ejecute mediante una entidad bancaria real.

#### d) Cancelación con devolución

La consecuencia de cancelar depende del tiempo restante hasta la cita y de quién inicia la cancelación. Si faltan al menos dos horas, el flujo descrito prevé ausencia de penalidad y devolución del pago inicial. Si el aviso es tardío, la consecuencia varía: la cancelación del cliente puede implicar que no se devuelva el inicial y la del trabajador puede generar falta y suspensión.

```mermaid
flowchart TD
  A([Cliente o trabajador solicita cancelación]) --> B{¿Faltan al menos 2 h para la cita?}
  B -- Sí --> C[No se aplica penalidad según regla documentada]
  C --> D[Se programa la devolución del pago inicial]
  B -- No --> E{¿Quién cancela?}
  E -- Cliente --> F[El pago inicial no se devuelve según regla documentada]
  E -- Trabajador --> G[Se registra falta por cancelación tardía]
  G --> H[Se calcula suspensión acumulativa conforme RN05]
  D --> I([Cancelación registrada])
  F --> I
  H --> I
```

La regla expuesta describe el efecto de negocio, pero no detalla todos los estados intermedios de una devolución ni el método de liquidación. Los casos de devoluciones parciales, su ejecución y sus plazos requieren validación contra la configuración y el comportamiento implementado. No se infieren condiciones adicionales.

### 5.5.7 Máquina de estados de la solicitud

La solicitud recorre estados de publicación, recepción de ofertas, pago, ejecución y cierre. Las transiciones terminales alternativas son `ANULADA` —por vencimiento o tope de urgencia cuando no hay trabajador— y `CANCELADA`, asociada a una cancelación del proceso.

```mermaid
stateDiagram-v2
  [*] --> PUBLICADA
  PUBLICADA --> CON_OFERTAS: llega una oferta
  CON_OFERTAS --> PENDIENTE_PAGO: cliente elige oferta
  PENDIENTE_PAGO --> CONFIRMADA: pago inicial confirmado
  CONFIRMADA --> EN_PROGRESO: trabajador inicia
  EN_PROGRESO --> TERMINADA_TRABAJADOR: trabajador termina
  TERMINADA_TRABAJADOR --> FINALIZADA: cliente confirma cierre
  PUBLICADA --> ANULADA: vence o supera tope urgente (RN06)
  CON_OFERTAS --> ANULADA: vence o supera tope urgente (RN06)
  PENDIENTE_PAGO --> CANCELADA: cancelación
  CONFIRMADA --> CANCELADA: cancelación
  EN_PROGRESO --> CANCELADA: cancelación
  FINALIZADA --> [*]
  ANULADA --> [*]
  CANCELADA --> [*]
```

| Estado | Significado operativo | Transición de entrada documentada | Condición de salida |
|---|---|---|---|
| `PUBLICADA` | Solicitud publicada y disponible para recibir ofertas | Creación por el cliente | Primera oferta o vencimiento/tope urgente |
| `CON_OFERTAS` | Existe al menos una oferta recibida | Llega una oferta | Selección de oferta o vencimiento/tope urgente |
| `PENDIENTE_PAGO` | El cliente eligió una oferta y debe confirmarse el inicial | Selección de oferta | Pago inicial confirmado o cancelación |
| `CONFIRMADA` | Contratación confirmada tras pago inicial | Confirmación del pago | Inicio del trabajo o cancelación |
| `EN_PROGRESO` | El trabajador ejecuta el servicio | Inicio por el trabajador | Marca de trabajo terminado o cancelación |
| `TERMINADA_TRABAJADOR` | El trabajador declaró terminada la labor | Acción del trabajador | Confirmación de cierre por el cliente |
| `FINALIZADA` | El cliente confirmó el cierre | Confirmación del cliente | Estado terminal; se habilita calificación |
| `ANULADA` | Solicitud anulada automáticamente al vencer o superar el tope urgente | Expiración desde `PUBLICADA` o `CON_OFERTAS` | Estado terminal |
| `CANCELADA` | Solicitud cancelada durante el ciclo contratado | Cancelación desde `PENDIENTE_PAGO`, `CONFIRMADA` o `EN_PROGRESO` | Estado terminal; pueden corresponder efectos económicos o sanciones |

La documentación no detalla transiciones de edición, reactivación o reapertura; no se agregan al diagrama. Los nombres de estado son los consignados en la máquina de estados de negocio.

### 5.5.8 Indicadores clave de desempeño

| KPI | Fórmula documentada | Utilidad de gestión |
|---|---|---|
| Tasa de cierre | Solicitudes finalizadas / solicitudes publicadas | Observar la conversión general del mercado |
| Tiempo medio hasta primera oferta | Suma del tiempo entre publicación y primera oferta / número de solicitudes con oferta | Evaluar liquidez y velocidad de respuesta |
| Ticket promedio | Suma del total acordado / número de servicios considerados | Caracterizar el valor de las operaciones |
| Comisión acumulada | Suma de comisiones del 5 % | Estimar el ingreso de plataforma asociado a transacciones |
| Tasa de reclamo | Reclamos / solicitudes finalizadas | Vigilar calidad y controversias |
| Reclamos fuera de SLA | Reclamos que exceden 72 h sin resolverse | Detectar atrasos en la operación supervisora |
| Trabajadores verificados | Trabajadores con nivel ≥ 2 / total de trabajadores | Observar cobertura de perfiles con verificación suficiente |
| Devoluciones pendientes | Número de devoluciones no completadas | Vigilar exposición y carga de resolución financiera |

Las fórmulas requieren definiciones de período, denominadores y tratamiento de datos faltantes para producir reportes comparables. Dichas definiciones no están precisadas en las fuentes; Pendiente de evidencia: ficha técnica de cada KPI con período, filtros, fuente de datos y responsable de revisión.

### 5.5.9 Supuestos, riesgos y limitaciones

| Tipo | Elemento | Implicación y tratamiento |
|---|---|---|
| Supuesto | Los pagos se confirman mediante QR, webhook o validación manual del flujo actual | No se considera una integración bancaria real ni se promete liquidación externa automática |
| Supuesto | El trabajador aporta documentos válidos | La revisión y la responsabilidad de operación no se sustituyen por la mera carga de archivos |
| Supuesto | Los montos se expresan en bolivianos | Aplicar el redondeo documentado de 0,5 Bs |
| Riesgo | Suplantación de identidad | Mitigar mediante niveles de verificación y revisión de antecedentes; la efectividad requiere evidencia operativa |
| Riesgo | Impago del saldo | Mitigar mediante seguimiento del cierre y pagos; persiste el límite de no tener pasarela real |
| Riesgo | Clientes conflictivos | Registrar reportes acumulados y mostrar advertencia sin exponer información privada |
| Riesgo | Cancelación tardía | Aplicar reglas de penalidad y sanción progresiva descritas |
| Limitación | Fuera de alcance la pasarela bancaria real | Los estados funcionales de pago no equivalen a confirmación bancaria definitiva |
| Limitación | Validación legal externa | La vigencia o autenticidad de antecedentes depende de evidencia externa que debe verificarse |
| Limitación | Parámetros configurables | Los valores predeterminados no deben confundirse con valores necesariamente vigentes en cada entorno |

**Correspondencia con BPMN 2.0.** Los procesos anteriores se describen con una notación de flujo equivalente. Su lectura en BPMN 2.0 se precisa en la tabla siguiente, de modo que cada actividad, decisión y evento final pueda trasladarse a un modelo BPMN sin reinterpretar el negocio.

| Proceso | Participantes (pools/carriles) | Evento de inicio | Tareas principales | Compuertas exclusivas | Eventos de fin |
|---|---|---|---|---|---|
| Contratación principal | Cliente, Trabajador, Sistema | Cliente inicia sesión o se registra | Publicar solicitud; ofertar; comparar ofertas; elegir oferta; generar pago inicial; confirmar pago; ejecutar trabajo; marcar terminado; confirmar cierre; calificar | ¿Trabajador elegible?; ¿pago inicial confirmado? | Trabajo finalizado; solicitud pendiente de pago |
| Verificación de trabajador | Trabajador, Supervisor, Sistema | Trabajador se registra | Completar perfil; cargar documentos; revisar expediente; actualizar nivel; evaluar elegibilidad | ¿Documentos válidos y suficientes?; ¿cumple también los requisitos de elegibilidad? | Trabajador habilitado para ofertar; expediente con datos requeridos; expediente rechazado |
| Reclamo y sanción | Cliente, Trabajador, Supervisor, Sistema | Cliente identifica un problema | Registrar reclamo y evidencia; responder; revisar versiones; decidir; registrar falta, devolución o rechazo | ¿Reclama dentro de 7 días?; ¿respondió en plazo?; ¿decisión del supervisor? | Caso resuelto con sanción, con devolución o sin devolución; reclamo extemporáneo |
| Cancelación con devolución | Cliente, Trabajador, Sistema | Cliente o trabajador solicita cancelación | Evaluar tiempo restante; programar devolución; registrar falta; calcular suspensión | ¿Faltan al menos 2 h?; ¿quién cancela? | Cancelación registrada con o sin devolución |

**Modelos BPMN 2.0 entregados.** Los cuatro procesos se formalizaron como archivos BPMN 2.0 XML en `docs/bpmn/`, con carriles, eventos, tareas, compuertas y DI para su visualización. La tabla siguiente enlaza cada modelo y resume su alcance.

| Proceso | Archivo | Contenido modelado |
|---|---|---|
| Contratación principal | [`01-contratacion-principal.bpmn`](docs/bpmn/01-contratacion-principal.bpmn) | Inicio de sesión, publicación, elegibilidad RN10, oferta, comparación, elección, pago inicial, ejecución, cierre, liberación de saldo y calificación |
| Verificación del trabajador | [`02-verificacion-trabajador.bpmn`](docs/bpmn/02-verificacion-trabajador.bpmn) | Perfil, carga documental, revisión supervisora, subsanación, actualización de nivel y habilitación para ofertar |
| Reclamo y sanción | [`03-reclamo-sancion.bpmn`](docs/bpmn/03-reclamo-sancion.bpmn) | Plazo de siete días, registro, respuesta en 48 h, escalamiento, revisión con SLA de 72 h y decisión con sanción, devolución o rechazo |
| Cancelación con devolución | [`04-cancelacion-devolucion.bpmn`](docs/bpmn/04-cancelacion-devolucion.bpmn) | Anticipación de dos horas, devolución sin penalidad, penalidad del cliente y falta con suspensión del trabajador |

Los archivos usan `bpmn:definitions`, `bpmn:collaboration`, `bpmn:process`, `bpmn:laneSet` y `bpmndi:BPMNDiagram`. Se validó que el XML esté bien formado, que todos los `sequenceFlow` apunten a elementos existentes y que los eventos de fin no tengan salidas. La carpeta incluye un [`README.md`](docs/bpmn/README.md) con instrucciones de apertura y alcance.

**Límite de los modelos.** Son modelos de negocio no ejecutables (`isExecutable="false"`). No reemplazan la implementación del código ni modelan como participantes separados a la pasarela bancaria, el proveedor SMS o el REJAP, que en el sistema son simulados o validados manualmente. Las reglas RN03, RN05, RN07, RN10 y RN12 se indican en las actividades y compuertas; su implementación verificable está en el código y en las pruebas.

## 5.6 Requerimientos

### 5.6.1 Actores y alcance

La especificación cubre las capacidades funcionales documentadas para el ciclo de solicitud y contratación, verificación de trabajadores, pagos funcionales, cierre, reputación, reclamos, sanciones, devoluciones y administración. Los actores que interactúan directamente son visitante, cliente, trabajador, supervisor y superadministrador; además, el sistema programado ejecuta tareas de mantenimiento y alertas.

| Actor | Alcance de interacción |
|---|---|
| Visitante | Registro, verificación de teléfono e inicio de sesión |
| Cliente | Publicación de solicitudes, selección de ofertas, pagos funcionales, cierre, calificación y reclamo |
| Trabajador | Perfil, documentos, ofertas, ejecución de trabajos, respuestas y consulta de pagos |
| Supervisor | Verificación de expedientes, reclamos, sanciones y devoluciones |
| Superadministrador | Gestión de supervisores, zonas, parámetros y reportes |
| Sistema programado (cron) | Anulación por vencimiento, avisos de antecedentes y escalamiento de reclamos según configuración |

**Incluido:** autenticación con OTP y sesión JWT; control por roles; perfiles y verificación de trabajadores; búsqueda por zona y especialidad; solicitudes con fotos; ofertas; precios e incrementos; selección; pago inicial del 25 %, saldo del 75 %, QR y transferencia funcional; seguimiento y cierre; calificaciones y respuestas; reclamos, sanciones, devoluciones y clientes conflictivos; administración y reportes.

**Fuera de alcance:** integración real con una pasarela bancaria, envío real de SMS, aplicaciones móviles nativas y facturación electrónica. La confirmación de pago y el OTP deben entenderse dentro de los mecanismos actuales de desarrollo/flujo, no como evidencia de servicios externos reales.

### 5.6.2 Requerimientos funcionales identificados

La fuente asigna identificadores explícitos a doce RF. La prioridad de origen figura como “Alta” o “Media”; la tabla conserva esos valores y añade una equivalencia orientativa con MoSCoW para consolidar el plan. Esa equivalencia no reemplaza la prioridad formal del documento fuente.

| ID | Nombre | Descripción | Prioridad (origen / MoSCoW consolidado) | Criterio de aceptación resumido |
|---|---|---|---|---|
| RF05 | Pausar perfil | El trabajador activo y sin trabajos en curso puede pausar su perfil hasta 30 días y reactivarlo antes de la baja automática. | Alta / Should | Un trabajador elegible pausa; el perfil queda `PAUSADO`, no recibe trabajos y respeta límite y reactivación. |
| RF06 | Eliminar cuenta | El usuario puede solicitar eliminación; sin historial se anonimiza y con historial se bloquea conservando trazabilidad. | Media / Could | El sistema aplica anonimización sin historial y bloqueo con historial, preservando registros financieros y laborales. |
| RF07 | Gestionar supervisores | Solo el superadministrador crea, actualiza, desactiva y reactiva cuentas de supervisor. | Alta / Must | `SUPERADMIN` realiza las operaciones autorizadas; otro rol recibe denegación. |
| RF10 | Aviso de antecedentes | Una tarea diaria revisa antecedentes próximos a vencer y bloquea o avisa según plazo configurado. | Alta / Could | La tarea detecta vencimientos próximos y aplica aviso/bloqueo conforme al parámetro vigente. |
| RF15 | Anular solicitudes vencidas | Las solicitudes sin trabajador se anulan al vencer o superar el tope de urgencia. | Alta / Must | Una tarea programada cambia a estado anulado las solicitudes que cumplen condición. |
| RF25 | Configurar parámetros económicos | Comisión, pago inicial y factor urgente son configurables y se aplican al generar pagos. | Alta / Must | Una operación nueva usa los parámetros vigentes; pagos ya generados no se recalculan. |
| RF28 | Calificar trabajo | El cliente califica trabajo finalizado, con límite de una calificación por día, trabajo y autor; reputación pública. | Alta / Must | Se acepta calificación válida posterior al cierre y se rechazan duplicados no permitidos. |
| RF29 | Responder calificación | El trabajador responde públicamente dentro de 48 horas y solo una vez. | Media / Should | Una respuesta en plazo se publica; fuera de plazo o repetida se rechaza. |
| RF30 | Gestionar reclamos | Cliente reclama dentro de 7 días; trabajador responde en 48 h y supervisor resuelve con SLA de 72 h. | Alta / Must | Reclamo en plazo se registra, admite respuesta y escalamiento; fuera de plazo se rechaza. |
| RF31 | Aplicar sanciones | El supervisor registra faltas comprobadas y el sistema calcula suspensión con Fibonacci. | Alta / Should | La falta comprobada produce duración según secuencia configurada/documentada e impide ofertar durante suspensión. |
| RF32 | Gestionar clientes conflictivos | El sistema registra reportes y advierte al alcanzar tres o más, sin divulgar datos privados. | Media / Should | Se contabilizan reportes y se muestra advertencia al umbral sin exposición de datos personales. |
| RF34 | Administración y reportes | Superadministrador gestiona zonas, supervisores, configuración y reportes de solicitudes, comisiones, devoluciones y reclamos. | Alta / Should | Operaciones restringidas al rol y cambios de configuración quedan registrados. |

La fuente menciona capacidades implementadas sin identificador RF explícito; no se les asigna un identificador nuevo en esta especificación. Entre ellas están registro OTP y login JWT, recuperación de contraseña/verificación telefónica, publicación y consulta de solicitudes, ofertas, elección, precios e incrementos, pagos, verificación documental, búsqueda de trabajadores, reputación y almacenamiento de archivos.

### 5.6.3 Requerimientos no funcionales

Los criterios siguientes reproducen las verificaciones declaradas. Las mediciones históricas se identifican con fecha y commit para evitar presentarlas como resultados del estado actual. Cuando la fuente no define un umbral cuantitativo o prueba reproducible, se indica expresamente.

| ID | Categoría | Requerimiento | Métrica o criterio verificable |
|---|---|---|---|
| RNF05 | Seguridad | No versionar secretos ni archivos `.env`. | Inspección del repositorio: `.gitignore` excluye `.env` y `.env.*`; se versiona únicamente plantilla de ejemplo sin secretos. |
| RNF06 | Seguridad | Inyectar configuración sensible desde variables de entorno. | Revisar configuración de aplicación para confirmar lectura mediante `ConfigService`/`process.env`; no incluir valores secretos en documentación. |
| RNF-S1 | Seguridad | Almacenar contraseñas usando bcrypt con costo 12. | Inspeccionar `AuthService` y seed; verificar que no exista almacenamiento ni respuesta en texto plano. |
| RNF-S2 | Seguridad | Proteger rutas con JWT válido y rol autorizado. | Ejecutar casos CP-06…CP-11, CP-17 y CP-21…CP-24; esperado: acceso autorizado o 401/403 conforme al caso. |
| RNF-S3 | Seguridad | Cifrar números de cuenta bancaria con AES-256-GCM. | Comprobar implementación `cifrar-cuenta.ts` y persistencia en columna `numero_cuenta_cifrado`; prueba de lectura/escritura cifrada. |
| RNF-S4 | Seguridad | Mantener privados los documentos de verificación. | Almacenamiento privado y URL firmada de 300 s servida solo por endpoint autorizado; prueba de acceso no autorizado denegado. |
| RNF-P1 | Rendimiento | Acelerar listados mediante índices en campos de filtrado. | Verificar los 18 índices declarados en `db/schema.sql`; umbral temporal por consulta: Pendiente de evidencia. |
| RNF-P2 | Rendimiento | Ejecutar suite e2e completa en segundos. | Referencia de la fuente: 25/25 en aproximadamente 7 s; resultado histórico de la validación documentada, no garantía para otro entorno. |
| RNF-U1 | Usabilidad | Cada acción informa éxito o error y no hay botones sin comportamiento. | Auditoría funcional y recorrido manual de acciones principales; cobertura exhaustiva por pantalla: Pendiente de evidencia. |
| RNF-U2 | Usabilidad | Mostrar acciones coherentes con el rol autorizado. | Revisar `authGuard`, `publicOnlyGuard` y `roleGuard`; probar acceso visual y backend por rol. |
| RNF-C1 | Compatibilidad | Backend y frontend ejecutables en Windows, Linux y macOS. | Ejecutar instalación, pruebas y build en cada sistema operativo; evidencia multiplataforma completa: Pendiente de evidencia. |
| RNF-C2 | Compatibilidad | Utilizar PostgreSQL estándar. | Pruebas declaradas en PostgreSQL 19 en la fuente; compatibilidad específica con otras versiones ≥14: Pendiente de evidencia por versión. |
| RNF-M1 | Mantenibilidad | Mantener esquema reproducible y migraciones numeradas. | Verificar `db/schema.sql`, `db/migrations/` y ejecución reproducible desde base vacía. |
| RNF-M2 | Mantenibilidad | Disponer de pruebas unitarias y e2e automatizadas. | Unitarias del commit de referencia `73dc3e5` ejecutadas el 12-dic-2026: 372/372 backend y 65/65 frontend. E2E: 25/25 en cinco archivos, evidencia histórica del 11-dic-2026 sobre `b8d5cc2`; la suite e2e del HEAD no llegó a ejecutarse por falta de `.env` local. |
| RNF-A1 | Disponibilidad | Las tareas programadas reintentan y no detienen el servicio si fallan. | Revisar manejo de errores en tareas de reclamos SLA y anulación; umbral de disponibilidad cuantitativo: Pendiente de evidencia. |

### 5.6.4 Historias de usuario

| ID | Historia | Resultado de valor |
|---|---|---|
| US-01 | Como visitante, quiero registrarme con mi teléfono e iniciar sesión con contraseña para usar la plataforma según mi rol. | Acceso autenticado y rol activo. |
| US-02 | Como cliente, quiero publicar una solicitud con especialidad, zona, descripción, fotos y urgencia para recibir ofertas. | Necesidad disponible para trabajadores elegibles. |
| US-03 | Como trabajador, quiero enviar una oferta con precio y transporte para optar al trabajo. | Oferta comparable por el cliente. |
| US-04 | Como cliente, quiero elegir una oferta y pagar el inicial para confirmar el trabajo. | Contratación confirmada con resumen económico. |
| US-05 | Como trabajador, quiero marcar el trabajo terminado y, como cliente, confirmar el cierre para liberar el saldo. | Cierre registrado y calificación habilitada. |
| US-06 | Como cliente quiero calificar el trabajo y como trabajador responder para construir reputación. | Reputación basada en trabajos y respuesta pública sujeta a plazo. |
| US-07 | Como cliente, quiero reclamar un trabajo para obtener una resolución. | Caso con evidencia, respuesta y resolución. |
| US-08 | Como supervisor, quiero aplicar una falta comprobada para proteger a los clientes. | Sanción calculada y registrada. |
| US-09 | Como supervisor, quiero revisar documentos para habilitar técnicos confiables. | Nivel de verificación actualizado con decisión trazable. |
| US-10 | Como superadministrador, quiero gestionar supervisores, zonas y parámetros para operar el negocio. | Operación administrativa restringida y auditable. |
| US-11 | Como trabajador, quiero pausar mi perfil para dejar de recibir trabajos temporalmente. | Indisponibilidad temporal controlada. |
| US-12 | Como usuario, quiero eliminar mi cuenta para retirar mis datos. | Anonimización o bloqueo según historial, preservando trazabilidad. |

#### Criterios de aceptación por historia

**US-01 — Registro e inicio de sesión**

- **Dado** un teléfono registrado y la contraseña correcta, **cuando** inicio sesión, **entonces** recibo un `access_token` y el rol activo.
- **Dado** una contraseña incorrecta, **cuando** inicio sesión, **entonces** recibo `401` sin que la respuesta revele si el teléfono está registrado.
- **Dado** cinco intentos fallidos, **cuando** vuelvo a intentar, **entonces** la cuenta queda bloqueada durante 15 minutos.

**US-02 — Publicar una solicitud**

- **Dado** los datos completos y válidos, **cuando** publico, **entonces** queda `PUBLICADA` y aparece en mis solicitudes.
- **Dado** un formulario vacío o con campos no permitidos, **cuando** publico, **entonces** recibo `400`.
- **Dado** que la solicitud es urgente, **cuando** el sistema la registra, **entonces** aplica el tope de urgencia configurado.

**US-03 — Ofertar un trabajo**

- **Dado** un trabajador activo, verificado al menos en nivel 2, con cuenta bancaria y antecedentes vigentes, **cuando** oferta, **entonces** la oferta queda `ENVIADA`.
- **Dado** un trabajador que incumple una condición de elegibilidad, **cuando** intenta ofertar, **entonces** la operación se rechaza indicando el motivo permitido.
- **Dado** que ese trabajador ya ofertó la misma solicitud, **cuando** intenta repetirlo, **entonces** no se crea una oferta duplicada.

**US-04 — Elegir oferta y pagar el 25 %**

- **Dado** una oferta `ENVIADA`, **cuando** el cliente la elige, **entonces** la solicitud pasa a `PENDIENTE_PAGO` y se calcula inicial, comisión y saldo.
- **Dado** el pago inicial confirmado, **cuando** el sistema procesa la confirmación, **entonces** la solicitud pasa a `CONFIRMADA`.
- **Dado** un servicio urgente, **cuando** se calcula el total, **entonces** se aplica el factor urgente vigente.

**US-05 — Ejecutar y cerrar el trabajo**

- **Dado** una solicitud `EN_PROGRESO`, **cuando** el trabajador la marca terminada, **entonces** pasa a `TERMINADA_TRABAJADOR`.
- **Dado** una solicitud `TERMINADA_TRABAJADOR`, **cuando** el cliente confirma, **entonces** pasa a `FINALIZADA` y registra el cierre.
- **Dado** un cierre registrado, **cuando** el cliente consulta la solicitud, **entonces** se habilita la calificación.

**US-06 — Calificar y responder**

- **Dado** un trabajo `FINALIZADA`, **cuando** el cliente califica con 1–5 estrellas, **entonces** se guarda una calificación respetando límite por día, trabajo y autor.
- **Dado** una calificación recibida, **cuando** el trabajador responde dentro de 48 horas, **entonces** la respuesta se publica una sola vez.
- **Dado** que pasaron más de 48 horas o ya existe respuesta, **cuando** el trabajador intenta responder, **entonces** se rechaza la operación.

**US-07 — Reclamar**

- **Dado** un cierre ocurrido dentro de los últimos siete días, **cuando** el cliente registra reclamo con evidencia, **entonces** el reclamo queda `ABIERTO`.
- **Dado** un cierre fuera de ese plazo, **cuando** el cliente reclama, **entonces** el sistema rechaza la solicitud.
- **Dado** que transcurren 48 horas sin respuesta del trabajador, **cuando** se revisa el caso, **entonces** se deriva a supervisor conforme al SLA de 72 horas.

**US-08 — Aplicar una sanción**

- **Dado** un reclamo con falta comprobada, **cuando** el supervisor aplica sanción, **entonces** se calcula la suspensión mediante la secuencia de Fibonacci documentada.
- **Dado** un trabajador sancionado, **cuando** intenta ofertar durante la suspensión, **entonces** el sistema impide la oferta.

**US-09 — Verificar trabajadores**

- **Dado** un expediente cargado, **cuando** el supervisor lo aprueba, **entonces** sube el nivel de verificación y se permite ofertar solo si también se cumple RN10.
- **Dado** documentos inválidos o incompletos, **cuando** el supervisor revisa, **entonces** marca `REQUIERE_DATOS` o `RECHAZADO` y consigna motivo.

**US-10 — Administrar la plataforma**

- **Dado** un usuario con rol `SUPERADMIN`, **cuando** crea un supervisor, **entonces** se registra una cuenta con ese rol.
- **Dado** un cambio de configuración, **cuando** se guarda, **entonces** queda constancia en el historial.
- **Dado** un usuario con otro rol, **cuando** accede a `/admin/*`, **entonces** recibe `403`.

**US-11 — Pausar el perfil**

- **Dado** un trabajador activo sin trabajos en curso, **cuando** pausa el perfil, **entonces** queda `PAUSADO` por un máximo de 30 días.
- **Dado** que transcurren 60 días sin reactivación, **cuando** se ejecuta la regla aplicable, **entonces** se da de baja conforme a RN09.

**US-12 — Eliminar la cuenta**

- **Dado** un usuario sin historial, **cuando** elimina su cuenta, **entonces** los datos se anonimizan conforme al flujo.
- **Dado** un usuario con historial, **cuando** elimina su cuenta, **entonces** se bloquea conservando la trazabilidad de pagos y trabajos.

### 5.6.5 Casos de uso

| ID | Caso de uso | Actor principal | Precondición | Flujo principal | Postcondición |
|---|---|---|---|---|---|
| UC-01 | Iniciar sesión | Visitante | Cuenta activa | Presenta teléfono y contraseña; el sistema valida y emite sesión JWT | Sesión iniciada con rol activo |
| UC-02 | Publicar solicitud | Cliente | Sesión activa de cliente | Introduce datos, zona y especialidad; confirma publicación | Solicitud `PUBLICADA` |
| UC-03 | Ofertar | Trabajador | Sesión activa y RN10 cumplida | Selecciona solicitud elegible e ingresa precio y transporte | Oferta `ENVIADA` |
| UC-04 | Contratar y pagar | Cliente | Solicitud con oferta `ENVIADA` | Elige oferta, revisa cálculo y paga inicial | Solicitud `CONFIRMADA` y pago registrado |
| UC-05 | Cerrar trabajo | Trabajador y cliente | Trabajo en progreso | Trabajador marca terminado; cliente confirma cierre | Solicitud `FINALIZADA` |
| UC-06 | Calificar | Cliente | Trabajo finalizado | Registra estrellas y comentario | Calificación registrada |
| UC-07 | Reclamar | Cliente | Cierre de siete días o menos | Registra motivo y evidencia; trabajador/supervisor atienden | Reclamo `ABIERTO` y luego resuelto según decisión |
| UC-08 | Resolver reclamo | Supervisor | Reclamo escalado o en revisión | Examina evidencia y respuestas, decide resolución | Reclamo resuelto, con falta/devolución si corresponde |
| UC-09 | Verificar trabajador | Supervisor | Expediente documental cargado | Revisa documentos y aprueba, solicita datos o rechaza | Nivel o estado de verificación actualizado |
| UC-10 | Configurar plataforma | Superadministrador | Sesión `SUPERADMIN` | Edita parámetros o administra datos permitidos y guarda | Configuración vigente e historial actualizado |

#### Diagrama de casos de uso

El siguiente diagrama resume los actores del sistema y los casos de uso que cada uno puede iniciar. Los identificadores coinciden con la tabla anterior y con la matriz de trazabilidad.

```mermaid
flowchart LR
    V(["Visitante"])
    C(["Cliente"])
    T(["Trabajador"])
    S(["Supervisor"])
    A(["Superadministrador"])

    subgraph SYS["Sistema Arreglalo Ya"]
        UC1(["UC-01 Iniciar sesion"])
        UC2(["UC-02 Publicar solicitud"])
        UC3(["UC-03 Ofertar"])
        UC4(["UC-04 Contratar y pagar"])
        UC5(["UC-05 Cerrar trabajo"])
        UC6(["UC-06 Calificar"])
        UC7(["UC-07 Reclamar"])
        UC8(["UC-08 Resolver reclamo"])
        UC9(["UC-09 Verificar trabajador"])
        UC10(["UC-10 Configurar plataforma"])
    end

    V --> UC1
    C --> UC1
    C --> UC2
    C --> UC4
    C --> UC6
    C --> UC7
    T --> UC1
    T --> UC3
    T --> UC5
    S --> UC1
    S --> UC8
    S --> UC9
    A --> UC1
    A --> UC10
    UC4 -.->|"incluye ofertar"| UC3
    UC8 -.->|"atiende reclamo"| UC7
```

#### Desarrollo detallado de UC-04 — Contratar y pagar

**Actores:** cliente como actor principal y sistema como actor de soporte.

**Precondición:** la solicitud se encuentra en `CON_OFERTAS` y contiene al menos una oferta `ENVIADA`. El cliente está autenticado y autorizado para operar sobre esa solicitud.

**Flujo principal:**

1. El cliente abre el detalle de su solicitud.
2. El sistema presenta las ofertas disponibles con precio y transporte.
3. El cliente selecciona una oferta.
4. El sistema establece la selección y cambia la solicitud a `PENDIENTE_PAGO`.
5. El sistema calcula el total, el 25 % inicial, la comisión predeterminada del 5 % y el saldo del 75 %, aplicando el factor urgente si corresponde y el redondeo a 0,5 Bs.
6. El sistema genera el QR conforme a la vigencia configurada y muestra el resumen económico.
7. El cliente realiza la acción de confirmación de pago inicial prevista por el flujo funcional.
8. El sistema registra el pago y, una vez confirmada la operación, cambia la solicitud a `CONFIRMADA`.
9. El sistema permite que el trabajador inicie la ejecución.

**Alternativas y excepciones:**

- Si el pago no se confirma, la solicitud permanece `PENDIENTE_PAGO`.
- Si vence el QR, se regenera según `minutos_vigencia_qr`.
- Si el usuario no tiene acceso a la solicitud, la operación debe denegarse conforme a autorización por recurso.
- Si la oferta o solicitud deja de ser elegible, el sistema debe informar el error; el detalle concreto de cada conflicto depende de las validaciones implementadas.
- La pasarela bancaria real no está incluida; la confirmación funcional no acredita por sí sola transferencia externa.

**Postcondición:** solicitud confirmada y pago inicial registrado; los componentes económicos quedan asociados al pago generado y no se alteran por cambios posteriores de configuración.

#### Desarrollo detallado de UC-07 — Reclamar

**Actores:** cliente como actor principal; trabajador y supervisor participan en respuesta y resolución.

**Precondición:** existe una solicitud `FINALIZADA` y el cierre ocurrió hace siete días o menos. El cliente está autenticado y tiene relación autorizada con el trabajo.

**Flujo principal:**

1. El cliente selecciona el trabajo finalizado y registra motivo y evidencia fotográfica.
2. El sistema valida el plazo, la relación del cliente con la solicitud y los datos requeridos.
3. El sistema crea el reclamo con estado `ABIERTO`.
4. El trabajador recibe el caso y dispone de hasta 48 horas para responder.
5. El supervisor revisa el caso, especialmente si no hay respuesta o si corresponde escalamiento.
6. El supervisor analiza la información y decide si hay falta comprobada, si corresponde devolución o si el reclamo es improcedente.
7. El sistema registra decisión y, cuando corresponda, sanción o devolución.

**Alternativas y excepciones:**

- Reclamo fuera del plazo: se rechaza con error de validación (la fuente especifica `400`).
- Evidencia faltante: la validación del DTO impide registrar el reclamo.
- Sin respuesta del trabajador en 48 horas: el caso pasa a revisión supervisora.
- El SLA supervisor documentado es 72 horas; el cumplimiento observado debe demostrarse con mediciones, no presumirse.

**Postcondición:** el reclamo queda resuelto; puede quedar asociada una sanción, devolución o decisión de rechazo. La ejecución bancaria de una devolución no se da por supuesta.

### 5.6.6 Priorización MoSCoW consolidada

La matriz siguiente consolida prioridades funcionales del documento y las capacidades base requeridas para el flujo del producto. Para los RF explícitos se conserva la clasificación de origen y se agrupa la implementación por prioridad de entrega. La clasificación no constituye una nueva promesa de alcance contractual.

| Prioridad | Requerimientos/capacidades | Justificación documentada |
|---|---|---|
| Must | Autenticación y roles; publicar solicitud; ofertar; elegir oferta; pago inicial; cierre; calificación RF28; verificación; reclamos RF30; configuración básica y administración necesaria para operar; RF07, RF15, RF25 | Permiten recorrer el ciclo principal y asegurar acceso autorizado, selección y reglas básicas de operación |
| Should | Respuesta a calificación RF29; sanciones RF31; clientes conflictivos RF32; reportes de RF34; pausa RF05 | Amplían protección comunitaria y herramientas operativas; la fuente las clasifica como prioridad intermedia o secundaria |
| Could | Eliminación/anonimización RF06; avisos de antecedentes RF10; historial de configuración cuando se considera capacidad separada | Aportan controles complementarios; el documento fuente asigna prioridad media a RF06 y alta a RF10, pero su tabla MoSCoW los ubica como Could; discrepancia pendiente de conciliación |
| Won't (esta versión) | Pasarela bancaria real; aplicación móvil nativa; facturación electrónica | Exclusiones explícitas del alcance |

La tabla fuente de requerimientos asigna “Alta” a RF10, mientras que la priorización MoSCoW lo incluye en Could. También trata RF34 como Alta, pero MoSCoW separa algunas de sus capacidades de reporte como Should. Esta consolidación preserva la discrepancia para revisión; no resuelve unilateralmente prioridades contradictorias.

### 5.6.7 Matriz de trazabilidad RF → US → UC → CP → archivo

La trazabilidad que sigue reproduce las relaciones documentadas y distingue los casos de prueba automatizados de los nombres de archivo. Cuando el documento fuente no establece una relación para un RF, se indica con guion y no se inventa una prueba. La matriz de pruebas citada corresponde al snapshot del 11-dic-2026 sobre `b8d5cc2`, salvo que se indique otra cosa.

| RF o capacidad | Historia | Caso de uso | Caso(s) de prueba | Archivo de implementación/prueba documentado |
|---|---|---|---|---|
| Autenticación y roles | US-01 | UC-01 | CP-01…CP-05, CP-11 | `flujo-auth.e2e-spec.ts`; `flujo-permisos.e2e-spec.ts` |
| Permisos por rol / administración | US-10 | UC-10 | CP-06, CP-07, CP-09, CP-10, CP-24 | `flujo-permisos.e2e-spec.ts`; `flujo-calificacion.e2e-spec.ts` |
| Publicación y consulta de solicitudes | US-02 | UC-02 | CP-12…CP-17 | `flujo-solicitud.e2e-spec.ts` |
| Ofertas y elegibilidad | US-03 | UC-03 | Unitarias de servicio; identificador CP específico: Pendiente de evidencia | `solicitudes.service.spec.ts` |
| Selección de oferta y contratación | US-04 | UC-04 | Unitarias de servicio; identificador CP específico: Pendiente de evidencia | `solicitudes.service.spec.ts` |
| Pago inicial y cierre | US-04, US-05 | UC-04, UC-05 | Unitarias RN06 / pagos | `solicitudes.rn06.spec.ts`; pruebas de pagos documentadas |
| RF28 Calificar | US-06 | UC-06 | CP-18…CP-23 | `flujo-calificacion.e2e-spec.ts` |
| RF29 Responder calificación | US-06 | UC-06 | Unitarias RF29 | `calificaciones.service.spec.ts` |
| RF30 Reclamos | US-07 | UC-07, UC-08 | CP-10; unitarias RN07 | `reclamos.service.spec.ts` |
| RF31 Sanciones | US-08 | UC-08 | Unitarias RF31 / RN05 | `sanciones.service.ts`; `solicitudes.service.spec.ts` |
| RF32 Clientes conflictivos | US-07 | UC-08 | Unitarias RF32; CP34 citado en código | `reclamos.service.spec.ts`; `conflictivos.service.spec.ts` |
| RF05 Pausar perfil | US-11 | No asignado explícitamente | Unitarias RF05 | `trabajadores.pausa.spec.ts` |
| RF06 Eliminar cuenta | US-12 | No asignado explícitamente | Unitarias RF06 | `usuarios.eliminar-cuenta.spec.ts` |
| RF07 Supervisores | US-10 | UC-10 | Revisión de autorización por rol; sin e2e propio documentado | `supervisores.controller.ts`; `supervisores.service.ts` |
| RF10 Antecedentes | US-09 | UC-09 | Unitarias de verificación; CP específico: Pendiente de evidencia | `verificacion.service.spec.ts` |
| RF15 Anulación por vencimiento | US-02 | UC-02 (complementario) | Cobertura específica: Pendiente de evidencia | Tarea/módulo de solicitudes; nombre exacto de prueba: Pendiente de evidencia |
| RF25 Parámetros económicos | US-04, US-10 | UC-04, UC-10 | Unitarias de pagos/configuración; CP específico: Pendiente de evidencia | `configuracion.controller.ts`; `pagos.service.spec.ts` |
| RF34 Configuración, zonas y reportes | US-10 | UC-10 | Unitarias de reportes; CP35 del código | `configuracion.controller.ts`; `reportes.service.spec.ts`; `pagos.service.spec.ts` |
| Verificación de trabajador (capacidad) | US-09 | UC-09 | Unitarias de verificación | `verificacion.service.spec.ts` |

Los archivos y pruebas citados indican evidencia de implementación en la fuente de requisitos, no una afirmación de que cada archivo haya sido ejecutado individualmente en el commit de referencia actual. La verificación global disponible distingue dos momentos: las unitarias del HEAD `73dc3e5` se ejecutaron el 12-dic-2026 con 372/372 backend y 65/65 frontend, mientras que el resultado e2e de 25/25 corresponde al 11-dic-2026 sobre `b8d5cc2`. No se extrapola el e2e al commit actual.

### 5.6.8 Supuestos, dependencias y restricciones

| Elemento | Clasificación | Descripción y efecto |
|---|---|---|
| Confirmación de pagos | Supuesto/restricción | Se utiliza el flujo QR, webhook o confirmación manual disponible; no existe pasarela bancaria real dentro del alcance. |
| OTP | Dependencia/restricción | El envío real de SMS está fuera de alcance; la visualización del código en desarrollo depende de configuración. |
| Autenticación | Dependencia | Las operaciones protegidas requieren JWT y los permisos se determinan por rol y, cuando corresponde, relación con el recurso. |
| Evidencia documental | Supuesto | El trabajador aporta documentos válidos; la plataforma requiere revisión y no sustituye validación legal externa. |
| Parámetros de plazo | Dependencia | Reclamo de siete días, respuesta de 48 horas, SLA de 72 horas y otros plazos pueden configurarse; debe conservarse el valor vigente en cada operación. |
| Datos económicos | Supuesto | La moneda funcional es bolivianos; montos redondeados a 0,5 Bs según regla documentada. |
| Elegibilidad | Dependencia | Zona, especialidad, estado activo, nivel de verificación, cuenta bancaria y vigencia de antecedentes afectan la posibilidad de ofertar. |
| Base de datos | Dependencia técnica | PostgreSQL y esquema/migraciones reproducibles soportan persistencia de estados, pagos e historial. |
| Almacenamiento | Dependencia técnica | Las imágenes y documentos dependen del servicio de almacenamiento configurado; los documentos privados requieren acceso temporal autorizado. |
| Operación supervisora | Supuesto | La resolución de reclamos y verificación requiere intervención de personal autorizado; no se presume resolución automática. |
| Priorización | Pendiente de conciliación | RF10 y partes de RF34 presentan diferencias entre prioridad Alta y clasificación MoSCoW en la fuente. Se requiere decisión del equipo y actualización coordinada de artefactos. |
| Criterios de medición RNF | Pendiente de evidencia | No hay umbrales numéricos definidos para latencia general, disponibilidad anual o compatibilidad probada en cada sistema operativo. Deben definirse pruebas y objetivos antes de declararlos satisfechos. |

<div style="page-break-after: always;"></div>

## 5.7 Arquitectura

### 5.7.1 Visión arquitectónica

Arréglalo Ya se implementa como una aplicación web de tipo cliente-servidor. El navegador ejecuta una aplicación de página única (SPA) desarrollada con Angular; esta aplicación consume una API REST implementada con NestJS y persistida en PostgreSQL mediante TypeORM. La API también integra servicios de almacenamiento de imágenes, con Cloudinary como proveedor configurado para el despliegue. La infraestructura documentada asigna el alojamiento de la SPA a Vercel, el de la API a Render y el de PostgreSQL a Neon.

El backend es un monolito modular. Los dominios funcionales se distribuyen en módulos NestJS dentro de un mismo proceso de aplicación y comparten configuración, autenticación, acceso a datos y despliegue. Esta organización proporciona límites de responsabilidad y facilita la evolución por módulos sin introducir la complejidad operativa de servicios distribuidos.

La elección resulta proporcionada al alcance y al tamaño del equipo: contratación de oficios, solicitudes, ofertas, verificación, pagos simulados, reclamos, reputación y administración se encuentran en una única solución integrada. En la etapa documentada no se aporta evidencia de que los módulos necesiten escalado independiente, ciclos de despliegue separados o equipos autónomos. Adoptar microservicios prematuramente exigiría gestionar comunicación entre servicios, consistencia distribuida, observabilidad y despliegues múltiples. El monolito modular conserva una separación lógica suficiente y permite revisar esa decisión si cambian los requisitos de escala u operación.

La arquitectura no equivale a una afirmación de despliegue de un commit concreto. La infraestructura Vercel/Render/Neon respondió satisfactoriamente en una comprobación documentada, pero no está verificado que el commit de referencia 73dc3e5afb7f227a15db7f95d0bfceb450591e6 estuviese desplegado al momento de consolidar la documentación (12 de diciembre de 2026).

```mermaid
flowchart LR
    U[Usuario en navegador] --> SPA[SPA Angular]
    SPA -->|HTTPS / JSON / API REST| API[API NestJS modular]
    API -->|TypeORM| DB[(PostgreSQL / Neon)]
    API -->|StorageService: interfaz abstracta| ST[Almacenamiento de archivos]
    ST --> CL[Cloudinary]
    SPA -. alojamiento estático .-> VE[Vercel]
    API -. alojamiento del servicio .-> RE[Render]
    DB -. alojamiento PostgreSQL .-> NE[Neon]
```

**Figura 5.7.1.** Componentes lógicos y proveedores de infraestructura documentados. Las líneas punteadas expresan dónde se alojan los componentes, no una llamada de red entre el navegador y el proveedor de base de datos.

### 5.7.2 Diagrama de despliegue

```mermaid
graph TD
    subgraph Cliente[Dispositivo del usuario]
        Browser[Navegador]
    end
    subgraph Vercel[Plataforma Vercel]
        Static[Archivos compilados de Angular]
    end
    subgraph Render[Plataforma Render]
        Nest[Proceso Node.js / NestJS]
        LocalStorage[Driver local opcional]
    end
    subgraph Neon[Plataforma Neon]
        PostgreSQL[(Instancia PostgreSQL con SSL)]
    end
    subgraph Cloudinary[Servicio Cloudinary]
        Media[Almacenamiento de imágenes]
    end
    Browser -->|HTTPS| Static
    Static -->|SPA y solicitudes HTTPS CORS| Nest
    Nest -->|Conexión PostgreSQL TLS| PostgreSQL
    Nest -->|StorageService con driver cloudinary| Media
```

**Figura 5.7.2.** Vista física de despliegue. El driver local existe como alternativa de almacenamiento del backend; no se representa como servicio externo. La verificación de infraestructura reportada comprobó health 200, conexión a la base de datos, preflight CORS 204 y datos seed; no demuestra que la versión actual del repositorio esté publicada.

### 5.7.3 Secuencia de autenticación y acceso a un recurso

La siguiente secuencia representa la ruta conceptual típica para un recurso protegido. El inicio de sesión emite un JWT; en solicitudes posteriores el cliente adjunta el token. Por ello, la secuencia muestra el login como paso de obtención de credenciales y a continuación una petición autenticada. La estrategia JWT vuelve a validar que el usuario exista, continúe activo y conserve su rol.

```mermaid
sequenceDiagram
    actor Cliente
    participant SPA as SPA Angular
    participant Auth as AuthController/AuthService
    participant JWT as JwtStrategy y guard
    participant Ctrl as Controlador de dominio
    participant Svc as Servicio de dominio
    participant ORM as TypeORM
    participant DB as PostgreSQL
    Cliente->>SPA: Ingresa teléfono y contraseña
    SPA->>Auth: POST /auth/login
    Auth->>Auth: Verifica credenciales
    Auth-->>SPA: JWT y datos públicos de sesión
    SPA->>Ctrl: GET recurso + Authorization: Bearer JWT
    Ctrl->>JWT: Validación de autenticación
    JWT->>DB: Revalida usuario, estado y rol
    DB-->>JWT: Usuario autorizado
    JWT-->>Ctrl: Identidad y roles validados
    Ctrl->>Svc: Ejecuta operación de dominio
    Svc->>ORM: Consulta o mutación tipada
    ORM->>DB: SQL parametrizado
    DB-->>ORM: Filas / confirmación
    ORM-->>Svc: Entidades o resultado
    Svc-->>Ctrl: Resultado de negocio
    Ctrl-->>SPA: JSON y código HTTP
    SPA-->>Cliente: Presenta resultado
```

**Figura 5.7.3.** Secuencia representativa. Los nombres concretos de controladores y operaciones dependen del dominio; no se afirma que todos los endpoints sigan literalmente el mismo SQL o método HTTP.

### 5.7.4 Backend: capas y configuración

NestJS organiza el backend por módulos funcionales. Dentro de ellos, los controladores atienden rutas HTTP y transforman solicitudes en llamadas a servicios; los servicios concentran reglas de negocio y coordinan persistencia e integraciones. Las entidades TypeORM representan las tablas y relaciones. Los DTO describen y validan la forma de entrada mediante decoradores de `class-validator`. La separación limita la lógica de dominio en el transporte y hace posible probar servicios y controladores de manera aislada.

`backend/src/main.ts` crea la aplicación Nest, habilita `trust proxy` para reconocer cabeceras reenviadas por Render y Vercel, registra hooks de apagado y configura un `ValidationPipe` global con `whitelist`, `forbidNonWhitelisted` y `transform`. CORS toma la lista separada por comas de `CORS_ORIGIN`; en ausencia de configuración se permiten los orígenes localhost de desarrollo. Se habilitan los métodos GET, HEAD, POST, PATCH, PUT, DELETE y OPTIONS, las cabeceras Content-Type y Authorization, y caché de preflight por 86400 segundos. En producción el arranque exige un `JWT_SECRET` de al menos 32 caracteres y advierte si CORS no apunta a un dominio público.

`backend/src/app.module.ts` inicializa configuración global y conexión TypeORM a PostgreSQL. La conexión admite `DATABASE_URL` o parámetros `DB_*`; SSL se activa cuando se solicita por configuración, cuando el host contiene `neon.tech` o cuando la URL contiene `sslmode=require`. La configuración usa `autoLoadEntities: true` y `synchronize: false`. Esta última opción evita que el proceso de arranque altere el esquema de producción automáticamente: los cambios estructurales se aplican mediante SQL versionado o migraciones explícitas. El módulo raíz registra además `ScheduleModule`, `ObserveModule` y los módulos de dominio enumerados a continuación. Las claves de observabilidad se leen de variables de entorno; no se incluyen aquí.

| Módulo real | Responsabilidad principal verificada por el nombre y los artefactos del módulo |
|---|---|
| `AuthModule` | Autenticación, registro, acceso, OTP y estrategia/guard JWT. |
| `UsuariosModule` | Funciones de cuenta e identidad de usuario. |
| `ZonasModule` | Catálogo y consultas de zonas. |
| `TrabajadoresModule` | Perfil y operaciones de trabajador. |
| `VerificacionModule` | Carga, revisión y gestión documental para verificar trabajadores. |
| `SolicitudesModule` | Solicitudes, ofertas, precios, estados y operaciones de contratación. |
| `PagosModule` | Pagos, confirmaciones, transferencia y devoluciones vinculadas. |
| `ReputacionModule` | Calificaciones y reputación. |
| `UploadsModule` | Recepción y almacenamiento de archivos/imágenes. |
| `AdminModule` | Administración de zonas, supervisores y reportes; su implementación incluye controladores/servicios específicos. |
| `AlertasModule` | Alertas de solicitudes sin ofertas y ampliación de plazo. |
| `ConfiguracionModule` | Configuración de aplicación y parámetros de plataforma. |
| `StorageModule` | Abstracción/proveedores de almacenamiento; existe en `src/storage`, aunque el módulo raíz mostrado no lo importa explícitamente. |

La tabla resume el límite funcional, no enumera todas las rutas de la API. También existen `AppController` y `AppService` en el nivel raíz. La información disponible identifica de forma explícita los módulos de reclamos, suspensiones, devoluciones y conflictivos como capacidades de la API; la estructura real del árbol en este snapshot no muestra módulos con esos cuatro nombres separados, sino que se distribuyen en módulos como pagos, reputación, solicitudes y administración. Prevalece esa estructura efectiva sobre listas descriptivas anteriores.

### 5.7.5 Frontend: organización y navegación

El frontend se encuentra en `frontend/src/app`. La estructura real presenta tres áreas: `core/` para servicios transversales, guards, interceptor, modelos y utilidades; `features/` para pantallas organizadas por dominio o actor; y `shared/` para componentes y utilidades visuales reutilizables. Se emplean componentes standalone cargados mediante `loadComponent` y funciones de importación dinámica desde las rutas, con lo que las pantallas se solicitan de manera diferida.

La ruta está definida en `frontend/src/app/app.routes.ts`. Los grupos de cliente, trabajador, supervisor y administrador emplean `roleGuard` con el rol correspondiente. Login y registro aplican `publicOnlyGuard`; activación de trabajador y cuenta aplican `authGuard`. Estas protecciones de navegación mejoran el flujo de interfaz, pero no sustituyen la autorización de servidor: la API tiene guards propios y debe decidir el acceso a los recursos.

En `core/` se verifican, entre otros, `api.ts`, `auth.service.ts`, `auth.interceptor.ts`, `guards.ts`, `models.ts`, `solicitudes.service.ts`, `pagos.service.ts`, `reputacion.service.ts`, `usuarios.service.ts`, `trabajadores.service.ts`, `zonas.service.ts`, `verificacion.service.ts`, `uploads.service.ts`, `supervision.service.ts`, `admin.service.ts`, `errores.ts`, `formato.ts` y `catalogos.ts`. Los servicios encapsulan llamadas HTTP y tipos usados por las pantallas. La URL base se concentra en `api.ts` (la evidencia del README señala esa ubicación o variable de compilación); el interceptor agrega la credencial cuando corresponde.

Árbol representativo verificado (se omiten archivos individuales de pruebas para facilitar lectura; no se agregan directorios inexistentes):

```text
frontend/src/app/
├── app.config.ts
├── app.routes.ts
├── app.ts
├── core/
│   ├── api.ts
│   ├── auth.interceptor.ts
│   ├── auth.service.ts
│   ├── guards.ts
│   ├── models.ts
│   ├── solicitudes.service.ts
│   ├── pagos.service.ts
│   ├── reputacion.service.ts
│   ├── usuarios.service.ts
│   ├── trabajadores.service.ts
│   ├── zonas.service.ts
│   ├── verificacion.service.ts
│   ├── uploads.service.ts
│   ├── supervision.service.ts
│   ├── admin.service.ts
│   └── utilidades y catálogos
├── features/
│   ├── admin/
│   ├── auth/
│   ├── cliente/
│   ├── cuenta/
│   ├── legal/
│   ├── public/
│   ├── seguimiento/
│   ├── supervisor/
│   └── trabajador/
└── shared/
    ├── footer.ts
    ├── navbar.ts
    ├── pipes.ts
    └── toasts.ts
```

Los directorios y ejemplos de archivo se obtuvieron mediante exploración de `frontend/src/app`; el subdirectorio genérico “utilidades y catálogos” representa archivos existentes enumerados anteriormente y no un directorio físico adicional. Las características cubren paneles y flujos de autenticación, publicación y seguimiento de solicitudes, trabajo y ofertas, verificación, calificaciones, reclamos, sanciones, pagos, configuración y administración.

### 5.7.6 Estructura del repositorio

```text
arreglalo-ya/
├── backend/
│   ├── src/
│   │   ├── admin/ alertas/ auth/ configuracion/ pagos/ reputacion/
│   │   ├── solicitudes/ storage/ trabajadores/ uploads/ usuarios/
│   │   ├── verificacion/ zonas/ entities/ database/
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── database/
│   │   ├── 2026-11-clientes-conflictivos.sql
│   │   ├── alertas-sin-ofertas.sql
│   │   └── README.md
│   └── sql/
│       └── devoluciones-parciales.sql
├── db/
│   ├── schema.sql
│   ├── seed.sql
│   └── migrations/README.md
├── docs/
│   └── documentación funcional y técnica
├── frontend/
│   ├── src/app/{core,features,shared}/
│   ├── vercel.json
│   └── package.json
├── scripts/
│   ├── predefensa.ps1
│   └── tunnel.ps1
├── render.yaml
└── README.md
```

El árbol muestra los directorios comprobados, no todos los archivos del repositorio. `backend/src/database/migrations/` contiene la migración TypeORM `1795747200000-CoberturaGeografica.ts`; las migraciones del esquema se encuentran repartidas entre esa ruta y scripts SQL idempotentes en `backend/database` y `backend/sql`. Por tanto, no debe interpretarse que `db/migrations/` contiene actualmente toda la secuencia de cambios: su README está presente, pero los scripts que implementan extensiones posteriores están en las rutas anteriores.

### 5.7.7 Justificación técnica y atributos de calidad

| Decisión | Justificación en el contexto del proyecto |
|---|---|
| NestJS modular y API REST | Proporciona separación por dominios y contratos HTTP adecuados a una SPA. El despliegue conjunto evita complejidad de coordinación distribuida para el alcance actual. |
| TypeORM | Mapea entidades TypeScript a tablas PostgreSQL, integra repositorios con NestJS y permite mantener `synchronize` desactivado, llevando cambios explícitos por migraciones o SQL. |
| PostgreSQL | El dominio requiere relaciones, claves foráneas, transacciones y restricciones; además ofrece tipos ENUM, UUID, arreglos y `jsonb` empleados por el modelo. |
| JWT | Permite autenticar solicitudes REST mediante bearer token sin estado de sesión compartido entre procesos. La estrategia vuelve a consultar el usuario para detectar cambios de estado o rol. |
| Angular standalone y carga diferida | Reduce acoplamiento a módulos de presentación tradicionales; la importación dinámica de rutas divide el código por pantalla y actor. |
| Almacenamiento abstraído | `StorageService` permite usar drivers local y Cloudinary sin acoplar la lógica de aplicación a un proveedor. Los documentos privados se exponen mediante URL firmada temporal y las imágenes públicas usan rutas de acceso público según la documentación existente. |
| Mermaid | Los diagramas como texto pueden versionarse junto con la documentación, revisarse en cambios y mantenerse cerca de la descripción; el repositorio ya emplea Mermaid para procesos. |

| Atributo de calidad | Mecanismo arquitectónico y alcance |
|---|---|
| Mantenibilidad | Módulos por dominio, capas controller/service/entity/DTO, tipos TypeScript y pruebas por unidad. Reduce el impacto de cambios locales, sin eliminar dependencias entre dominios. |
| Seguridad | DTO validados globalmente, rechazo de propiedades no permitidas, JWT, guards de roles, consultas con TypeORM, CORS configurable, secretos por entorno y validación de archivos. La seguridad no depende de guards del navegador. |
| Integridad | PostgreSQL aplica PK, FK, UNIQUE y ENUM; servicios implementan reglas que no son restricciones declarativas. Las operaciones financieras críticas coordinan estados y persistencia. |
| Disponibilidad | API y base de datos administradas por Render y Neon, health check `/health` y separación de almacenamiento. La evidencia disponible es una comprobación puntual, no un SLA ni garantía de continuidad. |
| Rendimiento | Índices sobre filtros y relaciones frecuentes; rutas Angular lazy y arquitectura de servicio único. No se documentan mediciones de rendimiento que permitan afirmar objetivos cuantitativos. |
| Escalabilidad | El backend puede evolucionar dentro del monolito y desplegarse en plataforma gestionada. El escalado independiente por dominio no está implementado; microservicios serían una decisión futura condicionada por evidencia de carga o autonomía. |
| Portabilidad | Configuración por variables de entorno, API REST y abstracción de almacenamiento desacoplan parte del código de proveedores concretos. Persisten particularidades PostgreSQL y de despliegue que deben configurarse. |
| Auditabilidad | Historial de estados, marcas temporales, datos de transferencia y resoluciones conservan evidencia del ciclo de negocio. La política de borrado evita cascadas sobre registros financieros e históricos. |
| Reproducibilidad | Esquema SQL, seed, scripts de extensión y migración TypeORM versionados permiten reconstruir y actualizar la base de datos bajo los procedimientos indicados en 5.8. |

## 5.8 Base de datos

### 5.8.1 Alcance del modelo y fuentes

La persistencia principal es PostgreSQL. La definición reproducible `db/schema.sql` crea dieciséis tablas base y once tipos ENUM. La evolución funcional agregó cuatro tablas de dominio: `alerta_solicitud_sin_ofertas`, `configuracion_alerta_sin_ofertas`, `configuracion_clientes_conflictivos` y `cliente_conflictivo_resolucion`. A ellas se suman columnas y tipos de dominio añadidos a tablas ya existentes. TypeORM mantiene `synchronize: false`; los cambios no se aplican automáticamente al iniciar el backend.

La tabla técnica `migrations`, administrada por TypeORM al ejecutar migraciones, no es una entidad funcional del modelo. El recuento descrito es, por tanto, veinte tablas de dominio —dieciséis base más cuatro adicionales— y una tabla técnica de migraciones cuando el mecanismo de TypeORM la crea. Los scripts SQL de extensiones no deben confundirse con una única migración TypeORM: están repartidos en `backend/database/`, `backend/sql/` y `backend/src/database/migrations/`.

**Precedencia de evidencia.** El documento fuente `docs/5.8-base-datos.md` incluye el inventario y las descripciones iniciales; los nombres y atributos se contrastaron con `db/schema.sql` y con los scripts adicionales presentes. Cuando el documento y el esquema difieren, se indica la discrepancia. En particular, la devolución parcial eliminó la unicidad de `devolucion.pago_id` en bases actualizadas; sin embargo, `db/schema.sql` todavía vuelve a crear `uq_devolucion_pago_id`. Esta divergencia es material y se detalla en 5.8.9.

### 5.8.2 Modelo entidad-relación: dieciséis tablas base

```mermaid
erDiagram
    USUARIO ||--o| PERFIL_TRABAJADOR : "posee perfil"
    USUARIO ||--o| CUENTA_BANCARIA : "registra cuenta"
    USUARIO ||--o{ SOLICITUD : "publica"
    USUARIO ||--o{ HISTORIAL_ESTADO : "actua en"
    USUARIO ||--o{ CALIFICACION : "autor o destinatario"
    USUARIO ||--o| CLIENTE_CONFLICTIVO : "puede ser"
    USUARIO ||--o{ DOCUMENTO : "revisa"
    USUARIO ||--o{ SUSPENSION : "aplica"
    ZONA ||--o{ SOLICITUD : "localiza"
    ZONA ||--o{ TRABAJADOR_ZONA : "es cubierta"
    PERFIL_TRABAJADOR ||--o{ TRABAJADOR_ZONA : "cubre"
    PERFIL_TRABAJADOR ||--o{ DOCUMENTO : "presenta"
    PERFIL_TRABAJADOR ||--o{ OFERTA : "emite"
    PERFIL_TRABAJADOR o|--o{ SOLICITUD : "es elegido en"
    PERFIL_TRABAJADOR ||--o{ SUSPENSION : "recibe"
    SOLICITUD ||--o{ OFERTA : "recibe"
    SOLICITUD ||--o{ PRECIO : "registra"
    SOLICITUD ||--o{ HISTORIAL_ESTADO : "mantiene bitacora"
    SOLICITUD ||--o{ CALIFICACION : "es evaluada"
    SOLICITUD ||--o{ RECLAMO : "recibe reclamos"
    SOLICITUD ||--o| PAGO : "origina"
    PAGO ||--o{ DEVOLUCION : "puede tener devoluciones parciales"
```

**Figura 5.8.1.** Relaciones del conjunto base. La cardinalidad física de `pago` a `devolucion` permite 0..N en la versión que ya aplicó la migración de devoluciones parciales; el esquema base todavía impone una devolución como máximo por pago y su diagrama original debe leerse con esa salvedad.

### 5.8.3 Modelo entidad-relación: cuatro tablas adicionales

```mermaid
erDiagram
    SOLICITUD ||--o{ ALERTA_SOLICITUD_SIN_OFERTAS : "genera alertas"
    USUARIO o|--o{ ALERTA_SOLICITUD_SIN_OFERTAS : "resuelve"
    USUARIO o|--o{ CONFIGURACION_ALERTA_SIN_OFERTAS : "actualiza"
    CONFIGURACION_CLIENTES_CONFLICTIVOS ||--o{ USUARIO : "configura criterios para"
    CLIENTE_CONFLICTIVO ||--o{ CLIENTE_CONFLICTIVO_RESOLUCION : "acumula decisiones"
    USUARIO ||--o{ CLIENTE_CONFLICTIVO_RESOLUCION : "es cliente evaluado"
    USUARIO ||--o{ CLIENTE_CONFLICTIVO_RESOLUCION : "supervisor decide"
```

**Figura 5.8.2.** Extensiones de alertas y resolución de clientes conflictivos. `configuracion_alerta_sin_ofertas` y `configuracion_clientes_conflictivos` son configuraciones de fila única por convención/clave; la segunda aplica `CHECK (id = 1)`. La configuración de alertas no impone que el identificador sea 1 mediante CHECK en el SQL consultado, aunque el seed inserta `id=1`.

### 5.8.4 Modelo relacional textual

La notación siguiente presenta las columnas verificadas en el esquema reproducible y las extensiones identificadas. `PK` indica clave primaria, `FK` referencia, `UQ` unicidad, `NN` `NOT NULL`; los tipos exactos y nulabilidad por columna se desarrollan en el diccionario. Los atributos de extensión se conservan separados cuando el esquema base no los contiene.

| Tabla | Relación textual |
|---|---|
| `usuario` | `id PK`, `nombre_completo`, `telefono UQ`, `password_hash`, `roles`, `estado`, `intentos_fallidos`, `bloqueado_hasta`, `acepto_terminos`, `fecha_registro`. |
| `zona` | `id PK`, `nombre`, `otb`, `municipio`, `zonas_vecinas`. |
| `perfil_trabajador` | `id PK`, `usuario_id FK UQ → usuario.id`, `especialidades`, `horarios`, `precios_estimados`, `nivel_verificacion`, `promedio`, `trabajos_completados`, `acepto_contrato_digital`, `estado`, `fecha_pausa`, `vence_antecedentes`. |
| `trabajador_zona` | `trabajador_id FK → perfil_trabajador.id`, `zona_id FK → zona.id`, `PK(trabajador_id, zona_id)`. |
| `cuenta_bancaria` | `id PK`, `usuario_id FK UQ → usuario.id`, `banco`, `numero_cuenta_cifrado`, `titular`. |
| `documento` | `id PK`, `trabajador_id FK → perfil_trabajador.id`, `tipo`, `archivo_privado_url`, `estado`, `motivo_rechazo`, `revisado_por FK → usuario.id`, `vence_en`, `fecha_carga`. |
| `solicitud` | `id PK`, `cliente_id FK → usuario.id`, `trabajador_confirmado_id FK → perfil_trabajador.id`, `zona_id FK → zona.id`, `especialidad`, `tipo_problema`, `descripcion`, `fotos_urls`, `direccion_oculta`, `fecha_cita_preferida`, `urgente`, `estado`, `creada_en`, `vence_en`, `entro_al_tope`, `cerrada_en`; extensión: `ultima_ampliacion_en`. |
| `oferta` | `id PK`, `solicitud_id FK → solicitud.id`, `trabajador_id FK → perfil_trabajador.id`, `precio_estimado`, `costo_transporte`, `fecha_propuesta`, `mensaje`, `estado`, `creada_en`. |
| `precio` | `id PK`, `solicitud_id FK → solicitud.id`, `tipo`, `monto`, `motivo`, `foto_evidencia_url`, `aprobado_cliente`, `fecha`. |
| `historial_estado` | `id PK`, `solicitud_id FK → solicitud.id`, `estado`, `usuario_id FK → usuario.id`, `fecha_hora`. |
| `pago` | `id PK`, `solicitud_id FK UQ → solicitud.id`, `precio_total_acordado`, `pago_inicial_25`, `parte_trabajador_20`, `comision_5`, `saldo_75`, `codigo_qr_data`, `qr_vence_en`, `estado_qr`, `ya_pague_cliente`, `fecha_ya_pague`, `saldo_75_confirmado_trabajador`, `fecha_confirmacion_trabajador`, `transferido_al_trabajador`, `comprobante_transferencia`. |
| `devolucion` | `id PK`, `pago_id FK → pago.id` (no único tras actualización de devoluciones parciales), `motivo`, `monto`, `fecha_limite`, `estado`. |
| `calificacion` | `id PK`, `solicitud_id FK → solicitud.id`, `autor_id FK → usuario.id`, `destinatario_id FK → usuario.id`, `estrellas`, `calidad`, `puntualidad`, `trato`, `precio_justo`, `comentario`, `respuesta_trabajador`, `fecha`. |
| `reclamo` | `id PK`, `solicitud_id FK → solicitud.id`, `motivo`, `evidencia_fotos`, `respuesta_trabajador`, `estado`, `resolucion_supervisor`, `fecha_apertura`; extensión: `origen`. |
| `suspension` | `id PK`, `trabajador_id FK → perfil_trabajador.id`, `numero_falta`, `dias_fibonacci`, `motivo`, `aplicada_por FK → usuario.id`, `inicio`, `fin`. |
| `cliente_conflictivo` | `id PK`, `cliente_id FK UQ → usuario.id`, `reportes_acumulados`, `motivo`, `registrado_por FK → usuario.id`, `fecha_registro`; extensión: estado, contadores de indicadores, periodo, fechas de evidencia/actualización. |
| `alerta_solicitud_sin_ofertas` | `id PK`, `solicitud_id FK → solicitud.id`, `estado`, `minutos_configurados`, `vence_en_original`, `creada_en`, `resuelta_en`, `resuelta_por FK → usuario.id`. |
| `configuracion_alerta_sin_ofertas` | `id PK`, `minutos_sin_ofertas`, `actualizada_en`, `actualizado_por FK → usuario.id`. |
| `configuracion_clientes_conflictivos` | `id PK CHECK(id=1)`, `deteccion_activa`, `periodo_dias`, umbrales de reclamos/cancelaciones/reportes, `actualizado_en`, `actualizado_por FK → usuario.id`. |
| `cliente_conflictivo_resolucion` | `id PK`, `conflictivo_id FK → cliente_conflictivo.id`, `cliente_id FK → usuario.id`, `supervisor_id FK → usuario.id`, `decision`, `justificacion`, `indicadores`, `fecha`. |

La entidad técnica `migrations` registra el historial de migraciones de TypeORM. Su definición exacta depende de la versión del ejecutor y no forma parte de `db/schema.sql`; por ello no se atribuyen aquí columnas no verificadas contra una creación real de esa tabla.

### 5.8.5 Diccionario de datos de las tablas base

Las tablas siguientes detallan las 16 entidades creadas por `db/schema.sql`. Tipos y defaults se transcriben del SQL, no del tipo simplificado empleado en la documentación previa. En las columnas opcionales, “Sí” significa que SQL admite `NULL`. “—” indica que el esquema no declara un valor por defecto explícito.

#### Tabla `usuario`

Almacena identidad, credenciales protegidas, roles y estado de cuenta. La unicidad del teléfono permite su uso como identificador de acceso. `password_hash` contiene un hash, nunca la contraseña en texto claro.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `public.uuid_generate_v4()` | Clave primaria. |
| `nombre_completo` | `varchar(150)` | No | — | Nombre para presentación. |
| `telefono` | `varchar(20)` | No | — | Número asociado al inicio de sesión; UNIQUE. |
| `password_hash` | `varchar` | No | — | Hash de contraseña. |
| `roles` | `text[]` | No | — | Roles de la cuenta. |
| `estado` | `usuario_estado_enum` | No | — | Estado de cuenta permitido por ENUM. |
| `intentos_fallidos` | `integer` | No | — | Contador de fallos de autenticación. |
| `bloqueado_hasta` | `timestamp without time zone` | Sí | — | Fin del bloqueo temporal, si existe. |
| `acepto_terminos` | `boolean` | No | — | Constancia de aceptación de términos. |
| `fecha_registro` | `timestamp without time zone` | No | `now()` | Momento de alta. |

#### Tabla `zona`

Catálogo geográfico usado en solicitudes y en la cobertura declarada por trabajadores.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `integer` | No | `nextval('zona_id_seq')` | Clave primaria secuencial. |
| `nombre` | `varchar(50)` | No | — | Nombre de zona. |
| `otb` | `varchar(100)` | No | — | Organización Territorial de Base. |
| `municipio` | `varchar(100)` | No | — | Municipio al que pertenece. |
| `zonas_vecinas` | `text[]` | No | — | Lista textual de zonas vecinas. |

#### Tabla `perfil_trabajador`

Extiende la identidad de un usuario con datos profesionales, especialidades, disponibilidad, estimaciones y estado de verificación. La FK única garantiza como máximo un perfil por usuario.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `public.uuid_generate_v4()` | Clave primaria del perfil. |
| `usuario_id` | `uuid` | No | — | FK única a `usuario.id`, CASCADE. |
| `especialidades` | `perfil_trabajador_especialidades_enum[]` | No | — | Especialidades admitidas. |
| `horarios` | `varchar(200)` | Sí | — | Disponibilidad declarada. |
| `precios_estimados` | `jsonb` | No | — | Tarifas por especialidad. |
| `nivel_verificacion` | `integer` | No | — | Nivel de verificación alcanzado. |
| `promedio` | `numeric(3,2)` | No | — | Promedio de reputación. |
| `trabajos_completados` | `integer` | No | — | Contador de trabajos completados. |
| `acepto_contrato_digital` | `boolean` | No | — | Aceptación del contrato digital. |
| `estado` | `perfil_trabajador_estado_enum` | No | — | Estado operativo del perfil. |
| `fecha_pausa` | `timestamp without time zone` | Sí | — | Inicio de una pausa, si aplica. |
| `vence_antecedentes` | `date` | Sí | — | Vencimiento de antecedentes. |

#### Tabla `trabajador_zona`

Tabla puente entre perfiles de trabajador y zonas. Su clave compuesta impide repetir la misma cobertura.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `trabajador_id` | `uuid` | No | — | FK a `perfil_trabajador.id`; primera parte de PK. |
| `zona_id` | `integer` | No | — | FK a `zona.id`; segunda parte de PK. |

#### Tabla `cuenta_bancaria`

Guarda una cuenta bancaria asociada al usuario. El número se almacena como dato cifrado, según convención de la columna y lógica de aplicación documentada.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `public.uuid_generate_v4()` | Clave primaria. |
| `usuario_id` | `uuid` | No | — | FK única a `usuario.id`, CASCADE. |
| `banco` | `varchar(100)` | No | — | Nombre de la entidad bancaria. |
| `numero_cuenta_cifrado` | `text` | No | — | Número cifrado; no documentar el secreto de cifrado. |
| `titular` | `varchar(150)` | No | — | Titular de la cuenta. |

#### Tabla `documento`

Conserva archivos privados presentados durante la verificación y su revisión. Las rutas privadas no implican que el archivo sea públicamente accesible.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `public.uuid_generate_v4()` | Clave primaria. |
| `trabajador_id` | `uuid` | No | — | FK a `perfil_trabajador.id`, CASCADE. |
| `tipo` | `varchar(50)` | No | — | Categoría documental. |
| `archivo_privado_url` | `text` | No | — | Referencia privada al archivo. |
| `estado` | `documento_estado_enum` | No | — | Estado de revisión. |
| `motivo_rechazo` | `text` | Sí | — | Justificación cuando se rechaza. |
| `revisado_por` | `uuid` | Sí | — | FK opcional a `usuario.id` (revisor). |
| `vence_en` | `date` | Sí | — | Fecha de vencimiento documental. |
| `fecha_carga` | `timestamp without time zone` | No | `now()` | Fecha de carga. |

#### Tabla `solicitud`

Representa el trabajo publicado por un cliente, su ubicación, descripción, fecha deseada, estado y asignación eventual. El SQL base agrega además `ultima_ampliacion_en` mediante script posterior.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `public.uuid_generate_v4()` | Clave primaria. |
| `cliente_id` | `uuid` | No | — | FK a `usuario.id`. |
| `trabajador_confirmado_id` | `uuid` | Sí | — | FK opcional a `perfil_trabajador.id`. |
| `zona_id` | `integer` | No | — | FK a `zona.id`. |
| `especialidad` | `solicitud_especialidad_enum` | No | — | Especialidad requerida. |
| `tipo_problema` | `varchar(100)` | No | — | Título o tipo resumido. |
| `descripcion` | `text` | No | — | Detalle del problema. |
| `fotos_urls` | `text[]` | No | — | Referencias de fotografías. |
| `direccion_oculta` | `text` | No | — | Dirección protegida del trabajo. |
| `fecha_cita_preferida` | `timestamp without time zone` | No | — | Fecha/hora solicitada. |
| `urgente` | `boolean` | No | — | Indica condición urgente. |
| `estado` | `solicitud_estado_enum` | No | — | Estado del ciclo de solicitud. |
| `creada_en` | `timestamp without time zone` | No | `now()` | Instante de creación. |
| `vence_en` | `timestamp without time zone` | No | — | Vencimiento de recepción de ofertas. |
| `entro_al_tope` | `timestamp without time zone` | Sí | — | Instante asociado al tope urgente. |
| `cerrada_en` | `timestamp without time zone` | Sí | — | Momento de cierre, si aplica. |
| `ultima_ampliacion_en` | `timestamp without time zone` | Sí | — | Extensión posterior: última ampliación del plazo; añadida por SQL. |

#### Tabla `oferta`

Registra una propuesta de un trabajador para una solicitud, con precio, transporte, fecha propuesta y estado. La regla de una oferta por trabajador y solicitud se valida en lógica de negocio; no existe UNIQUE compuesto en `schema.sql`.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `public.uuid_generate_v4()` | Clave primaria. |
| `solicitud_id` | `uuid` | No | — | FK a `solicitud.id`, CASCADE. |
| `trabajador_id` | `uuid` | No | — | FK a `perfil_trabajador.id`. |
| `precio_estimado` | `numeric(12,2)` | No | — | Precio estimado del trabajo. |
| `costo_transporte` | `numeric(12,2)` | No | — | Costo de transporte cotizado. |
| `fecha_propuesta` | `timestamp without time zone` | No | — | Fecha propuesta de realización. |
| `mensaje` | `text` | Sí | — | Mensaje opcional al cliente. |
| `estado` | `oferta_estado_enum` | No | — | Estado de la oferta. |
| `creada_en` | `timestamp without time zone` | No | `now()` | Momento de registro. |

#### Tabla `precio`

Mantiene eventos de precio asociados a una solicitud, diferenciando estimación previa, precio final e incrementos con posible evidencia y aprobación.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `public.uuid_generate_v4()` | Clave primaria. |
| `solicitud_id` | `uuid` | No | — | FK a `solicitud.id`, CASCADE. |
| `tipo` | `precio_tipo_enum` | No | — | Naturaleza del precio. |
| `monto` | `numeric(10,2)` | No | — | Importe en moneda del dominio. |
| `motivo` | `text` | Sí | — | Justificación del precio o incremento. |
| `foto_evidencia_url` | `text` | Sí | — | Referencia opcional de evidencia. |
| `aprobado_cliente` | `boolean` | Sí | — | Aprobación, rechazo representado por lógica/estado de valor nullable según implementación. |
| `fecha` | `timestamp without time zone` | No | `now()` | Fecha del registro. |

#### Tabla `historial_estado`

Bitácora de cambios de estado de solicitudes y del actor que ejecutó el cambio. El historial es distinto del estado vigente en `solicitud`.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `public.uuid_generate_v4()` | Clave primaria. |
| `solicitud_id` | `uuid` | No | — | FK a `solicitud.id`, CASCADE. |
| `estado` | `historial_estado_estado_enum` | No | — | Estado registrado en el evento. |
| `usuario_id` | `uuid` | No | — | FK a `usuario.id` que generó el evento. |
| `fecha_hora` | `timestamp without time zone` | No | `now()` | Instante del evento. |

#### Tabla `pago`

Contiene importes acordados y el seguimiento del pago inicial, saldo y transferencia. La pasarela real y el envío real de dinero están fuera de alcance; los campos documentan el flujo implementado/simulado y su auditoría.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `public.uuid_generate_v4()` | Clave primaria. |
| `solicitud_id` | `uuid` | No | — | FK única a `solicitud.id`; un pago por solicitud. |
| `precio_total_acordado` | `numeric(10,2)` | No | — | Precio total acordado. |
| `pago_inicial_25` | `numeric(10,2)` | No | — | Importe inicial nominal de 25 %. |
| `parte_trabajador_20` | `numeric(10,2)` | No | — | Parte del anticipo atribuida al trabajador bajo el esquema económico. |
| `comision_5` | `numeric(10,2)` | No | — | Comisión de plataforma nominal de 5 %. |
| `saldo_75` | `numeric(10,2)` | No | — | Saldo restante nominal. |
| `codigo_qr_data` | `text` | Sí | — | Datos del QR si se generó. |
| `qr_vence_en` | `timestamp without time zone` | Sí | — | Vencimiento del QR. |
| `estado_qr` | `pago_estado_qr_enum` | No | `'PENDIENTE'` | Estado del QR/pago. |
| `ya_pague_cliente` | `boolean` | No | `false` | Marca del cliente de que pagó. |
| `fecha_ya_pague` | `timestamp without time zone` | Sí | — | Momento de la marca. |
| `saldo_75_confirmado_trabajador` | `boolean` | No | `false` | Confirmación de saldo por el trabajador. |
| `fecha_confirmacion_trabajador` | `timestamp without time zone` | Sí | — | Instante de confirmación. |
| `transferido_al_trabajador` | `boolean` | No | `false` | Marca de transferencia al trabajador. |
| `comprobante_transferencia` | `text` | Sí | — | Datos serializados de comprobante/eventos; la descripción anterior lo identifica como JSON, pero el tipo SQL es `text`, no `jsonb`. |

#### Tabla `devolucion`

Registra devoluciones vinculadas a un pago. La actualización para devoluciones parciales permite varias filas por pago; la suma acumulada se valida en el servicio contra el pago inicial. La creación del esquema base mantiene una UNIQUE antigua, circunstancia detallada en las discrepancias.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `public.uuid_generate_v4()` | Clave primaria. |
| `pago_id` | `uuid` | No | — | FK a `pago.id`; debe ser no única en la versión de devoluciones parciales. |
| `motivo` | `text` | No | — | Motivo de la devolución. |
| `monto` | `numeric(10,2)` | No | — | Importe de esta devolución parcial. |
| `fecha_limite` | `date` | No | — | Fecha límite para completar proceso. |
| `estado` | `varchar(30)` | No | `'PENDIENTE'` | Estado textual de la devolución. |

#### Tabla `calificacion`

Almacena la valoración asociada a un trabajo, con autor, destinatario, puntuación global, subpuntuaciones, comentario y posible respuesta.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `public.uuid_generate_v4()` | Clave primaria. |
| `solicitud_id` | `uuid` | No | — | FK a `solicitud.id`, CASCADE. |
| `autor_id` | `uuid` | No | — | FK a `usuario.id` autor. |
| `destinatario_id` | `uuid` | No | — | FK a `usuario.id` evaluado. |
| `estrellas` | `integer` | No | — | Puntuación global; rango 1–5 validado por aplicación. |
| `calidad` | `integer` | Sí | — | Subpuntuación de calidad. |
| `puntualidad` | `integer` | Sí | — | Subpuntuación de puntualidad. |
| `trato` | `integer` | Sí | — | Subpuntuación de trato. |
| `precio_justo` | `integer` | Sí | — | Subpuntuación de justicia del precio. |
| `comentario` | `text` | Sí | — | Comentario opcional. |
| `respuesta_trabajador` | `text` | Sí | — | Respuesta pública del trabajador. |
| `fecha` | `date` | No | — | Fecha de calificación. |

#### Tabla `reclamo`

Registra reclamos relacionados con una solicitud, evidencias, respuesta y resolución. El script de clientes conflictivos añade `origen` para distinguir cliente y trabajador.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `public.uuid_generate_v4()` | Clave primaria. |
| `solicitud_id` | `uuid` | No | — | FK a `solicitud.id`; sin borrado en cascada. |
| `motivo` | `text` | No | — | Descripción del reclamo. |
| `evidencia_fotos` | `text[]` | No | — | Referencias a evidencias fotográficas. |
| `respuesta_trabajador` | `text` | Sí | — | Respuesta opcional. |
| `estado` | `reclamo_estado_enum` | No | `'ABIERTO'` | Estado del reclamo. |
| `resolucion_supervisor` | `text` | Sí | — | Resolución administrativa. |
| `fecha_apertura` | `timestamp without time zone` | No | `now()` | Inicio del reclamo. |
| `origen` | `origen_reclamo` | No, tras script | `'CLIENTE'` | Extensión del script; reclamo de cliente o trabajador. |

#### Tabla `suspension`

Conserva sanciones aplicadas a perfiles de trabajador, número de falta, duración calculada y supervisor responsable cuando consta.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `public.uuid_generate_v4()` | Clave primaria. |
| `trabajador_id` | `uuid` | No | — | FK a `perfil_trabajador.id`. |
| `numero_falta` | `integer` | No | — | Número ordinal de falta. |
| `dias_fibonacci` | `integer` | No | — | Días de suspensión calculados. |
| `motivo` | `text` | No | — | Motivo de la sanción. |
| `aplicada_por` | `uuid` | Sí | — | FK opcional al usuario supervisor. |
| `inicio` | `timestamp without time zone` | No | `now()` | Inicio de la suspensión. |
| `fin` | `timestamp without time zone` | No | — | Fin de la suspensión. |

#### Tabla `cliente_conflictivo`

Registra una ficha por cliente con indicadores de conflictos. El SQL de extensión amplía el modelo con estado, contadores configurables y marcas temporales. En migraciones existentes, algunos atributos fueron añadidos inicialmente nullable para poder backfill y luego se marcaron NOT NULL con defaults.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `public.uuid_generate_v4()` | Clave primaria. |
| `cliente_id` | `uuid` | No | — | FK única a `usuario.id`. |
| `reportes_acumulados` | `integer` | No | — | Contador legado de reportes. |
| `motivo` | `text` | No | — | Motivo del registro. |
| `registrado_por` | `uuid` | Sí | — | FK al usuario que registró la ficha. |
| `fecha_registro` | `timestamp without time zone` | No | `now()` | Alta de la ficha. |
| `estado` | `estado_cliente_conflictivo` | No, tras script | `'POTENCIAL'` | Clasificación POTENCIAL, CONFIRMADO o DESESTIMADO. |
| `reportes_comprobados` | `integer` | No, tras script | `0` | Reportes comprobados. |
| `reportes_pendientes` | `integer` | No, tras script | `0` | Reportes por resolver. |
| `reclamos_totales` | `integer` | No, tras script | `0` | Reclamos contabilizados. |
| `reclamos_rechazados` | `integer` | No, tras script | `0` | Reclamos rechazados. |
| `cancelaciones` | `integer` | No, tras script | `0` | Cancelaciones computadas. |
| `periodo_dias` | `integer` | No, tras script | `90` | Ventana temporal de cálculo. |
| `evidencia_corte` | `timestamp without time zone` | Sí | — | Límite temporal de evidencia procesada. |
| `actualizado_en` | `timestamp without time zone` | No, tras script | `CURRENT_TIMESTAMP` | Última actualización. |

### 5.8.6 Diccionario de datos de tablas adicionales

#### Tabla `alerta_solicitud_sin_ofertas`

Mantiene alertas relacionadas con solicitudes que no reciben ofertas a tiempo. Se admite una sola alerta activa por solicitud mediante índice único parcial; las alertas resueltas pueden conservar historial.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `uuid_generate_v4()` | Clave primaria. |
| `solicitud_id` | `uuid` | No | — | FK a solicitud, ON DELETE CASCADE. |
| `estado` | `estado_alerta` | No | `'ACTIVA'` | Estado ACTIVA o RESUELTA. |
| `minutos_configurados` | `integer` | No | — | Umbral aplicado; CHECK mayor que cero. |
| `vence_en_original` | `timestamp` | No | — | Vencimiento original de la solicitud. |
| `creada_en` | `timestamp` | No | `CURRENT_TIMESTAMP` | Instante de creación. |
| `resuelta_en` | `timestamp` | Sí | — | Instante de resolución. |
| `resuelta_por` | `uuid` | Sí | — | FK a usuario; ON DELETE SET NULL. |

#### Tabla `configuracion_alerta_sin_ofertas`

Configuración del umbral de alerta. El script inserta la fila identificada con 1, pero la tabla no contiene CHECK de fila única ni valor de default para `id` en el SQL inspeccionado.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `integer` | No | — | Clave primaria; seed de configuración usa 1. |
| `minutos_sin_ofertas` | `integer` | No | — | Umbral en minutos; CHECK > 0. |
| `actualizada_en` | `timestamp` | No | `CURRENT_TIMESTAMP` | Fecha de actualización. |
| `actualizado_por` | `uuid` | Sí | — | FK a usuario; ON DELETE SET NULL. |

#### Tabla `configuracion_clientes_conflictivos`

Fila de configuración de los criterios de detección. El `CHECK (id = 1)` implementa la restricción explícita de singleton.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `smallint` | No | `1` | PK con CHECK que fuerza valor 1. |
| `deteccion_activa` | `boolean` | No | `true` | Habilita o suspende detección. |
| `periodo_dias` | `integer` | No | `90` | Ventana de evaluación en días. |
| `min_reclamos_rechazados` | `integer` | No | `2` | Umbral de reclamos rechazados. |
| `min_cancelaciones` | `integer` | No | `3` | Umbral de cancelaciones. |
| `min_reportes` | `integer` | No | `3` | Umbral de reportes. |
| `min_reclamos_totales` | `integer` | No | `0` | Umbral adicional de reclamos totales. |
| `actualizado_en` | `timestamp` | No | `CURRENT_TIMESTAMP` | Momento de actualización. |
| `actualizado_por` | `uuid` | Sí | — | FK a usuario; sin ON DELETE explícito, por tanto NO ACTION por defecto. |

#### Tabla `cliente_conflictivo_resolucion`

Historial append-only de decisiones supervisoras sobre una ficha conflictiva. Almacena una instantánea de indicadores en `jsonb` y justificación validada por CHECK.

| Columna | Tipo | Nulo | Default | Descripción |
|---|---|---:|---|---|
| `id` | `uuid` | No | `uuid_generate_v4()` | Clave primaria. |
| `conflictivo_id` | `uuid` | No | — | FK a `cliente_conflictivo.id`. |
| `cliente_id` | `uuid` | No | — | FK a usuario afectado. |
| `supervisor_id` | `uuid` | No | — | FK a usuario supervisor. |
| `decision` | `decision_conflicto` | No | — | CONFIRMAR o DESESTIMAR. |
| `justificacion` | `text` | No | — | CHECK: longitud recortada entre 10 y 1000 caracteres. |
| `indicadores` | `jsonb` | No | — | Instantánea estructurada de indicadores. |
| `fecha` | `timestamp` | No | `CURRENT_TIMESTAMP` | Instante de resolución. |

#### Tabla técnica `migrations`

TypeORM puede crear una tabla técnica llamada `migrations` para registrar las migraciones ejecutadas. No forma parte de las veinte tablas de dominio ni aparece en `db/schema.sql`. Su presencia y columnas concretas dependen de que el comando de migraciones se haya ejecutado en una base determinada; no se describe una estructura no verificada en el repositorio.

### 5.8.7 Relaciones y cardinalidades

| Relación | Cardinalidad | Regla de negocio y mecanismo |
|---|---|---|
| `usuario`–`perfil_trabajador` | 1 : 0..1 | Un usuario tiene a lo sumo un perfil; `perfil_trabajador.usuario_id` es UNIQUE. |
| `usuario`–`cuenta_bancaria` | 1 : 0..1 | Una cuenta por usuario; FK única. |
| `usuario`–`solicitud` | 1 : N | Un cliente publica solicitudes; cada solicitud referencia un cliente. |
| `zona`–`solicitud` | 1 : N | Cada solicitud se ubica en una zona. |
| `perfil_trabajador`–`zona` | N : M | `trabajador_zona` materializa cobertura con PK compuesta. |
| `solicitud`–`oferta` | 1 : N | Una solicitud admite varias ofertas; regla de una oferta por trabajador se valida en aplicación, sin UNIQUE visible en schema base. |
| `perfil_trabajador`–`oferta` | 1 : N | Un trabajador puede ofertar en distintas solicitudes. |
| `solicitud`–`precio` | 1 : N | Los eventos de precio guardan precio previo/final e incrementos. |
| `solicitud`–`historial_estado` | 1 : N | Se conserva un evento por transición registrada. |
| `solicitud`–`pago` | 1 : 0..1 | `pago.solicitud_id` es UNIQUE: un pago por solicitud. |
| `pago`–`devolucion` | 1 : 0..N actualizado; 1 : 0..1 en esquema base | Devoluciones parciales autorizadas por script; suma de importes validada en servicio. Persisten discrepancias del DDL base. |
| `solicitud`–`calificacion` | 1 : N según FK | El esquema no crea UNIQUE que imponga una calificación única por autor/trabajo; reglas de elegibilidad y frecuencia viven en servicio. |
| `solicitud`–`reclamo` | 1 : N | Puede conservar reclamos asociados; el servicio aplica ventanas de negocio. |
| `perfil_trabajador`–`documento` | 1 : N | Un expediente reúne varios documentos. |
| `perfil_trabajador`–`suspension` | 1 : N | Se conservan sanciones sucesivas. |
| `usuario`–`cliente_conflictivo` | 1 : 0..1 | Una ficha por cliente mediante `cliente_id` UNIQUE. |
| `solicitud`–`alerta_solicitud_sin_ofertas` | 1 : N histórico | Índice parcial restringe a una alerta ACTIVA por solicitud; las resueltas se conservan. |
| `cliente_conflictivo`–`cliente_conflictivo_resolucion` | 1 : N | Decisiones históricas append-only. |
| `usuario`–`cliente_conflictivo_resolucion` | 1 : N en papeles separados | El cliente y el supervisor se guardan en FK distintas para la misma tabla. |

### 5.8.8 Restricciones, tipos enumerados e índices

**Claves primarias.** Las quince tablas base con identificador usan UUID excepto `zona`, que usa entero secuencial; `trabajador_zona` usa PK compuesta (`trabajador_id`, `zona_id`). Cada tabla adicional declara su PK en el SQL correspondiente. `configuracion_clientes_conflictivos` emplea `smallint` con CHECK de valor 1.

**Claves foráneas base.** Los nombres exactos del esquema base usan convención `fk_` y enlazan perfiles, cuentas, documentos, solicitudes, ofertas, precios, historiales, pagos, devoluciones, calificaciones, reclamos, suspensiones, conflictos y zonas. La política ON DELETE se detalla en la sección siguiente. Las tablas adicionales añaden sus propias referencias; el SQL declara `ON DELETE CASCADE` para alertas ligadas a solicitud y `ON DELETE SET NULL` para actores opcionales de alerta.

**Restricciones UNIQUE base observadas en `db/schema.sql`:**

| Nombre | Tabla/columna | Propósito |
|---|---|---|
| `uq_usuario_telefono` | `usuario(telefono)` | Identificador de acceso sin duplicados. |
| `uq_perfil_trabajador_usuario_id` | `perfil_trabajador(usuario_id)` | Máximo un perfil de trabajador por usuario. |
| `uq_cuenta_bancaria_usuario_id` | `cuenta_bancaria(usuario_id)` | Máximo una cuenta por usuario. |
| `uq_pago_solicitud_id` | `pago(solicitud_id)` | Máximo un pago por solicitud. |
| `uq_devolucion_pago_id` | `devolucion(pago_id)` | Restricción heredada, incompatible con varias devoluciones; debe eliminarse al aplicar extensión parcial. |
| `uq_cliente_conflictivo_cliente_id` | `cliente_conflictivo(cliente_id)` | Máximo una ficha por cliente. |

No hay UNIQUE para la pareja oferta-solicitud-trabajador en el DDL inspeccionado ni para las calificaciones por autor y solicitud. Si el servicio exige dichas reglas, son reglas de aplicación y no restricciones declarativas en el esquema base.

**CHECK de dominio.** El DDL base consultado define PK/FK/UNIQUE e índices, pero no define CHECK explícitos para estrellas, contadores o rangos. Las extensiones sí incluyen: `configuracion_alerta_sin_ofertas.minutos_sin_ofertas > 0`; `alerta_solicitud_sin_ofertas.minutos_configurados > 0`; `configuracion_clientes_conflictivos.id = 1`; y longitud recortada de justificación de resolución entre 10 y 1000. El límite de estrellas 1–5, sumas de devolución y otras condiciones se controlan en DTO/servicios conforme a documentación.

**Los once ENUM del esquema base:**

| Tipo | Valores |
|---|---|
| `usuario_estado_enum` | `ACTIVO`, `BLOQUEADO`, `ANONIMIZADO` |
| `solicitud_estado_enum` | `PUBLICADA`, `CON_OFERTAS`, `PENDIENTE_PAGO`, `CONFIRMADA`, `EN_PROGRESO`, `TERMINADA_TRABAJADOR`, `FINALIZADA`, `ANULADA`, `CANCELADA` |
| `historial_estado_estado_enum` | Los mismos nueve estados del ciclo de solicitud. |
| `solicitud_especialidad_enum` | `PLOMERIA`, `ALBANILERIA`, `ELECTRICIDAD`, `ELECTRODOMESTICOS` |
| `perfil_trabajador_especialidades_enum` | `PLOMERIA`, `ALBANILERIA`, `ELECTRICIDAD`, `ELECTRODOMESTICOS` |
| `perfil_trabajador_estado_enum` | `PENDIENTE`, `ACTIVO`, `PAUSADO`, `SUSPENDIDO`, `BAJA` |
| `oferta_estado_enum` | `ENVIADA`, `ELEGIDA`, `CERRADA`, `RECHAZADA` |
| `precio_tipo_enum` | `PREVIO`, `FINAL`, `INCREMENTO` |
| `pago_estado_qr_enum` | `PENDIENTE`, `PAGADO`, `VENCIDO`, `DEVUELTO` |
| `documento_estado_enum` | `PENDIENTE`, `APROBADO`, `RECHAZADO`, `REQUIERE_DATOS` |
| `reclamo_estado_enum` | `ABIERTO`, `RESPONDIDO`, `EN_REVISION_SUPERVISOR`, `RESUELTO`, `FALTA_TRABAJADOR`, `RECHAZADO` |

Los scripts posteriores definen además cuatro ENUM de dominio que no forman parte del conteo base de once: `estado_alerta` (ACTIVA, RESUELTA), `estado_cliente_conflictivo` (POTENCIAL, CONFIRMADO, DESESTIMADO), `decision_conflicto` (CONFIRMAR, DESESTIMAR) y `origen_reclamo` (CLIENTE, TRABAJADOR). Considerando todos los scripts, el esquema puede incluir quince tipos ENUM distintos.

**Dieciocho índices explícitos del esquema base:**

| Índice | Tabla y columnas | Uso principal |
|---|---|---|
| `idx_solicitud_cliente` | `solicitud(cliente_id)` | Listado de solicitudes del cliente. |
| `idx_solicitud_trabajador` | `solicitud(trabajador_confirmado_id)` | Trabajos asignados a perfil. |
| `idx_solicitud_zona` | `solicitud(zona_id)` | Filtro territorial. |
| `idx_solicitud_estado` | `solicitud(estado)` | Bandejas por estado. |
| `idx_solicitud_disponibles` | `solicitud(estado, urgente, creada_en)` | Selección y ordenamiento de solicitudes disponibles. |
| `idx_oferta_solicitud` | `oferta(solicitud_id)` | Ofertas de una solicitud. |
| `idx_oferta_trabajador` | `oferta(trabajador_id)` | Ofertas emitidas por trabajador. |
| `idx_oferta_estado` | `oferta(estado)` | Filtrado por estado de oferta. |
| `idx_calificacion_solicitud` | `calificacion(solicitud_id)` | Valoraciones de un trabajo. |
| `idx_calificacion_autor` | `calificacion(autor_id)` | Historial emitido. |
| `idx_calificacion_destinatario` | `calificacion(destinatario_id)` | Reputación recibida. |
| `idx_reclamo_solicitud` | `reclamo(solicitud_id)` | Reclamos de solicitud. |
| `idx_reclamo_estado` | `reclamo(estado)` | Bandeja por estado. |
| `idx_documento_trabajador` | `documento(trabajador_id, estado)` | Expediente y estado de documentos. |
| `idx_historial_solicitud` | `historial_estado(solicitud_id)` | Cronología de solicitud. |
| `idx_suspension_trabajador` | `suspension(trabajador_id)` | Historial de sanciones. |
| `idx_trabajador_zona_zona` | `trabajador_zona(zona_id)` | Búsqueda inversa de cobertura. |
| `idx_pago_estado_qr` | `pago(estado_qr)` | Consultas por estado QR/pago. |

Las PK y UNIQUE crean además índices de soporte, fuera del recuento de dieciocho índices explícitos. Las extensiones suman índices adicionales: `idx_cliente_conflictivo_estado`, `idx_reclamo_origen_fecha`, `idx_cc_resolucion_cliente_fecha`, `idx_cc_resolucion_conflictivo`, índice único parcial `ux_alerta_sin_ofertas_activa`, `ix_alerta_sin_ofertas_estado` y, tras devoluciones parciales, `idx_devolucion_pago_id`. Por tanto, “18” describe únicamente los índices explícitos definidos en `db/schema.sql`, no el total del estado evolucionado.

### 5.8.9 Estrategia ON DELETE y discrepancias

El esquema emplea `CASCADE` en relaciones de dependencia estricta y `NO ACTION` (comportamiento predeterminado de PostgreSQL si no se especifica otra política) para preservar referencias de negocio, financieras o históricas. Las cascadas base verificadas son: perfil y cuenta bancaria desde usuario; documentos desde perfil; tabla puente trabajador-zona desde trabajador o zona; y ofertas, precios, historial y calificaciones desde solicitud. Las tablas de alertas usan CASCADE desde solicitud para no dejar alertas huérfanas. En alertas, `resuelta_por` y `actualizado_por` usan `SET NULL` para conservar la alerta/configuración si se elimina el usuario actor.

| FK (padre indicado) | Política declarada o efectiva | Justificación funcional |
|---|---|---|
| `perfil_trabajador.usuario_id → usuario` | CASCADE | El perfil depende de la identidad. |
| `cuenta_bancaria.usuario_id → usuario` | CASCADE | Dato dependiente de cuenta; aplicación debe gestionar retención según obligaciones aplicables. |
| `documento.trabajador_id → perfil_trabajador` | CASCADE | Expediente subordinado al perfil; considerar política de retención antes de borrar físicamente. |
| `trabajador_zona.trabajador_id → perfil_trabajador` | CASCADE | Relación puente dependiente. |
| `trabajador_zona.zona_id → zona` | CASCADE | Relación puente dependiente del catálogo. |
| `oferta.solicitud_id → solicitud` | CASCADE | Oferta carece de sentido aislada de solicitud, aunque eliminar una solicitud histórica puede borrar evidencia; debe preferirse baja lógica en operación. |
| `precio.solicitud_id → solicitud` | CASCADE | Evento ligado a solicitud; la retención puede requerir baja lógica. |
| `historial_estado.solicitud_id → solicitud` | CASCADE | Historial ligado a solicitud; no obstante, esta política no equivale a auditoría inmutable ante borrado físico. |
| `calificacion.solicitud_id → solicitud` | CASCADE | Valoración subordinada al trabajo. |
| `solicitud.cliente_id → usuario` | NO ACTION | Impide borrar identidad con solicitudes relacionadas. |
| `solicitud.trabajador_confirmado_id → perfil_trabajador` | NO ACTION | Preserva asignaciones. |
| `solicitud.zona_id → zona` | NO ACTION | Evita eliminar catálogo referido. |
| `oferta.trabajador_id → perfil_trabajador` | NO ACTION | Preserva autoría de ofertas. |
| `pago.solicitud_id → solicitud` | NO ACTION | Protección de registros financieros. |
| `devolucion.pago_id → pago` | NO ACTION | Conserva relación financiera y evidencia de devolución. |
| `reclamo.solicitud_id → solicitud` | NO ACTION | Conserva expediente de reclamo. |
| `historial_estado.usuario_id → usuario` | NO ACTION | Conserva actor de auditoría. |
| `calificacion.autor_id/destinatario_id → usuario` | NO ACTION | Conserva partes de la evaluación. |
| `documento.revisado_por`, `suspension.aplicada_por`, `cliente_conflictivo.registrado_por → usuario` | NO ACTION, salvo nullable | Evita perder referencia del actor cuando existe. |
| `alerta.solicitud_id → solicitud` | CASCADE | Alerta no tiene objeto operativo tras eliminar solicitud. |
| `alerta.resuelta_por`, `config_alerta.actualizado_por → usuario` | SET NULL | Retiene el registro aunque desaparezca actor. |
| `cliente_conflictivo_resolucion` a cliente/conflictivo/supervisor | NO ACTION predeterminado | Protege historial de decisiones; no se declara cascada. |

**Discrepancias y límites detectados:**

1. `docs/5.8-base-datos.md` y el contexto describen que `devolucion.pago_id` dejó de ser UNIQUE para admitir devoluciones parciales. `backend/sql/devoluciones-parciales.sql` confirma la intención y elimina tanto `uq_devolucion_pago_id` como el nombre histórico `devolucion_pago_id_key`, y crea `idx_devolucion_pago_id`. Sin embargo, `db/schema.sql` todavía crea `uq_devolucion_pago_id`. Una instalación nueva que ejecute `db:setup` y no ejecute después `db:deploy` conservará la restricción antigua e impedirá varias filas por pago. Debe asegurarse que el proceso de despliegue aplique el script después del esquema base y, de ser posible, actualizar el esquema reproducible para que exprese el estado actual.
2. El modelo relacional y el inventario inicial se refieren a marcas de tiempo genéricas, pero `db/schema.sql` crea mayormente `timestamp without time zone`. Las tablas adicionales también usan `timestamp` (sin especificación de zona) en los scripts observados. No es correcto afirmar que las columnas actuales sean `timestamptz`; la recomendación de adoptar UTC/timestamptz es una mejora de diseño posible, no el estado verificado.
3. El documento fuente etiqueta `comprobante_transferencia` como JSON/`jsonb` en su justificación, pero `schema.sql` define `text`. En paralelo, `jsonb` está verificado en `perfil_trabajador.precios_estimados` y `cliente_conflictivo_resolucion.indicadores`.
4. El DDL base contiene once ENUM; cuatro tipos ENUM adicionales se introducen en scripts posteriores. No debe confundirse el conteo base con el conjunto evolucionado.
5. Los dieciocho índices enumerados son los índices explícitos del esquema base. Los scripts posteriores añaden índices y el índice simple de devoluciones parciales.
6. La documentación relacional inicial presenta nombres y relaciones simplificadas. Para nulabilidad, default y tipo prevalecen las declaraciones de `db/schema.sql` y scripts SQL; reglas sin restricción explícita permanecen en servicios.
7. El documento compartido menciona tabla técnica de TypeORM `migrations`. Su esquema de columnas no se verificó en una base activa; el archivo SQL base no la crea.
8. `configuracion_alerta_sin_ofertas` se describe como singleton, pero la tabla sólo declara PK en `id`; el SQL inserta el valor 1, sin CHECK que impida otras filas. Contrasta con `configuracion_clientes_conflictivos`, que sí impone `CHECK(id=1)`.
9. Los nombres de comandos `db:setup` y `db:deploy` se documentan en README y en `docs/5.8-base-datos.md`. `db:setup` es destructivo; `db:deploy` aplica scripts/migración sin borrar datos. En bases existentes, el resultado depende de que se ejecuten todos los artefactos versionados en orden previsto.

### 5.8.10 Justificación del diseño

**Normalización.** La separación de usuario, perfil profesional, cuenta bancaria, solicitud, oferta, evento de precio, pago, devolución, valoración, reclamo y sanción evita concentrar atributos de ciclos de vida distintos en una sola fila. La cobertura geográfica usa tabla puente para resolver la relación N:M. El historial de estados separa la situación vigente del registro de transiciones. Se considera un diseño orientado a 3FN en sus entidades principales, aunque arreglos de uso acotado y `jsonb` se aceptan conscientemente por conveniencia funcional; la normalización no se debe afirmar como una propiedad formal comprobada mediante análisis de dependencias de cada columna.

**UUID y catálogo entero.** Las claves UUID reducen exposición de secuencias en identificadores públicos y facilitan generación distribuida. `zona` usa entero secuencial por tratarse de un catálogo pequeño; la elección no convierte el ID en secreto ni mecanismo de autorización.

**`jsonb` y arreglos.** `precios_estimados` y `indicadores` se almacenan en `jsonb` porque representan estructuras variables que se consultan como conjunto. Listas breves tales como roles, zonas vecinas y URLs de fotografías se modelan como arreglos PostgreSQL. Este enfoque reduce tablas auxiliares, pero impone que las reglas internas de esos valores se validen en aplicación o mediante restricciones adicionales cuando se requiera.

**Temporalidad.** El esquema real usa `timestamp without time zone` en la base reproducible y `timestamp` en extensiones, además de `date` para fechas sin hora. La elección observada debe documentarse tal cual; para despliegues en varias zonas horarias conviene definir una política UTC consistente y evaluar una migración a `timestamptz`, que no se atribuye al estado actual.

**Separación de precio, pago y devolución.** `precio` registra cotizaciones e incrementos; `pago` representa importes y etapas de cobro/transferencia; `devolucion` registra montos devueltos. Separarlas evita sobrescribir el precio negociado con un evento financiero y permite múltiples devoluciones parciales en la versión actualizada. La validación de suma de devoluciones se realiza en el servicio frente al anticipo.

**Historial y auditoría.** `historial_estado`, fechas de confirmación, información de transferencia y `cliente_conflictivo_resolucion` conservan hechos del flujo y actores. Las FK NO ACTION de datos sensibles evitan borrado accidental del padre con evidencia dependiente. La cascada en algunas relaciones significa, sin embargo, que el borrado físico sí puede eliminar historial subordinado; la baja lógica y las políticas de retención deben orientar el uso productivo.

### 5.8.11 Reproducibilidad y operación

`db/schema.sql` crea de forma transaccional la extensión UUID, los once ENUM, las dieciséis tablas base, sus claves, restricciones e índices. Su bloque de limpieza elimina objetos del proyecto y los vuelve a crear; por consiguiente, no es un script de actualización conservadora para una base con datos que deban preservarse. `db/seed.sql` carga datos demostrativos de forma idempotente según la documentación del proyecto.

`npm run db:setup` se documenta como procedimiento destructivo de reconstrucción: ejecuta esquema y seed. Debe reservarse para una base descartable o para una instalación inicial autorizada, porque elimina y recrea las tablas base. La alternativa manual equivalente consiste en ejecutar `db/schema.sql` y luego `db/seed.sql` con `psql` sobre una base vacía.

`npm run db:deploy` se documenta como actualización no destructiva: aplica el esquema base sólo cuando procede sobre una base vacía, y luego las extensiones SQL versionadas de `backend/database/`, `backend/sql/` y la migración TypeORM de cobertura geográfica. El detalle operacional está en `backend/database/README.md`. Debido a que los artefactos se distribuyen en varias rutas y a la discrepancia de unicidad de devoluciones, debe verificarse el orden real del script de despliegue antes de afirmar que una base recién recreada soporta devoluciones parciales.

Los cambios estructurales futuros deben incorporarse de forma versionada. En el repositorio hay scripts SQL idempotentes para alertas, clientes conflictivos y devoluciones parciales, además de una migración TypeORM `backend/src/database/migrations/1795747200000-CoberturaGeografica.ts`. La tabla `migrations` es técnica y no representa datos del dominio. `synchronize: false` evita que TypeORM altere automáticamente el esquema al levantar la API; por ello la reproducibilidad depende de aplicar correctamente los artefactos versionados en cada ambiente.

<div style="page-break-after: always;"></div>

## 5.9 Documentación de la API REST

### 5.9.1 Alcance y método de verificación

Este apartado describe la interfaz HTTP expuesta por el backend NestJS de Arréglalo Ya. La inspección se realizó sobre el código disponible en `backend/src`, en particular `main.ts`, `app.module.ts`, controladores, DTO, guardas, decoradores de roles e interfaces de respuesta. La fuente normativa para cada ruta es el decorador del controlador; la fuente para validaciones es el DTO y la tubería global; la fuente para errores de negocio son las excepciones visibles en servicios. Cuando no fue posible verificar una propiedad a partir de esos elementos, se marca explícitamente como **Pendiente de evidencia**.

El inventario comprende las rutas declaradas por controladores, no rutas inferidas desde pantallas, historias de usuario o documentación histórica. Los parámetros entre llaves o con dos puntos representan segmentos dinámicos. En las rutas documentadas se conserva la grafía exacta del controlador.

### 5.9.2 Convenciones generales

| Aspecto | Contrato comprobado |
|---|---|
| URL base | En despliegue documentado: `https://arreglalo-ya-api-n3ct.onrender.com`. La disponibilidad histórica no prueba que el commit actualmente examinado esté desplegado. En local, el backend escucha en el puerto `3000` por defecto. |
| Prefijo global | `/` (raíz); no se configura un prefijo `/api` en `main.ts`. Las rutas se concatenan directamente, por ejemplo `/auth/login`. |
| Formato | Los cuerpos JSON y las respuestas de objetos se serializan como JSON. Las cargas de archivos usan `multipart/form-data`; las descargas de archivo son contenido binario con MIME. |
| Autenticación | JWT mediante encabezado `Authorization: Bearer <JWT ficticio>`. Los endpoints que declaran `JwtAuthGuard` lo requieren. Login, registro, solicitud de código, zonas públicas, descarga pública de imágenes y health no declaran ese guard. |
| Ejemplo de encabezado | `Authorization: Bearer eyJhbGciOi...TOKEN-FICTICIO...` (valor ilustrativo, no utilizable). |
| Autorización | `RolesGuard` junto con `@Roles(...)`. `SUPERADMIN` hereda permisos de `SUPERVISOR`, pero no los de `CLIENTE` o `TRABAJADOR`, conforme al guard. |
| Versionado | No hay versionado de URI ni prefijo de versión configurado. Se recomienda considerar esta ausencia al evolucionar contratos; no debe asumirse compatibilidad entre versiones. |
| Validación | `ValidationPipe` global con transformación habilitada, `whitelist: true` y `forbidNonWhitelisted: true`. Las propiedades no reconocidas se rechazan; los DTO aplican validadores `class-validator`. |
| Identificadores | Los parámetros UUID reciben `ParseUUIDPipe`; algunos IDs numéricos de zonas usan `ParseIntPipe`. Un UUID mal formado produce error de validación. |
| Paginación | No se comprobó paginación común. Los listados inspeccionados retornan arreglos; algunos aceptan filtros específicos. No se debe interpretar que los listados estén paginados. |
| Filtros | Existen filtros mediante DTO de consulta en trabajadores, solicitudes disponibles, suspensiones, conflictivos y reportes. Los campos exactos deben leerse en cada subsección; no se presume que otros listados admitan filtros. |
| Códigos observados | 200, 201, 204, 400, 401, 403, 404, 409, 429; health agrega 503. El código 201 es el predeterminado de NestJS para POST sin `@HttpCode`; los GET/PATCH/PUT/DELETE se rigen por los valores predeterminados o por decoradores explícitos. |
| Errores | Las excepciones NestJS usuales se presentan como JSON con `statusCode`, `message` y `error` (o un objeto explícito proporcionado por la excepción). La forma concreta de cada fallo no está centralizada en un filtro visible. |
| OpenAPI | No se encontró configuración ni publicación Swagger/OpenAPI en el backend inspeccionado. Este inventario se deriva de código ejecutable, DTO e interfaces, no de un esquema OpenAPI. |
| CORS | Se permiten métodos GET, HEAD, POST, PATCH, PUT, DELETE y OPTIONS; encabezados `Content-Type` y `Authorization`. El origen se configura mediante `CORS_ORIGIN`. OPTIONS es preflight, no endpoint de negocio inventariado. |

Ejemplo mínimo de solicitud autenticada:

```http
GET /usuarios/mi-cuenta HTTP/1.1
Host: arreglalo-ya-api-n3ct.onrender.com
Authorization: Bearer eyJhbGciOi...TOKEN-FICTICIO...
Accept: application/json
```

Ejemplo genérico de error de validación (la lista de mensajes depende del DTO y de NestJS):

```json
{
  "statusCode": 400,
  "message": ["property noReconocida should not exist"],
  "error": "Bad Request"
}
```

### 5.9.3 Resumen de módulos y cobertura

El número de endpoints se cuenta por cada combinación método/ruta declarada en controladores, incluyendo aliases. El endpoint raíz y health se contabilizan como módulo de salud. No se cuentan rutas de archivos estáticos ajenas a controladores ni preflight CORS.

| Módulo | Responsabilidad | Endpoints inventariados |
|---|---|---:|
| Autenticación | Solicitud OTP, registro y acceso con credenciales | 3 |
| Usuarios | Cambio de rol, activación de trabajador y baja de cuenta propia | 3 |
| Zonas públicas | Consulta del catálogo de zonas activas | 1 |
| Trabajadores | Perfil propio/público, búsqueda y pausa | 5 |
| Verificación | Carga, reemplazo, consulta y revisión de documentos | 6 |
| Solicitudes y ofertas | Ciclo de solicitud, ofertas, precios, pagos asociados y cancelación | 17 |
| Pagos y transferencia | Confirmaciones y gestión de transferencia | 6 |
| Calificaciones y reputación | Calificaciones, comentarios y resúmenes | 7 |
| Reclamos | Presentación, respuesta, resolución y bandejas | 6 |
| Suspensiones | Consulta individual y administración de sanciones | 3 |
| Devoluciones | Consulta y registro de devoluciones parciales | 3 |
| Clientes conflictivos | Detección, registro, consulta y resolución | 6 |
| Alertas | Alertas de solicitudes sin ofertas y ampliación de plazo | 4 |
| Administración de zonas | Gestión y cobertura de zonas | 6 |
| Administración de supervisores | Alta, consulta, modificación y desactivación | 6 |
| Reportes administrativos | Reportes agregados por tema | 5 |
| Uploads/storage | Carga de imagen y entrega de imagen | 2 |
| Configuración | Parámetros globales, historial y parámetros de conflictivos/alertas | 7 |
| Health y raíz | Comprobación de servicio y base de datos; respuesta raíz | 2 |
| **Total** |  | **102** |

### 5.9.4 Notación de solicitudes, respuestas y errores

En las tablas, «No aplica» indica que el método no consume cuerpo declarado por controlador. Para cargas multipart se indican campos de formulario y límites visibles. Las respuestas de ejemplo son ilustrativas y usan datos ficticios; las formas se basan en los tipos de retorno e interfaces cuando están disponibles. Si una interfaz o DTO concreto no se pudo inspeccionar en el material presentado, se indica **Pendiente de evidencia**, sin completar el contrato por intuición.

Los códigos de error de servicio consignados expresan excepciones que el servicio puede producir según la ruta de negocio; no constituyen una lista exhaustiva de todos los errores internos. El formato de mensaje literal puede variar con el caso y por ello se diferencia entre mensaje verificado y causa general.

### 5.9.5 Autenticación

#### POST `/auth/solicitar-codigo`

- **Descripción:** inicia la verificación por código de un teléfono para el registro.
- **Autenticación y permisos:** pública; no declara guard ni roles.
- **Parámetros:** ninguno.
- **Cuerpo (`SolicitarCodigoDto`):**

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| `telefono` | string | Sí | El DTO valida el teléfono; formato/regla exactos: Pendiente de evidencia si no se dispone de la definición del DTO. |

- **Respuesta exitosa:** 200. `SolicitarCodigoResponse`; campos exactos: Pendiente de evidencia, ya que no se verificó aquí la interfaz de respuesta.
- **Ejemplo:**

```json
{"mensaje":"Código solicitado","expira_en_segundos":300}
```

El contenido del ejemplo debe cotejarse con la interfaz exacta antes de usarlo como contrato: **Pendiente de evidencia**.
- **Errores:** 400 por validación o teléfono no admisible; 429 por límite/bloqueo cuando aplique. Los servicios de OTP limitan vigencia y reintentos; mensaje literal por caso: Pendiente de evidencia.

#### POST `/auth/registro`

- **Descripción:** registra usuario usando los datos de alta y el código de verificación requerido por el flujo.
- **Autenticación y permisos:** pública.
- **Parámetros:** ninguno.
- **Cuerpo (`RegistroDto`):**

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| Propiedades del registro | DTO | Sí | **Pendiente de evidencia:** consultar `auth/dto/registro.dto.ts` para transcribir el conjunto completo de campos y decoradores. No se enumeran campos inferidos. |

- **Respuesta exitosa:** 201, `UsuarioPublico`; no incluye `password_hash` según el mapeo público.
- **Ejemplo JSON:** **Pendiente de evidencia** para las propiedades exactas del tipo público.
- **Errores:** 400 por DTO/OTP inválido; 409 por teléfono ya registrado si lo lanza el servicio; otros mensajes exactos: Pendiente de evidencia.

#### POST `/auth/login`

- **Descripción:** autentica por teléfono y contraseña y entrega un token de sesión junto con datos de usuario/rol.
- **Autenticación y permisos:** pública; este es el mecanismo para obtener JWT.
- **Parámetros:** ninguno.
- **Cuerpo (`LoginDto`):**

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| Propiedades de login | DTO | Sí | **Pendiente de evidencia:** consultar `auth/dto/login.dto.ts`; no se reproduce ninguna credencial real. |

- **Respuesta exitosa:** 200, `AuthTokenResponse`.
- **Ejemplo seguro:**

```json
{"access_token":"eyJhbGciOi...JWT-FICTICIO...","token_type":"Bearer","usuario":{"id":"00000000-0000-4000-8000-000000000001","rol":"CLIENTE"}}
```

Las claves exactas de `AuthTokenResponse` requieren cotejo de su interfaz: Pendiente de evidencia. El token del ejemplo es ficticio.
- **Errores:** 401 por credenciales inválidas; 429 por bloqueo después de intentos fallidos según política; 400 por DTO no válido. Mensajes exactos: Pendiente de evidencia.

### 5.9.6 Usuarios

#### PATCH `/usuarios/cambiar-rol`

- **Descripción:** cambia el rol activo de la propia sesión y devuelve credenciales de sesión actualizadas.
- **Autenticación y permisos:** JWT; cualquier usuario autenticado sujeto a reglas del servicio.
- **Parámetros:** ninguno.
- **Cuerpo (`CambiarRolDto`):**

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| `rol` | enum/string | Sí | El DTO limita los roles admitidos; detalle exacto: Pendiente de evidencia. |

- **Respuesta:** 200, `AuthTokenResponse`; incluir token solo como respuesta, nunca copiar un token real a documentación.
- **Ejemplo:** `{"access_token":"JWT-FICTICIO","token_type":"Bearer","usuario":{"id":"00000000-0000-4000-8000-000000000001","rol":"TRABAJADOR"}}` (forma exacta pendiente de cotejo).
- **Errores:** 400 rol no permitido/estado incompatible; 401 token inválido; 403 por permiso/rol; 404 usuario no disponible. Causas literales: Pendiente de evidencia.

#### POST `/usuarios/activar-trabajador`

- **Descripción:** activa el perfil de trabajador de la cuenta autenticada.
- **Permisos:** JWT, reglas de elegibilidad del servicio.
- **Parámetros:** ninguno.
- **Cuerpo (`ActivarTrabajadorDto`):**

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| Campos de activación | DTO | Sí | **Pendiente de evidencia:** se requiere leer el DTO completo para establecer nombres y validadores. |

- **Respuesta:** 201, `ActivacionTrabajadorResponse`; campos exactos Pendiente de evidencia.
- **Ejemplo:** contrato exacto Pendiente de evidencia.
- **Errores:** 400 datos o estado inválidos; 401 sin sesión; 409 si el perfil ya existe o hay conflicto; detalle exacto Pendiente de evidencia.

#### DELETE `/usuarios/mi-cuenta`

- **Descripción:** inicia/elabora la eliminación de la cuenta autenticada con confirmación del usuario.
- **Permisos:** JWT; opera sobre la propia identidad.
- **Parámetros:** ninguno.
- **Cuerpo (`EliminarCuentaDto`):**

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| Campos de confirmación | DTO | Sí | **Pendiente de evidencia:** contrato completo del DTO no transcrito. |

- **Respuesta:** 200, `EliminacionCuentaResponse` (el controlador no fija 204).
- **Ejemplo:** **Pendiente de evidencia** por falta de propiedades verificadas.
- **Errores:** 400 solicitud/confirmación inválida; 401 no autenticado; 409 si restricciones de negocio impiden la baja; mensaje concreto Pendiente de evidencia.

### 5.9.7 Zonas públicas

#### GET `/zonas`

- **Descripción:** devuelve el catálogo público de zonas.
- **Autenticación/permisos:** pública.
- **Parámetros:** ninguno.
- **Cuerpo:** no aplica.
- **Respuesta:** 200, arreglo de `ZonaPublica`.
- **Ejemplo:**

```json
[{"id":1,"nombre":"Zona Centro","activa":true}]
```

Las propiedades precisas dependen de `ZonaPublica`; el ejemplo es esquemático y debe contrastarse con la interfaz.
- **Errores:** 500 ante fallo no controlado de persistencia; error específico del servicio: Pendiente de evidencia.

### 5.9.8 Trabajadores

#### GET `/trabajadores/perfil`

- **Descripción:** obtiene el perfil privado del trabajador autenticado.
- **Permisos:** JWT, rol `TRABAJADOR`.
- **Parámetros/cuerpo:** ninguno.
- **Respuesta:** 200 `PerfilTrabajadorPropio`.
- **Ejemplo:** Pendiente de evidencia para el conjunto completo de campos de la interfaz.
- **Errores:** 401, 403; 404 si no existe perfil, sujeto al servicio.

#### PATCH `/trabajadores/perfil`

- **Descripción:** actualiza parcialmente el perfil del trabajador.
- **Permisos:** JWT, `TRABAJADOR`.
- **Cuerpo (`ActualizarPerfilTrabajadorDto`):**

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| Campos actualizables del perfil | DTO | No necesariamente | **Pendiente de evidencia:** se requiere transcribir cada propiedad, tipo, opcionalidad y validadores del DTO. |

- **Respuesta:** 200 `PerfilTrabajadorPropio`.
- **Ejemplo:** Pendiente de evidencia; no se inventan propiedades.
- **Errores:** 400 validación; 401/403; 404 perfil ausente; 409 por regla de negocio cuando proceda.

#### PATCH `/trabajadores/pausa`

- **Descripción:** modifica el estado de pausa/disponibilidad del trabajador.
- **Permisos:** JWT, `TRABAJADOR`.
- **Cuerpo (`CambiarPausaDto`):**

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| Campos de acción/pausa | DTO | Sí | **Pendiente de evidencia:** revisar `cambiar-pausa.dto.ts` para el valor enum y reglas exactas. |

- **Respuesta:** 200 `PerfilTrabajadorPropio`.
- **Errores:** 400 transición no válida; 401/403; 404 perfil ausente. Mensaje exacto Pendiente de evidencia.

#### GET `/trabajadores/buscar`

- **Descripción:** búsqueda de trabajadores para un cliente, con criterios de consulta.
- **Permisos:** JWT, `CLIENTE`.
- **Query:** `BuscarTrabajadoresQueryDto`; nombres, obligatoriedad y rangos exactos: **Pendiente de evidencia**.
- **Respuesta:** 200 arreglo `TrabajadorMatch[]`.
- **Ejemplo:** `[{"trabajador_id":"00000000-0000-4000-8000-000000000002","nombre":"Técnico de ejemplo"}]` es ilustrativo, no un contrato verificado; esquema exacto Pendiente de evidencia.
- **Errores:** 400 filtros mal formados; 401/403; 500 persistencia.

#### GET `/trabajadores/:id`

- **Descripción:** consulta el perfil público indicado por ID de perfil.
- **Permisos:** JWT, `CLIENTE`.
- **Parámetro de ruta:** `id`, UUID.
- **Respuesta:** 200 `TrabajadorPerfilPublico`.
- **Errores:** 400 UUID inválido; 401/403; 404 trabajador/perfil no encontrado.

### 5.9.9 Verificación de trabajadores

#### POST `/verificacion/documentos`

- **Descripción:** carga un conjunto de documentos del trabajador para revisión.
- **Permisos:** JWT, `TRABAJADOR`.
- **Cuerpo:** `multipart/form-data`; hasta cinco archivos, máximo definido por `MAX_DOCUMENTO_BYTES` por archivo. Nombres de campos: `CARNET_ANVERSO`, `CARNET_REVERSO`, `SELFIE`, `REJAP`, `CERTIFICADO`; el DTO adicional `CargarDocumentosDto` agrega metadatos, cuyo detalle es Pendiente de evidencia.

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| Campos de archivo enumerados | archivo | Según requisitos de verificación | Máximo 1 archivo por campo y 5 archivos totales; tamaño y MIME/extensión validados. |
| Metadatos del DTO | multipart/texto | Pendiente | Pendiente de evidencia; verificar `cargar-documentos.dto.ts`. |

- **Respuesta:** 201 `RespuestaCargaDocumentos`; forma exacta Pendiente de evidencia.
- **Errores:** 400 archivo ausente/ inválido o datos inválidos; 401/403; 404 si no existe usuario; 409 transición incompatible.

#### POST `/verificacion/documentos/:tipo`

- **Descripción:** reemplaza documento existente de un tipo indicado.
- **Permisos:** JWT, `TRABAJADOR`.
- **Ruta:** `tipo` (texto; los tipos válidos están condicionados por enums/servicio; Pendiente de evidencia).
- **Cuerpo:** multipart con campo de archivo de tipo correspondiente; límite de un archivo.
- **Respuesta:** 201 `RespuestaCargaDocumentos`.
- **Errores:** 400 tipo/archivo inválido; 401/403; 404 documento/usuario no encontrado; 409 estado incompatible.

#### GET `/verificacion/bandeja`

- **Descripción:** lista expedientes pendientes/gestionables para supervisión.
- **Permisos:** JWT, `SUPERVISOR` o `SUPERADMIN`.
- **Respuesta:** 200 `ExpedienteVerificacion[]`; sin parámetros ni cuerpo.
- **Errores:** 401/403; 500 persistencia.

#### GET `/verificacion/estado`

- **Descripción:** consulta el estado de verificación propio.
- **Permisos:** JWT, `TRABAJADOR`.
- **Respuesta:** 200 `EstadoVerificacionTrabajador`.
- **Errores:** 401/403; 404 perfil ausente según servicio.

#### GET `/verificacion/:trabajadorId/documentos/:documentoId/archivo`

- **Descripción:** descarga/visualiza el archivo documental privado.
- **Permisos:** JWT; `TRABAJADOR`, `SUPERVISOR` o `SUPERADMIN`; el servicio comprueba alcance del recurso.
- **Ruta:** `trabajadorId` y `documentoId`, UUID.
- **Respuesta:** 200 binaria con `Content-Type`, `Content-Disposition` inline y longitud.
- **Errores:** 400 UUID inválido; 401/403; 404 si no existe o no hay acceso al recurso.

#### PATCH `/verificacion/:trabajadorId/documentos/:documentoId/revisar`

- **Descripción:** registra decisión de revisión del documento.
- **Permisos:** JWT, `SUPERVISOR` o `SUPERADMIN`.
- **Ruta:** ambos identificadores UUID.
- **Cuerpo (`RevisarVerificacionDto`):** decisión/observación conforme al DTO; nombres, validaciones y obligatoriedad: Pendiente de evidencia.
- **Respuesta:** 200 `ResultadoRevisionVerificacion`.
- **Errores:** 400 decisión inválida; 401/403; 404 documento/trabajador; 409 estado no revisable.

### 5.9.10 Solicitudes y ofertas

Los endpoints siguientes comparten prefijo `/solicitudes`. Todos los IDs de solicitud/oferta/precio mostrados se procesan como UUID mediante `ParseUUIDPipe`.

#### POST `/solicitudes`

- **Descripción:** publica una solicitud de servicio.
- **Permisos:** JWT, `CLIENTE`.
- **Cuerpo (`CrearSolicitudDto`):**

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| Campos de creación | DTO | Sí | **Pendiente de evidencia:** falta transcripción completa de `crear-solicitud.dto.ts`; incluye reglas para contenido, zona/fotos si están declaradas allí. |

- **Respuesta:** 201 `SolicitudPublica`.
- **Ejemplo:** `{"id":"00000000-0000-4000-8000-000000000010","estado":"PUBLICADA"}` (campos ilustrativos parciales; contrato completo Pendiente de evidencia).
- **Errores:** 400 datos inválidos/regla; 401/403; 404 zona no encontrada; 409 conflicto de estado.

#### GET `/solicitudes/disponibles`

- **Descripción:** lista solicitudes visibles para el trabajador según criterios de consulta y cobertura.
- **Permisos:** JWT, `TRABAJADOR`.
- **Query:** `ListarDisponiblesQueryDto`; filtros y validadores exactos Pendiente de evidencia.
- **Respuesta:** 200 `SolicitudDisponible[]`.
- **Errores:** 400 filtro inválido; 401/403; 500 persistencia.

#### GET `/solicitudes/mias`

- **Descripción:** lista solicitudes propias del cliente autenticado.
- **Permisos:** JWT, `CLIENTE`.
- **Respuesta:** 200 `SolicitudPublica[]`; no query/body.
- **Errores:** 401/403; 500 persistencia.

#### GET `/solicitudes/mis-ofertas`

- **Descripción:** lista ofertas emitidas por el trabajador autenticado, asociadas a sus solicitudes.
- **Permisos:** JWT, `TRABAJADOR`.
- **Respuesta:** 200 `OfertaConSolicitud[]`.
- **Errores:** 401/403; 500 persistencia.

#### GET `/solicitudes/:id`

- **Descripción:** devuelve el detalle de solicitud visible para las partes autorizadas.
- **Permisos:** JWT, `CLIENTE` o `TRABAJADOR`; el servicio comprueba la relación con el recurso.
- **Ruta:** `id` UUID.
- **Respuesta:** 200 `SolicitudDetalle`.
- **Errores:** 400 UUID inválido; 401/403; 404 recurso inexistente o no accesible.

#### GET `/solicitudes/:id/ofertas`

- **Descripción:** lista ofertas de una solicitud para su cliente.
- **Permisos:** JWT, `CLIENTE` propietario.
- **Ruta:** `id` UUID.
- **Respuesta:** 200 `OfertaConTrabajador[]`.
- **Errores:** 400 UUID; 401/403; 404 solicitud no encontrada/no propia.

#### GET `/solicitudes/:id/pago`

- **Descripción:** obtiene el pago vinculado con la solicitud para sus partes.
- **Permisos:** JWT, `CLIENTE` o `TRABAJADOR`; control de pertenencia en servicio.
- **Respuesta:** 200 `PagoSolicitudPublico`.
- **Errores:** 400 UUID; 401/403; 404 pago/solicitud no encontrado o no accesible.

#### GET `/solicitudes/:id/precios`

- **Descripción:** lista precio base, precio final e incrementos vinculados a la solicitud.
- **Permisos:** JWT, `CLIENTE` o `TRABAJADOR`, sujeto a control de recurso.
- **Respuesta:** 200 `PrecioPublico[]`.
- **Errores:** 400 UUID; 401/403; 404 solicitud no accesible.

#### PATCH `/solicitudes/:id/terminar`

- **Descripción:** trabajador marca terminado el trabajo.
- **Permisos:** JWT, `TRABAJADOR` asignado.
- **Respuesta:** 200 `SolicitudPublica`.
- **Errores:** 400 transición de estado inválida; 401/403; 404 solicitud no encontrada/no asignada; 409 conflicto de estado.

#### POST `/solicitudes/:id/cancelar`

- **Descripción:** cancela una solicitud aplicando reglas de devolución según actor y estado.
- **Permisos:** JWT, `CLIENTE` o `TRABAJADOR` involucrado.
- **Cuerpo (`CancelarSolicitudDto`):**

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| Motivo/confirmación | DTO | Según definición | **Pendiente de evidencia:** transcribir campos desde `cancelar-solicitud.dto.ts`. |

- **Respuesta:** 201 `ResolucionCancelacion`.
- **Errores:** 400 cancelación fuera de regla; 401/403; 404 solicitud; 409 transición incompatible.

#### POST `/solicitudes/:id/ofertas`

- **Descripción:** crea una oferta de trabajador para la solicitud.
- **Permisos:** JWT, `TRABAJADOR` verificado y habilitado conforme al servicio.
- **Cuerpo (`CrearOfertaDto`):**

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| Campos de oferta | DTO | Sí | **Pendiente de evidencia:** consultar el DTO para importe, descripción, plazo y validadores, sin suponerlos. |

- **Respuesta:** 201 `OfertaPublica`.
- **Errores:** 400 reglas/DTO; 401/403; 404 solicitud; 409 oferta duplicada o solicitud no abierta.

#### POST `/solicitudes/:id/elegir-oferta`

- **Descripción:** selecciona una oferta y genera el pago inicial asociado.
- **Permisos:** JWT, `CLIENTE` propietario; no se permite seleccionar trabajador no verificado.
- **Cuerpo (`ElegirOfertaDto`):**

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| Identificador de oferta | UUID/string | Sí | Validación declarada por DTO; detalle adicional Pendiente de evidencia. |

- **Respuesta:** 201 `PagoPublico`.
- **Ejemplo:** `{"id":"00000000-0000-4000-8000-000000000020","estado":"PENDIENTE"}` (esquemático; campos exactos Pendiente de evidencia).
- **Errores:** 400 regla de selección/pago inicial; 401/403; 404 oferta; 409 solicitud ya seleccionada/estado concurrente.

#### POST `/solicitudes/:id/precio-final`

- **Descripción:** trabajador registra el precio final para aprobación del cliente.
- **Permisos:** JWT, `TRABAJADOR` asignado.
- **Cuerpo (`CrearPrecioFinalDto`):** importe y campos declarados en el DTO; contrato detallado Pendiente de evidencia.
- **Respuesta:** 201 `PrecioPublico`.
- **Errores:** 400 importe inválido/regla; 401/403; 404 solicitud; 409 precio final ya registrado o estado no válido.

#### POST `/solicitudes/:id/precio-final/responder`

- **Descripción:** cliente acepta o rechaza el precio final.
- **Permisos:** JWT, `CLIENTE` propietario.
- **Cuerpo (`ResponderPrecioDto`):** decisión y propiedades requeridas: Pendiente de evidencia.
- **Respuesta:** 201 `ResolucionPrecio`.
- **Errores:** 400 decisión inválida; 401/403; 404 precio/solicitud; 409 estado incompatible.

#### POST `/solicitudes/:id/incremento`

- **Descripción:** trabajador propone un incremento durante la ejecución.
- **Permisos:** JWT, `TRABAJADOR` asignado.
- **Cuerpo (`CrearIncrementoDto`):** importe/justificación según DTO; nombres y restricciones Pendiente de evidencia.
- **Respuesta:** 201 `PrecioPublico`.
- **Errores:** 400 validación/regla de incremento; 401/403; 404 solicitud; 409 estado incompatible.

#### POST `/solicitudes/:id/incrementos/:precioId/responder`

- **Descripción:** cliente acepta o rechaza un incremento específico.
- **Permisos:** JWT, `CLIENTE` propietario.
- **Ruta:** `id` y `precioId`, UUID.
- **Cuerpo (`ResponderPrecioDto`):** decisión conforme a DTO; detalle Pendiente de evidencia.
- **Respuesta:** 201 `ResolucionPrecio`.
- **Errores:** 400 validación; 401/403; 404 precio/solicitud; 409 estado incompatible.

### 5.9.11 Pagos y transferencia

Todos estos endpoints requieren JWT y `RolesGuard`; los permisos se especifican individualmente. El medio bancario externo está simulado según la evidencia del proyecto.

#### POST `/pagos/:id/webhook-confirmar`

- **Descripción:** confirma el pago inicial, simulando la notificación de pago.
- **Permisos:** `CLIENTE`; UUID del pago.
- **Cuerpo:** no aplica.
- **Respuesta:** 201 `PagoPublico`.
- **Errores:** 400 estado no confirmable; 401/403; 404 pago/usuario no accesible; 409 duplicidad o transición concurrente.

#### PATCH `/pagos/:id/ya-pague`

- **Descripción:** cliente comunica haber realizado el pago final.
- **Permisos:** `CLIENTE`.
- **Respuesta:** 200 `ResolucionPagoFinal`.
- **Errores:** 400 pago no apto; 401/403; 404 pago no accesible; 409 estado incompatible.

#### PATCH `/pagos/:id/confirmar-75`

- **Descripción:** trabajador confirma el pago del saldo final (75 % según regla económica documentada; el DTO gobierna datos adicionales).
- **Permisos:** `TRABAJADOR` asignado.
- **Cuerpo (`ConfirmarPago75Dto`):**

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| Evidencia/datos de confirmación | DTO | Según definición | **Pendiente de evidencia:** listar propiedades y restricciones del archivo DTO. |

- **Respuesta:** 200 `ResolucionPagoFinal`.
- **Errores:** 400 datos/estado inválidos; 401/403; 404 pago; 409 transición duplicada o concurrente.

#### GET `/pagos/:id/transferencia`

- **Descripción:** consulta transferencia asociada al pago. El servicio limita la visibilidad por recurso.
- **Permisos:** `CLIENTE`, `TRABAJADOR`, `SUPERVISOR` o `SUPERADMIN`.
- **Respuesta:** 200 `TransferenciaPublica` o `null` si no existe.
- **Errores:** 400 UUID inválido; 401/403; 404 para ocultar recurso inexistente/no autorizado.

#### POST `/pagos/:id/transferencia`

- **Descripción:** inicia el proceso de transferencia al trabajador.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Respuesta:** 201 `TransferenciaPublica`.
- **Errores:** 400 estado/monto no apto; 401/403; 404 pago no disponible; 409 transferencia ya iniciada o conflicto de estado.

#### PATCH `/pagos/:id/transferencia`

- **Descripción:** actualiza estado/datos de la transferencia supervisada.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Cuerpo (`ActualizarTransferenciaDto`):** campos exactos y validadores: Pendiente de evidencia; no se inventan datos bancarios.
- **Respuesta:** 200 `TransferenciaPublica`.
- **Errores:** 400 transición/datos inválidos; 401/403; 404 para no revelar el pago; 409 conflicto de máquina de estados.

### 5.9.12 Calificaciones y reputación

#### POST `/solicitudes/:id/calificar`

- **Descripción:** crea una calificación asociada a una solicitud terminada.
- **Permisos:** `CLIENTE` o `TRABAJADOR` participante.
- **Cuerpo (`CrearCalificacionDto`):**

| Campo | Tipo | Obligatorio | Validación |
|---|---|---:|---|
| Campos de puntuación/comentario | DTO | Sí | **Pendiente de evidencia:** inspeccionar el DTO para rangos, escala y propiedades. |

- **Respuesta:** 201 `CalificacionPublica`.
- **Errores:** 400 solicitud no calificable/datos inválidos; 401/403; 404 solicitud; 409 calificación ya emitida.

#### POST `/solicitudes/:id/comentarios`

- **Descripción:** registra comentario vinculado a la calificación/solicitud.
- **Permisos:** `CLIENTE` o `TRABAJADOR` participante.
- **Cuerpo (`ComentarSolicitudDto`):** texto y validación exacta Pendiente de evidencia.
- **Respuesta:** 201 `CalificacionPublica`.
- **Errores:** 400 contenido inválido; 401/403; 404 solicitud; 409 duplicado/estado no permitido.

#### PATCH `/calificaciones/:id/responder`

- **Descripción:** permite al trabajador responder a una calificación recibida.
- **Permisos:** `TRABAJADOR` propietario de la calificación.
- **Ruta:** `id`, UUID.
- **Cuerpo (`ResponderCalificacionDto`):** respuesta y límites exactos Pendiente de evidencia.
- **Respuesta:** 200 `CalificacionPublica`.
- **Errores:** 400 contenido inválido; 401/403; 404 calificación; 409 respuesta ya registrada si aplica.

#### GET `/calificaciones/mi-resumen`

- **Descripción:** resumen de reputación del trabajador autenticado. La interfaz documentada incluye `trabajador_id`, `promedio`, `total_trabajos`, `total_calificaciones`, `por_habilidad` y `calificaciones`.
- **Permisos:** `TRABAJADOR`.
- **Respuesta:** 200 `ResumenReputacion`.
- **Ejemplo:** `{"trabajador_id":"00000000-0000-4000-8000-000000000002","promedio":4.8,"total_trabajos":5,"total_calificaciones":5,"por_habilidad":{"calidad":4.8,"puntualidad":4.6,"trato":5,"precio_justo":4.7},"calificaciones":[]}`. Estructura resumida según antecedente documentado; validar propiedades completas contra interfaz.
- **Errores:** 401/403; 404 perfil de trabajador ausente.

#### GET `/calificaciones/trabajador/:trabajadorId`

- **Descripción:** consulta calificaciones y resumen público del trabajador indicado.
- **Permisos:** `CLIENTE`, `TRABAJADOR`, `SUPERVISOR` o `SUPERADMIN`.
- **Ruta:** `trabajadorId`, UUID.
- **Respuesta:** 200 `ResumenReputacion`.
- **Errores:** 400 UUID; 401/403; 404 trabajador inexistente.

#### GET `/calificaciones/mias`

- **Descripción:** lista calificaciones redactadas por la identidad autenticada.
- **Permisos:** `CLIENTE` o `TRABAJADOR`.
- **Respuesta:** 200 `CalificacionPublica[]`.
- **Errores:** 401/403; 500 persistencia.

#### GET `/calificaciones/recibidas`

- **Descripción:** lista calificaciones recibidas por la identidad autenticada.
- **Permisos:** `CLIENTE` o `TRABAJADOR`.
- **Respuesta:** 200 `CalificacionPublica[]`.
- **Errores:** 401/403; 500 persistencia.

### 5.9.13 Reclamos

#### POST `/solicitudes/:id/reclamos`

- **Descripción:** presenta un reclamo sobre una solicitud.
- **Permisos:** `CLIENTE` propietario.
- **Cuerpo (`CrearReclamoDto`):** motivo/evidencia y validadores exactos Pendiente de evidencia.
- **Respuesta:** 201 `ReclamoPublico`.
- **Errores:** 400 fuera de plazo o datos inválidos; 401/403; 404 solicitud; 409 reclamo duplicado/estado incompatible.

#### PATCH `/reclamos/:id/responder`

- **Descripción:** trabajador responde al reclamo asignado.
- **Permisos:** `TRABAJADOR` involucrado.
- **Ruta:** `id`, UUID.
- **Cuerpo (`ResponderReclamoDto`):** detalle exacto Pendiente de evidencia.
- **Respuesta:** 200 `ReclamoPublico`.
- **Errores:** 400 estado/DTO inválido; 401/403; 404 reclamo; 409 respuesta incompatible.

#### PATCH `/reclamos/:id/resolver`

- **Descripción:** supervisor resuelve un reclamo y registra decisión.
- **Permisos:** `SUPERVISOR`; el guard declara explícitamente ese rol.
- **Cuerpo (`ResolverReclamoDto`):** decisión/observación conforme a DTO; campos exactos Pendiente de evidencia.
- **Respuesta:** 200 `ResolucionReclamo`.
- **Errores:** 400 decisión inválida; 401/403; 404 reclamo; 409 ya resuelto/estado incompatible.

#### GET `/reclamos/bandeja`

- **Descripción:** lista reclamos para supervisión.
- **Permisos:** `SUPERVISOR`.
- **Respuesta:** 200 `ReclamoPublico[]`.
- **Errores:** 401/403; 500 persistencia.

#### GET `/reclamos/mios`

- **Descripción:** lista reclamos del cliente autenticado.
- **Permisos:** `CLIENTE`.
- **Respuesta:** 200 `ReclamoPublico[]`.
- **Errores:** 401/403; 500 persistencia.

#### GET `/reclamos/asignados`

- **Descripción:** lista reclamos asignados al trabajador autenticado.
- **Permisos:** `TRABAJADOR`.
- **Respuesta:** 200 `ReclamoPublico[]`.
- **Errores:** 401/403; 500 persistencia.

### 5.9.14 Suspensiones

#### GET `/suspensiones/mias`

- **Descripción:** consulta sanciones propias del trabajador.
- **Permisos:** JWT, `TRABAJADOR`.
- **Respuesta:** 200 `SuspensionRegistrada[]`.
- **Errores:** 401/403; 500 persistencia.

#### GET `/supervision/suspensiones`

- **Descripción:** lista suspensiones para supervisión con filtros opcionales.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Query (`ListarSuspensionesQueryDto`):** campos exactos Pendiente de evidencia.
- **Respuesta:** 200 `SuspensionRegistrada[]`.
- **Errores:** 400 filtros inválidos; 401/403.

#### POST `/supervision/suspensiones`

- **Descripción:** aplica suspensión a un trabajador.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Cuerpo (`AplicarSuspensionDto`):** campos, enums, obligatoriedad y límites Pendiente de evidencia.
- **Respuesta:** 201 `SuspensionRegistrada`.
- **Errores:** 400 datos o política inválidos; 401/403; 404 trabajador; 409 sanción/estado incompatible.

### 5.9.15 Devoluciones

#### GET `/supervision/devoluciones`

- **Descripción:** lista devoluciones registradas con saldo/importe acumulado.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Respuesta:** 200 `DevolucionConSaldoPublica[]`.
- **Errores:** 401/403; 500 persistencia.

#### GET `/supervision/devoluciones/pagos`

- **Descripción:** lista pagos confirmados junto con importe original, acumulado devuelto y saldo.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Respuesta:** 200 `PagoConSaldoPublica[]`.
- **Errores:** 401/403; 500 persistencia.

#### POST `/supervision/devoluciones`

- **Descripción:** registra devolución parcial validando el total acumulado contra el pago.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Cuerpo (`RegistrarDevolucionDto`):** pago, importe y causa declarados por DTO; propiedades exactas y límites Pendiente de evidencia.
- **Respuesta:** 201 `DevolucionConSaldoPublica`.
- **Errores:** 400 importe excede saldo/datos inválidos; 401/403; 404 pago; 409 concurrencia o estado incompatible.

### 5.9.16 Clientes conflictivos

#### GET `/supervision/clientes-conflictivos`

- **Descripción:** lista clientes señalados, con filtros del DTO.
- **Permisos:** JWT, `SUPERVISOR` o `SUPERADMIN`.
- **Query (`ListarConflictivosQueryDto`):** campos y valores permitidos Pendiente de evidencia.
- **Respuesta:** 200 `ClienteConflictivoPublico[]`.
- **Errores:** 400 filtros inválidos; 401/403.

#### POST `/supervision/clientes-conflictivos/detectar`

- **Descripción:** ejecuta detección de clientes conflictivos y retorna resumen.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Cuerpo:** no aplica.
- **Respuesta:** 201 `ResumenDeteccion`.
- **Errores:** 401/403; 500 fallo de proceso/persistencia.

#### GET `/supervision/clientes-conflictivos/:clienteId`

- **Descripción:** consulta registro público de conflictividad para un cliente.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Ruta:** `clienteId`, UUID.
- **Respuesta:** 200 `ClienteConflictivoPublico`.
- **Errores:** 400 UUID inválido; 401/403; 404 cliente no registrado.

#### GET `/supervision/clientes-conflictivos/:clienteId/detalle`

- **Descripción:** obtiene detalle de antecedentes de conflictividad.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Respuesta:** 200 `DetalleConflictoPublico`.
- **Errores:** 400 UUID; 401/403; 404 registro ausente.

#### GET `/supervision/clientes-conflictivos/:clienteId/resoluciones`

- **Descripción:** lista resoluciones previas asociadas al cliente.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Respuesta:** 200 `ResolucionConflictoPublica[]`.
- **Errores:** 400 UUID; 401/403; 404 cliente/registro ausente.

#### POST `/supervision/clientes-conflictivos/:clienteId/resolver`

- **Descripción:** registra resolución supervisora del caso.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Cuerpo (`ResolverConflictoDto`):** decisión y observación según DTO; detalle exacto Pendiente de evidencia.
- **Respuesta:** 201 `ResolucionConflictoPublica`.
- **Errores:** 400 decisión inválida; 401/403; 404 registro; 409 resolución incompatible.

#### POST `/supervision/clientes-conflictivos`

- **Descripción:** registra manualmente un cliente como conflictivo.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Cuerpo (`RegistrarConflictivoDto`):** identificador/causa según DTO; contrato de campos completo Pendiente de evidencia.
- **Respuesta:** 201 `ClienteConflictivoPublico`.
- **Errores:** 400 datos inválidos; 401/403; 404 cliente no encontrado; 409 registro ya existente.

### 5.9.17 Alertas sin ofertas

#### GET `/supervision/alertas-sin-ofertas`

- **Descripción:** lista solicitudes que no recibieron ofertas dentro del intervalo configurado.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Respuesta:** 200 `ListadoAlertasSinOfertas`.
- **Errores:** 401/403; 500 persistencia.

#### POST `/supervision/alertas-sin-ofertas/:solicitudId/ampliar-plazo`

- **Descripción:** amplía plazo de una solicitud alertada.
- **Permisos:** `SUPERVISOR` o `SUPERADMIN`.
- **Ruta:** `solicitudId`, UUID.
- **Cuerpo (`AmpliarPlazoDto`):** campos y límites exactos Pendiente de evidencia.
- **Respuesta:** 201 `ResultadoAmpliacionPlazo`.
- **Errores:** 400 plazo no válido; 401/403; 404 solicitud; 409 alerta/estado ya resuelto.

#### GET `/admin/alertas-sin-ofertas`

- **Descripción:** consulta parámetros de alertas administrados.
- **Permisos:** `SUPERADMIN`.
- **Respuesta:** 200 `ConfiguracionAlertaSinOfertas`.
- **Errores:** 401/403; 500 configuración no disponible.

#### PUT `/admin/alertas-sin-ofertas`

- **Descripción:** actualiza los parámetros de alertas.
- **Permisos:** `SUPERADMIN`.
- **Cuerpo (`ActualizarConfiguracionAlertaDto`):** campos y validaciones exactas Pendiente de evidencia.
- **Respuesta:** 200 `ConfiguracionAlertaSinOfertas`.
- **Errores:** 400 configuración inválida; 401/403; 500 persistencia.

### 5.9.18 Administración de zonas

Los endpoints administrativos usan prefijo `/admin/zonas` y rol exclusivo `SUPERADMIN`.

#### GET `/admin/zonas`
- **Descripción:** lista zonas con resumen administrativo.
- **Parámetros/cuerpo:** ninguno.
- **Respuesta:** 200 `ZonaAdminResumen[]`.
- **Errores:** 401/403; 500 persistencia.

#### POST `/admin/zonas`
- **Descripción:** crea una zona.
- **Cuerpo (`CrearZonaDto`):** nombre y propiedades definidas por DTO; nombres/restricciones completos Pendiente de evidencia.
- **Respuesta:** 201 `ZonaPublica`.
- **Errores:** 400 datos inválidos; 401/403; 409 nombre duplicado.

#### PATCH `/admin/zonas/:id`
- **Descripción:** modifica datos de zona.
- **Ruta:** `id`, entero.
- **Cuerpo (`ActualizarZonaDto`):** propiedades opcionales exactas Pendiente de evidencia.
- **Respuesta:** 200 `ZonaPublica`.
- **Errores:** 400 ID/cuerpo inválido; 401/403; 404 zona; 409 duplicado.

#### PATCH `/admin/zonas/:id/estado`
- **Descripción:** cambia la condición activa/inactiva.
- **Ruta:** `id`, entero.
- **Cuerpo (`CambiarEstadoZonaDto`):** `activa`, boolean según consumo del controlador; obligatorio y validación exacta Pendiente de evidencia.
- **Respuesta:** 200 `ZonaAdminResumen`.
- **Errores:** 400 ID/estado inválido; 401/403; 404 zona.

#### GET `/admin/zonas/:id/cobertura`
- **Descripción:** consulta cobertura laboral asociada a la zona.
- **Ruta:** `id`, entero.
- **Respuesta:** 200 `CoberturaZona`.
- **Errores:** 400 entero inválido; 401/403; 404 zona.

#### DELETE `/admin/zonas/:id`
- **Descripción:** elimina zona; el controlador fija respuesta sin contenido.
- **Ruta:** `id`, entero.
- **Respuesta:** 204, cuerpo vacío.
- **Errores:** 400 ID inválido; 401/403; 404 zona; 409 si hay dependencias que impiden borrar.

### 5.9.19 Administración de supervisores

Todos los endpoints de este apartado requieren `SUPERADMIN`.

#### GET `/admin/supervisores`
- **Descripción:** lista supervisores mediante representación pública de usuario.
- **Respuesta:** 200 `UsuarioPublico[]`.
- **Errores:** 401/403; 500 persistencia.

#### POST `/admin/supervisores`
- **Descripción:** crea una cuenta supervisora.
- **Cuerpo (`CrearSupervisorDto`):** datos de alta; campos/validaciones exactas Pendiente de evidencia. No se publican contraseñas.
- **Respuesta:** 201 `SupervisorCreado`.
- **Errores:** 400 DTO inválido; 401/403; 409 teléfono duplicado.

#### PATCH `/admin/supervisores/:id`
- **Descripción:** actualiza datos del supervisor.
- **Ruta:** `id`, UUID.
- **Cuerpo (`ActualizarSupervisorDto`):** campos opcionales según DTO; detalle Pendiente de evidencia.
- **Respuesta:** 200 `UsuarioPublico`.
- **Errores:** 400 UUID/DTO inválido; 401/403; 404 supervisor; 409 duplicidad.

#### PATCH `/admin/supervisores/:id/desactivar`
- **Descripción:** desactiva la cuenta sin borrar historial.
- **Ruta:** `id`, UUID.
- **Respuesta:** 200 `UsuarioPublico`.
- **Errores:** 400 UUID inválido; 401/403; 404 supervisor; 409 no se permite desactivar al actor u otro estado incompatible.

#### PATCH `/admin/supervisores/:id/reactivar`
- **Descripción:** reactiva cuenta supervisora.
- **Ruta:** `id`, UUID.
- **Respuesta:** 200 `UsuarioPublico`.
- **Errores:** 400 UUID inválido; 401/403; 404 supervisor.

#### DELETE `/admin/supervisores/:id`
- **Descripción:** alias REST de desactivación; no elimina físicamente la cuenta.
- **Ruta:** `id`, UUID.
- **Respuesta:** 200 `UsuarioPublico` (el controlador no establece 204).
- **Errores:** 400 UUID inválido; 401/403; 404 supervisor; 409 estado incompatible.

### 5.9.20 Reportes administrativos

Los cinco endpoints exigen `SUPERADMIN`. El query se valida mediante `ReporteQueryDto`; acepta `desde`/`hasta` o alias `fecha_desde`/`fecha_hasta` en el controlador. Formato, obligatoriedad y rango temporal exactos: Pendiente de evidencia.

| Método y ruta | Descripción | Respuesta exitosa |
|---|---|---|
| GET `/admin/reportes` | Reporte administrativo agregado | 200 `ReporteAdministrativo` |
| GET `/admin/reportes/solicitudes` | Métricas de solicitudes | 200 `ReporteSolicitudes` |
| GET `/admin/reportes/comisiones` | Métricas de comisiones | 200 `ReporteComisiones` |
| GET `/admin/reportes/devoluciones` | Métricas de devoluciones | 200 `ReporteDevoluciones` |
| GET `/admin/reportes/reclamos` | Métricas de reclamos | 200 `ReporteReclamos` |

- **Parámetros query para cada fila:** `desde`, `hasta`, `fecha_desde`, `fecha_hasta` (se usa el nombre corto si se aportan ambos valores equivalentes).
- **Cuerpo:** no aplica.
- **Ejemplo:** forma detallada de los reportes Pendiente de evidencia, porque es necesario leer cada interfaz y no deben inventarse métricas.
- **Errores:** 400 intervalo inválido; 401/403; 500 error al consultar agregados.

### 5.9.21 Uploads y almacenamiento

#### POST `/uploads/imagen`

- **Descripción:** carga una imagen y entrega su URL.
- **Permisos:** JWT; no hay `RolesGuard`, por lo que el controlador no restringe a un rol específico.
- **Cuerpo:** `multipart/form-data`, campo `archivo`, un archivo, máximo 5 MB; MIME y extensión comprobados.
- **Respuesta:** 201 `{"url":"https://..."}`; URL de ejemplo no real: `https://storage.example.invalid/imagen-ficticia`.
- **Errores:** 400 si falta (`Debe enviar una imagen`) o la validación de imagen falla; 401 sin JWT; 413 límite de carga excedido; 500 fallo de almacenamiento.

#### GET `/uploads/imagenes/:nombre`

- **Descripción:** entrega una imagen pública almacenada.
- **Permisos:** pública; no declara guard.
- **Ruta:** `nombre` de archivo; validación contra traversal se delega al almacenamiento.
- **Respuesta:** 200 binaria; encabezados MIME, inline y cache de un año.
- **Errores:** 400 nombre no válido; 404 archivo ausente; 500 almacenamiento.

### 5.9.22 Configuración

#### GET `/admin/configuracion`
- **Descripción:** consulta la configuración de plataforma.
- **Permisos:** `SUPERADMIN`.
- **Respuesta:** 200 `ConfiguracionPlataforma`.
- **Errores:** 401/403; 500 lectura fallida.

#### GET `/admin/configuracion/historial`
- **Descripción:** consulta cambios históricos de configuración.
- **Permisos:** `SUPERADMIN`.
- **Respuesta:** 200 `CambioConfiguracion[]`.
- **Errores:** 401/403; 500 lectura fallida.

#### PUT `/admin/configuracion`
- **Descripción:** modifica parámetros económicos/configurables de plataforma.
- **Permisos:** `SUPERADMIN`.
- **Cuerpo (`ActualizarConfiguracionDto`):** campos/validadores exactos Pendiente de evidencia.
- **Respuesta:** 200 `ConfiguracionPlataforma`.
- **Errores:** 400 valores inválidos; 401/403; 500 persistencia.

#### GET `/admin/configuracion/clientes-conflictivos`
- **Descripción:** obtiene los umbrales/criterios configurados para conflictividad.
- **Permisos:** `SUPERADMIN`.
- **Respuesta:** 200 `ConfiguracionConflictivos`.
- **Errores:** 401/403; 500 lectura fallida.

#### PUT `/admin/configuracion/clientes-conflictivos`
- **Descripción:** actualiza criterios de detección.
- **Permisos:** `SUPERADMIN`.
- **Cuerpo (`ActualizarConfiguracionConflictivosDto`):** propiedades y validaciones exactas Pendiente de evidencia.
- **Respuesta:** 200 `ConfiguracionConflictivos`.
- **Errores:** 400 umbral inválido; 401/403; 500 persistencia.

### 5.9.23 Salud y endpoint raíz

#### GET `/health`

- **Descripción:** comprueba disponibilidad de la API y ejecuta `SELECT 1` contra PostgreSQL.
- **Permisos:** pública.
- **Respuesta:** 200 con `status`, `service`, `timestamp`, `uptime_segundos` y `checks.database`.

```json
{
  "status":"ok",
  "service":"arreglalo-ya-api",
  "timestamp":"2026-12-12T12:00:00.000Z",
  "uptime_segundos":123,
  "checks":{"database":"up"}
}
```

- **Error:** 503 si la consulta de base de datos falla; cuerpo con `status: error`, `service`, `timestamp` y `checks.database: down`.

#### GET `/`

- **Descripción:** endpoint raíz de saludo para comprobar que el proceso responde.
- **Permisos:** pública.
- **Respuesta:** 200 string producido por `AppService.getHello()`; literal exacto pendiente de evidencia.
- **Parámetros/cuerpo:** ninguno.
- **Errores:** 500 únicamente ante error interno no controlado.

### 5.9.24 Códigos y errores de negocio: interpretación

| Estado | Uso comprobado o convencional |
|---:|---|
| 200 | Consultas y operaciones de actualización; también login y solicitud OTP por `@HttpCode(OK)`. |
| 201 | POST de creación/acción, salvo que el controlador fuerce otro código. |
| 204 | Eliminación administrativa de zona, con cuerpo vacío. |
| 400 | DTO inválido, UUID/entero mal formado, validación de archivo o regla de negocio expresada como Bad Request. |
| 401 | JWT ausente/inválido o autenticación fallida. |
| 403 | Rol no admitido; la autorización combina `@Roles` y `RolesGuard`. |
| 404 | Recurso inexistente o no accesible; ciertos servicios lo usan deliberadamente para no revelar existencia de recursos financieros. |
| 409 | Conflicto de estado, duplicidad o condición concurrente. |
| 429 | Bloqueo temporal de autenticación o límite de intentos. |
| 503 | Health cuando la base de datos no responde. |

**Pendiente de evidencia:** no se encontró un filtro global que normalice mensajes/códigos de todas las excepciones. Para entregar un catálogo exhaustivo de mensajes literales por endpoint se requiere recorrer cada servicio y asociar cada rama de excepción; este documento no presenta mensajes supuestos como si fueran literales. Los pocos mensajes citados entre comillas son los comprobados en el controlador de uploads o el cuerpo de health.

### 5.9.25 Cobertura API y cierre de brecha documental

La documentación histórica identificaba módulos y convenciones, pero mantenía contratos incompletos para parámetros, DTO, formas exactas de respuesta y errores; también había rutas incorporadas posteriormente (por ejemplo, reputación y transferencia). Para cerrar la brecha, este apartado consolida rutas declaradas por controladores, permisos explícitos, clases DTO e interfaces de retorno observables. La cobertura queda inventariada, y toda propiedad cuyo detalle no pudo verificarse se marca **Pendiente de evidencia** en vez de completarse por inferencia. La conclusión de cobertura estructural no equivale a afirmar que todos los campos de todos los DTO hayan sido transcritos: ese nivel requiere cotejar los archivos individuales indicados en cada endpoint.

| Módulo | Endpoints documentados | Estado |
|---|---:|---|
| Autenticación | 3 | Inventariados; DTO/respuestas con campos pendientes de cotejo |
| Usuarios | 3 | Inventariados; DTO y respuestas parciales pendientes |
| Zonas públicas | 1 | Inventariado; ejemplo de propiedades esquemático |
| Trabajadores | 5 | Inventariados; búsqueda y DTO pendientes |
| Verificación | 6 | Inventariados; metadatos y decisiones pendientes |
| Solicitudes/ofertas | 17 | Inventariados; varios DTO requieren transcripción exacta |
| Pagos/transferencia | 6 | Inventariados; DTO de transferencia pendiente |
| Calificaciones/reputación | 7 | Inventariados; DTO de puntuaciones pendiente |
| Reclamos | 6 | Inventariados; DTO de reclamo/resolución pendientes |
| Suspensiones | 3 | Inventariados; filtros y campos DTO pendientes |
| Devoluciones | 3 | Inventariados; detalle de DTO pendiente |
| Conflictivos | 6 | Inventariados; filtros y resoluciones pendientes |
| Alertas | 4 | Inventariados; DTO de plazo/configuración pendientes |
| Administración de zonas | 6 | Inventariados; DTO de administración pendientes |
| Supervisores | 6 | Inventariados; DTO de alta/edición pendientes |
| Reportes | 5 | Inventariados; campos de métricas pendientes |
| Uploads/storage | 2 | Inventariados; descarga y carga descritas |
| Configuración | 7 | Inventariados; DTO y campos detallados pendientes |
| Health/raíz | 2 | Contrato de health verificado; literal raíz pendiente |
| **Total** | **102** | **Inventario de rutas completo; contratos con pendientes señalados** |

**Advertencia de versión del contrato:** la URL desplegada y los resultados históricos de health constituyen evidencia de infraestructura en una fecha concreta, no una garantía de que la revisión de código de referencia esté actualmente desplegada. La ausencia de versionado hace especialmente importante validar los contratos contra el commit que se publique.

<div style="page-break-after: always;"></div>

## 5.10 Seguridad

### 5.10.1 Propósito y alcance del control

La seguridad de Arréglalo Ya se entiende como un conjunto de controles de aplicación, API, almacenamiento y operación orientados a proteger las cuentas, los documentos de verificación, la información de las solicitudes y la integridad de los pagos. El sistema aplica controles en el frontend y, de manera decisiva, en el backend NestJS: las restricciones de navegación de Angular mejoran la experiencia, pero no sustituyen la autenticación, autorización ni validación de la API.

La descripción de esta sección corresponde al código y documentación verificados para el snapshot `main` en el commit `73dc3e5aafb7f227a15db7f95d0bfceb450591e6`, consolidado el 12 de diciembre de 2026. Los resultados históricos de pruebas o despliegue se identifican por separado; no se deduce que ese commit esté desplegado actualmente.

### 5.10.2 Modelo de amenazas resumido

| Amenaza | Activo y escenario | Controles verificados | Riesgo residual |
|---|---|---|---|
| Suplantación de identidad | Uso de credenciales ajenas para ingresar como cliente, trabajador o administrador. | Autenticación por teléfono y contraseña; bcrypt; JWT firmado; revalidación de usuario, estado y rol en cada petición. | No hay segundo factor de autenticación general; OTP de alta no equivale a MFA de acceso y el SMS es simulado. |
| Escalamiento de privilegios | Usuario que manipula la interfaz, cambia el rol activo o invoca directamente una ruta restringida. | Guards de frontend por rol y `JwtAuthGuard` + `RolesGuard` en backend; política explícita de herencia limitada. | Un error de autorización en un endpoint concreto sigue siendo posible; requiere pruebas y revisión continuas. |
| Fuerza bruta | Intentos repetidos de adivinar contraseña o código de registro. | Bloqueo de la cuenta tras cinco intentos fallidos durante quince minutos; OTP limitado a tres intentos y cinco minutos. | No se verifica un limitador global de solicitudes ni controles de abuso distribuidos por IP. |
| Inyección y asignación indebida | Envío de campos inesperados, tipos incorrectos o identificadores manipulados. | `ValidationPipe` global con transformación, lista permitida y rechazo de propiedades no declaradas; DTO con `class-validator`; `ParseUUIDPipe`. | Debe mantenerse la validación en cada endpoint y evitar consultas construidas mediante concatenación no segura. |
| Exposición de datos | Acceso a teléfonos, hashes, cuentas bancarias, documentos privados o datos de otro usuario. | No se devuelve `password_hash`; perfil público omite teléfono, cuenta y documentos; comprobación de propietario/rol; documentos con descarga autorizada y URL temporal. | La sesión se almacena en `localStorage`; una vulnerabilidad XSS podría facilitar el robo del token. Los datos mostrados deben minimizarse. |
| Archivos maliciosos | Carga de contenido ejecutable, archivo sobredimensionado o nombre diseñado para salir del directorio. | Límite de tamaño, validación MIME/extensión, UUID y extensiones admitidas, almacenamiento privado de documentos, prevención de path traversal. | La validación de MIME y extensión no demuestra por sí sola inspección antivirus o análisis de contenido. |
| Repudio en pagos | Negación de una confirmación, transferencia o devolución; duplicación de una operación. | Máquina de estados, transacciones/bloqueo pesimista, idempotencia y auditoría de transferencias; controles de acceso a recursos. | El banco y la pasarela son simulados; la evidencia de una operación real externa no existe. |
| Abuso de disponibilidad | Saturación de API o envío automatizado de operaciones costosas. | Controles puntuales de autenticación y tarea programada; health check. | Sin rate limiting global verificado, WAF ni evidencia de pruebas de carga en este documento. |

Este modelo es resumido y no constituye una certificación de seguridad, una prueba de penetración ni una garantía de ausencia de vulnerabilidades. Sus controles describen el comportamiento implementado y las limitaciones conocidas.

### 5.10.3 Autenticación y ciclo de sesión

La autenticación usa Passport y tokens JWT enviados en la cabecera `Authorization: Bearer`. La configuración exige `JWT_SECRET` mediante lectura obligatoria de configuración (`getOrThrow`), de modo que la aplicación no debe iniciar si falta el secreto. La expiración predeterminada documentada es de siete días; el valor se configura mediante `JWT_EXPIRES_IN`.

En la validación de cada petición autenticada, `JwtStrategy` vuelve a consultar que el usuario exista, permanezca activo y conserve el rol aplicable. Por ello, el contenido del token no se considera suficiente para mantener acceso a una cuenta desactivada o a un rol ya retirado. El usuario inicia sesión con teléfono y contraseña; si la verificación es correcta, la API devuelve `access_token`, usuario y rol activo.

En el frontend, el token se guarda en `localStorage`. Un interceptor lo incorpora a las peticiones API como `Authorization: Bearer <token>`. La documentación de interfaz indica que una respuesta 401 cierra la sesión y redirige a `/login`. El cambio de rol activo solicita un token nuevo mediante `PATCH /usuarios/cambiar-rol`. La eliminación o anonimización de cuenta también termina la sesión según el flujo documentado.

`localStorage` facilita persistencia entre recargas, pero es accesible desde JavaScript del mismo origen. En consecuencia, la protección frente a XSS es relevante: mantener dependencias actualizadas, escapar contenido, no insertar HTML no confiable y reducir la exposición del token. No se debe confundir el cierre de sesión de interfaz con la revocación criptográfica inmediata de un JWT ya emitido; la revalidación de usuario/estado/rol mitiga parte del riesgo, pero no se documenta una lista de revocación general.

### 5.10.4 Autorización, roles y propiedad de recursos

La autorización de backend combina el guard de autenticación con el decorador `@Roles` y `RolesGuard`. Una petición sin credencial válida corresponde a 401; una sesión válida sin el rol requerido corresponde a 403. Para recursos cuya existencia no debe revelarse, la API usa 404 cuando el solicitante no puede acceder al recurso, de acuerdo con el comportamiento descrito para documentos y transferencias.

Los roles de negocio son `CLIENTE`, `TRABAJADOR`, `SUPERVISOR` y `SUPERADMIN`. `SUPERADMIN` puede acceder a funciones autorizadas para `SUPERVISOR`; no hereda los permisos de `CLIENTE` ni de `TRABAJADOR`. La interfaz enruta cada rol a su panel, pero la política efectiva se impone en la API.

En la consulta de transferencias existe control adicional por recurso: `GET /pagos/:id/transferencia` está disponible para cliente, trabajador, supervisor y superadministrador con comprobación de acceso a ese pago. La creación y modificación de transferencia (`POST` y `PATCH /pagos/:id/transferencia`) queda restringida a supervisor/superadministrador. Esta distinción evita que la pertenencia a un rol general baste para consultar información financiera ajena.

Las respuestas 403 comunican falta de permiso; 404 puede ocultar existencia o acceso a un recurso. Los identificadores UUID no sustituyen la autorización: toda lectura o cambio debe comprobar además la relación entre el usuario y la solicitud, pago, trabajador o documento solicitado.

### 5.10.5 Contraseñas, intentos y OTP

Las contraseñas se almacenan como hash bcrypt con doce rondas. El campo `password_hash` no se devuelve en respuestas. En los formularios de autenticación la contraseña admite de 1 a 72 caracteres, límite relacionado con el máximo procesado por bcrypt; al crear supervisores se valida longitud de 8 a 72 caracteres. No se documenta una regla universal de complejidad adicional (por ejemplo, composición obligatoria de símbolos), por lo que no se afirma que exista.

Tras cinco intentos fallidos se bloquea la cuenta durante quince minutos. La respuesta de bloqueo está documentada como 429 en la convención general de API, mientras el flujo de interfaz describe el error de autenticación y el tiempo de espera. El bloqueo dificulta ataques repetidos contra una cuenta, aunque no sustituye la limitación global de tráfico ni las medidas contra enumeración de usuarios.

El registro emplea OTP de seis dígitos. Cada código tiene vigencia de cinco minutos, permite hasta tres intentos y se mantiene un único código vigente por teléfono. El código no se expone en respuestas de producción, incluso si la variable `OTP_MOSTRAR_CODIGO` estuviera habilitada; la visualización se reserva al desarrollo. La entrega real de SMS está fuera del alcance y se encuentra simulada. El almacenamiento OTP en memoria es una limitación operativa: reinicios y múltiples instancias pueden afectar la continuidad o coordinación de los códigos.

### 5.10.6 Validación de entrada y errores

La aplicación configura un `ValidationPipe` global con `transform`, `whitelist` y `forbidNonWhitelisted`. La transformación convierte los valores al tipo esperado cuando corresponde; la lista permitida elimina campos no declarados, y `forbidNonWhitelisted` rechaza propiedades adicionales en lugar de aceptarlas silenciosamente. Los DTO utilizan validadores de `class-validator` para establecer tipos, longitudes y formatos.

Los identificadores que deben ser UUID se analizan con `ParseUUIDPipe`. La validación de DTO no reemplaza las reglas de negocio: una fecha formalmente válida puede ser inválida si no es futura; un monto numérico puede exceder el saldo; un usuario autenticado puede carecer de relación con el recurso. Por ello, la API combina validación sintáctica, autorización y comprobaciones del estado persistido.

Los errores documentados incluyen 400 para formato o regla de negocio, 401 para ausencia o invalidez de autenticación, 403 para rol insuficiente, 404 para recurso no disponible/no revelable, 409 para conflicto y 429 para bloqueo. Los mensajes de error no deben incluir secretos, hashes, tokens ni datos privados innecesarios.

### 5.10.7 Seguridad de archivos y almacenamiento

Las cargas aplican límite de 5 MB a documentos de verificación y controles de MIME y extensión. Los formatos de documento admitidos son JPG, JPEG, PNG y PDF según el flujo de verificación; imágenes de solicitud admiten JPG, PNG o WebP con el límite configurado por el validador de imágenes. El nombre local se valida como UUID más extensión permitida, lo que evita que una ruta suministrada por el usuario contenga segmentos de path traversal.

El backend abstrae almacenamiento a través de `StorageService`, con drivers `local` y `cloudinary`. Las imágenes de solicitud son públicas para su visualización; los documentos de identidad y verificación son privados. En almacenamiento local se guardan bajo directorios diferenciados `storage/public/imagenes` y `storage/private/documentos`. En Cloudinary los documentos se cargan como privados y se resuelven mediante una URL firmada de duración limitada de 300 segundos. La descarga pasa por el backend, que comprueba JWT, rol y relación del trabajador con el documento.

La validación de extensión y MIME reduce cargas accidentales o claramente incompatibles, pero no equivale a análisis antivirus, desarme de documentos ni detección de contenido polimórfico. No se debe presentar una URL firmada temporal como control de autorización permanente: su alcance y vigencia limitados reducen la ventana de exposición.

### 5.10.8 Secretos, transporte y configuración

Los secretos y parámetros sensibles se configuran mediante variables de entorno. El archivo `.env` está excluido del control de versiones; el repositorio documenta variables de ejemplo sin valores secretos. `JWT_SECRET` es obligatorio. Las credenciales de Cloudinary, la clave de cifrado bancaria, las credenciales de base de datos y la configuración de almacenamiento deben residir en el entorno del servicio, no en el código ni en capturas.

CORS se restringe mediante `CORS_ORIGIN`. La base PostgreSQL de Neon se configura con SSL en el entorno de despliegue. El frontend se sirve desde Vercel y la API desde Render según la arquitectura documentada; la infraestructura respondió en la verificación registrada, pero el despliegue del commit de referencia actual debe confirmarse antes de afirmar que está en producción.

La cuenta bancaria se guarda cifrada con AES-256-GCM según la documentación funcional de pagos. La rotación de secretos, la política de copias de seguridad, la gestión de certificados y el monitoreo continuo deben tratarse como tareas operativas; no se presume evidencia de esos procesos más allá de lo expresamente documentado.

### 5.10.9 Integridad financiera, transferencias y trazabilidad

Las solicitudes y pagos avanzan por una máquina de estados; las transiciones se permiten únicamente cuando se satisfacen las condiciones del proceso. El esquema de negocio contempla anticipo del 25 %, saldo del 75 % y comisión configurable, con redondeo a múltiplos de 0,5 Bs. Los valores efectivos se calculan y persisten conforme a la configuración aplicable; modificar la configuración no altera pagos previamente generados.

Las operaciones financieras que compiten por un mismo pago emplean bloqueo pesimista. Para transferencias se documentan idempotencia y auditoría, de modo que una repetición no genere una segunda aplicación indebida y queden datos de seguimiento. Las devoluciones parciales también verifican, bajo bloqueo, que la suma devuelta no supere el importe disponible del pago original. La regla y el resultado de cada operación se evalúan en backend, no solo en el formulario.

La trazabilidad se apoya en el historial de estados y registros asociados a pagos, devoluciones, comprobantes y transferencias. La transferencia requiere control por recurso y rol. La operación bancaria es simulada: los registros internos permiten probar el flujo de negocio, pero no constituyen comprobante emitido por una entidad financiera real ni liquidación interbancaria.

### 5.10.10 Registro, auditoría y límites de evidencia

La trazabilidad funcional conserva cambios de estado, decisiones administrativas, resoluciones de casos conflictivos con responsable, fecha y motivo, y el historial relacionado con pagos y transferencias. Las entradas de configuración también generan historial con límite documentado de 200 registros. La conservación de estos datos permite reconstruir decisiones del negocio dentro de la aplicación.

No se afirma que exista un SIEM, retención inmutable externa, auditoría centralizada de infraestructura ni alertas de seguridad en tiempo real. Tampoco se afirma que todos los eventos de lectura estén auditados. Esos aspectos quedan fuera de la evidencia revisada y deberían definirse como controles operativos si el sistema se lleva a producción con datos reales.

### 5.10.11 Matriz de control, implementación, evidencia y estado

| Control | Implementación observada | Evidencia documental/técnica | Estado |
|---|---|---|---|
| Autenticación | Passport JWT, Bearer y revalidación de cuenta/rol | `backend/src` y documentación de seguridad consolidada | Implementado; expiración predeterminada documentada en 7 días |
| Secreto JWT | `JWT_SECRET` obligatorio con `getOrThrow` | Configuración del backend y README | Implementado; despliegue del commit actual pendiente de confirmar |
| Sesión frontend | Token en `localStorage`, interceptor y cierre ante 401 | `docs/5.11-interfaces-funcionalidades.md`, flujo auth | Implementado; riesgo XSS residual |
| Roles y permisos | `@Roles`, `RolesGuard`, guards Angular y control por recurso | Controladores/guards y rutas documentadas | Implementado; requiere pruebas continuas de cada endpoint |
| Hash de contraseña | bcrypt con 12 rondas y exclusión del hash en respuestas | Servicio auth/serialización descritos | Implementado |
| Bloqueo de credenciales | 5 fallos, 15 minutos | Auth y matriz de seguridad | Implementado; sin rate limiting global verificado |
| OTP | 6 dígitos, 5 min, 3 intentos, único vigente por teléfono | Documentación OTP y flujo de registro | Implementado; SMS simulado y estado en memoria |
| DTO/validación | `ValidationPipe`, whitelist, rechazo de campos extra y UUID | `main`/DTOs/pipe del backend | Implementado |
| Archivos | 5 MB para documentos, MIME/extensión, UUID y almacenamiento privado | Módulo uploads/verificación y StorageService | Implementado; antivirus no evidenciado |
| Documentos privados | Descarga autenticada y URL firmada 300 s | Verificación y storage | Implementado |
| CORS/base de datos | `CORS_ORIGIN`, Neon con SSL | README y despliegue | Configurado; despliegue vigente por confirmar |
| Integridad financiera | Máquina de estados y bloqueo pesimista | Módulos pagos/transferencia/devolución | Implementado para flujos simulados |
| Idempotencia y auditoría | Transferencias con idempotencia y trazabilidad | `docs/transferencia-trabajador/DOCUMENTACION.md` | Implementado según documentación; banco simulado |
| Registro de decisiones | Historiales de estado, resolución y configuración | Módulos de solicitudes, conflictivos y admin | Implementado en los flujos descritos |
| Rate limiting general | No se verificó control global | Revisión documental disponible | No evidenciado; riesgo residual |
| Contratación bancaria/SMS real | Integraciones reales fuera del alcance | Requerimientos y documentación OTP/pagos | No implementado; simulación explícita |
| Despliegue del commit de referencia | Vercel/Render/Neon disponibles históricamente | Evidencia de health y despliegue | Pendiente de confirmar para `73dc3e5` |

### 5.10.12 Limitaciones y riesgos residuales

La entrega de SMS y la operación bancaria son simuladas; no se debe interpretar el OTP como prueba de entrega por operador ni la transferencia como movimiento de fondos real. El almacenamiento OTP en memoria dificulta la coordinación entre varias instancias y no proporciona persistencia ante reinicios. No se verificó rate limiting global, documentación Swagger/OpenAPI publicada ni análisis antivirus de archivos.

La seguridad del token en `localStorage` depende de reducir el riesgo de ejecución de código no confiable en el origen. El bloqueo por cuenta puede ser objeto de abuso para impedir el acceso legítimo si se automatizan intentos. La ausencia de pruebas de penetración y de una certificación impide calificar el sistema como auditado externamente.

La infraestructura documentada comprende Vercel, Render, Neon con SSL y Cloudinary, y se registró respuesta satisfactoria de health en una verificación. Sin embargo, el commit `73dc3e5` no está confirmado como el desplegado al 12 de diciembre de 2026. Antes de operar con usuarios reales se debe confirmar el artefacto en producción, definir monitoreo, rotación de secretos, recuperación y respuesta a incidentes, y reemplazar las integraciones simuladas según el alcance aprobado.

## 5.11 Interfaces y funcionalidades

### 5.11.1 Arquitectura de la SPA y navegación

Arréglalo Ya presenta una SPA construida con Angular 22, componentes standalone y rutas lazy. El frontend organiza pantallas por rol, formularios y consumo de la API REST. NestJS 12 concentra reglas de negocio, autenticación JWT, validación de DTO y permisos; PostgreSQL persiste la información. `StorageService` abstrae los controladores de almacenamiento local y Cloudinary. El despliegue descrito separa frontend (Vercel), API (Render), base de datos (Neon) y archivos (Cloudinary).

Las rutas iniciales verificadas son `/` para visitante, `/cliente` para cliente, `/trabajador` para trabajador, `/supervisor` para supervisor y `/admin` para superadministrador. `/mi-cuenta` requiere una sesión válida. Las rutas de autenticación usan `publicOnlyGuard`; los paneles usan `roleGuard` para el rol correspondiente y las rutas de cuenta usan `authGuard`. Si una sesión accede a una ruta incompatible, la interfaz redirige a `/sin-acceso` o al panel correspondiente. En paralelo, la API vuelve a comprobar JWT, rol y propiedad del recurso.

El interceptor agrega el token Bearer almacenado en `localStorage`. Una respuesta 401 cierra sesión y devuelve al login. El selector de rol se muestra cuando la cuenta tiene más de un rol, y el cambio obtiene un token nuevo. Los guards mejoran la navegación, pero no constituyen controles de seguridad suficientes sin las verificaciones equivalentes en backend.

| Perfil | Entrada del panel | Control de interfaz | Alcance general |
|---|---|---|---|
| Visitante | `/` | `publicOnlyGuard` para login/registro | Crear cuenta e iniciar sesión |
| Cliente | `/cliente` | `roleGuard('CLIENTE')` | Solicitudes, ofertas, pagos, seguimiento y valoración |
| Trabajador | `/trabajador` | `roleGuard('TRABAJADOR')` | Perfil, verificación, ofertas y ejecución |
| Supervisor | `/supervisor` | `roleGuard('SUPERVISOR')` | Verificaciones, reclamos, sanciones, alertas y devoluciones |
| Superadministrador | `/admin` | `roleGuard('SUPERADMIN')` | Supervisores, zonas, configuración y reportes |
| Cualquier sesión | `/mi-cuenta` | `authGuard` | Datos de cuenta, activación y baja |

En las tablas siguientes, una ruta de pantalla identifica una vista del frontend y una ruta de endpoint identifica una operación REST. El guion indica que la documentación fuente no asocia un endpoint a esa entrada, no que exista una ruta adicional.

### 5.11.2 Módulo de autenticación (`auth`)

El módulo permite registrar una cuenta con OTP simulado, autenticar con teléfono y contraseña y cambiar el rol activo cuando la cuenta dispone de más de uno. Sus actores son visitante, cliente, trabajador, supervisor y superadministrador. La interfaz no muestra ni almacena la contraseña en forma recuperable; tras autenticar, conserva el token para las llamadas protegidas.

| Pantalla / ruta | Endpoint | Actor |
|---|---|---|
| `/login` | `POST /auth/login` | Visitante |
| `/registro` | `POST /auth/solicitar-codigo`, `POST /auth/registro` | Visitante |
| Navbar / selector de rol | `PATCH /usuarios/cambiar-rol` | Usuario autenticado con más de un rol |

En el inicio de sesión se ingresan teléfono y contraseña. El servidor normaliza el teléfono, compara el hash bcrypt y devuelve token, usuario y rol activo. El frontend guarda la sesión en `localStorage`, agrega el Bearer a cada solicitud y dirige al panel correspondiente. Un error 401 cierra la sesión.

El registro solicita nombre, teléfono, contraseña, aceptación de términos y código de seis dígitos. El teléfono debe ajustarse a `^\+?[0-9]{7,15}$`; el nombre debe tener de 3 a 150 caracteres y la contraseña de 1 a 72 caracteres en el acceso. El código debe contener exactamente seis dígitos, caduca a los cinco minutos y admite tres intentos. Un código vigente por teléfono evita la coexistencia de códigos válidos. Cinco intentos fallidos de autenticación bloquean la cuenta quince minutos.

El resultado esperado es un token válido y la navegación al panel propio. Credenciales inválidas producen 401; los intentos bloqueados generan el error de espera documentado; una ruta de otro rol conduce a `/sin-acceso`, además de quedar protegida por el backend.

### 5.11.3 Módulo de usuarios (`usuarios`)

Este módulo administra el rol activo, la activación de la capacidad de trabajador y la eliminación o anonimización de cuenta. Puede actuar cualquier usuario autenticado; la conversión a trabajador la solicita la propia persona. La interfaz `/mi-cuenta` presenta datos públicos y la acción de eliminar cuenta. `/activar-trabajador` ofrece el formulario de activación, y el Navbar muestra el selector cuando `roles.length > 1`.

| Pantalla / ruta | Endpoint | Actor |
|---|---|---|
| `/mi-cuenta` | `DELETE /usuarios/mi-cuenta` | Usuario autenticado |
| `/activar-trabajador` | `POST /usuarios/activar-trabajador` | Cliente autenticado |
| Navbar / selector | `PATCH /usuarios/cambiar-rol` | Usuario con varios roles |

El rol `CLIENTE` se prioriza cuando coexiste con el de trabajador, salvo selección explícita distinta. La eliminación no destruye indiscriminadamente la trazabilidad: una cuenta sin historial se anonimiza; si mantiene solicitudes, pagos o reclamos activos, se bloquea y conserva la información necesaria para el seguimiento. El documento privado del trabajador se elimina al anonimizar.

El cambio de rol devuelve un token nuevo. La baja informa si la cuenta fue anonimizada o bloqueada y cierra la sesión. El resultado esperado es preservar los registros históricos y no exponer información privada luego de la baja.

### 5.11.4 Módulo de zonas (`zonas` / `admin/zonas`)

El catálogo representa zonas de Cochabamba y su cobertura geográfica. Visitantes y usuarios autenticados consultan zonas; el superadministrador las administra; clientes y trabajadores las utilizan en publicaciones, perfiles y ofertas. La pantalla administrativa permite alta, edición, baja y consulta de cobertura. Los selectores usan `GET /zonas`; las ofertas fuera de cobertura se justifican desde el detalle de solicitud.

| Pantalla / ruta | Endpoint | Actor |
|---|---|---|
| `/admin/zonas` | `GET/POST/PATCH/DELETE /admin/zonas`, `PATCH /admin/zonas/:id/estado`, `GET /admin/zonas/:id/cobertura` | Superadministrador |
| Selectores de publicación/perfil | `GET /zonas` | Cliente/trabajador |
| `/cliente/mis-solicitudes/:id` | `POST /solicitudes/:id/ofertas` | Cliente consulta; trabajador oferta |

El nombre admite 1–50 caracteres; OTB y municipio, 1–100; las zonas vecinas son textos de hasta 100 caracteres. Una zona inactiva conserva historial y trabajadores pero deja de ofrecerse para nuevas publicaciones. Una zona con trabajadores asignados no puede desactivarse desde la interfaz.

La distancia se determina como 0 para zona exacta o misma OTB, 1 para mismo nombre, 2 para zona vecina y fuera de cobertura para el resto. El trabajador puede ofertar fuera de zona solo con justificación de 15–500 caracteres; la oferta conserva la marca de fuera de zona, distancia y motivo. Los trabajos disponibles admiten `incluir_fuera_de_zona=true`.

Una zona creada debe aparecer en selectores; no se elimina si tiene solicitudes asociadas. Una oferta fuera de zona sin justificación devuelve 400. La cobertura refleja trabajadores reales del área consultada.

### 5.11.5 Módulo de trabajadores (`trabajadores`)

El módulo cubre perfil profesional, especialidades, zonas, descripción, tarifas, pausa temporal y búsqueda pública. El trabajador edita su perfil y disponibilidad; el cliente busca y consulta perfiles. El perfil público muestra datos profesionales, nivel y reputación, pero omite teléfono, cuenta bancaria y documentos privados.

| Pantalla / ruta | Endpoint | Actor |
|---|---|---|
| `/trabajador/perfil` | `GET/PATCH /trabajadores/perfil` | Trabajador |
| `/trabajador/pausa` | `PATCH /trabajadores/pausa` | Trabajador |
| `/cliente/buscar` | `GET /trabajadores/buscar` | Cliente |
| `/cliente/trabajadores/:id` | `GET /trabajadores/:id` | Cliente/público según acceso implementado |

Los filtros de búsqueda consideran zona y especialidad y devuelven resultados existentes. Solo un trabajador activo y sin trabajos en curso puede pausar. La pausa tiene un máximo de treinta días, detiene la recepción de nuevas oportunidades y no borra historial. El resultado esperado es que los cambios de perfil persistan al recargar y que la pausa se refleje tanto en el panel como en los resultados de búsqueda.

### 5.11.6 Módulo de verificación (`verificacion`)

La verificación permite al trabajador presentar documentos y datos bancarios, y al supervisor revisar el expediente y asignar nivel. El estado y nivel son visibles para el titular; la bandeja y decisiones corresponden a supervisor/superadministrador. La documentación contempla cinco tipos obligatorios: anverso y reverso de carnet, selfie, REJAP y certificado.

| Pantalla / ruta | Endpoint | Actor |
|---|---|---|
| `/trabajador/verificacion` | `GET /verificacion/estado`, `POST /verificacion/documentos` | Trabajador |
| `/supervisor/verificaciones` | `GET /verificacion/bandeja` | Supervisor/superadministrador |
| `/supervisor/verificaciones/:id` | `PATCH /verificacion/:trabajadorId/revisar` | Supervisor/superadministrador |
| Visor autenticado | `GET /verificacion/:trabajadorId/documentos/:documentoId/archivo` | Titular o supervisor autorizado |

El trabajador adjunta como máximo cinco archivos, uno por tipo. Se aceptan JPG, JPEG, PNG y PDF con máximo 5 MB por archivo. El backend valida MIME y extensión y persiste los documentos en almacenamiento privado. En modo local usa una clave interna `private://documentos/<uuid>`; Cloudinary usa recursos privados y entrega URL firmada de corta duración.

El supervisor decide `APROBAR`, `RECHAZAR` o `REQUIERE_DATOS`; rechazo o solicitud de datos exige motivo. Al aprobar se actualizan nivel, vencimiento de antecedentes y estado del trabajador. Solo el titular consulta sus propios documentos; supervisor y superadministrador pueden acceder al expediente. Los documentos no se sirven mediante URL pública. El vencimiento de antecedentes puede impedir nuevas ofertas.

La carga exitosa deja documentos `PENDIENTE`; la aprobación eleva el nivel a 2 o más y activa al trabajador según la regla descrita. Un documento ajeno produce 403 y uno inexistente 404.

### 5.11.7 Módulo de solicitudes (`solicitudes`)

El módulo integra publicación, fotografías, ofertas, selección, precio final, incrementos, seguimiento y cierre. El cliente crea y administra sus solicitudes; el trabajador consulta trabajos y oferta; el sistema anula solicitudes vencidas sin trabajador. Los estados principales son `PUBLICADA`, `CON_OFERTAS`, `PENDIENTE_PAGO`, `CONFIRMADA`, `EN_PROGRESO`, `TERMINADA_TRABAJADOR` y `FINALIZADA`, con salidas alternas `ANULADA` y `CANCELADA`.

| Pantalla / ruta | Endpoint | Actor |
|---|---|---|
| `/cliente/publicar` | `POST /solicitudes` | Cliente |
| `/cliente/mis-solicitudes` | `GET /solicitudes/mias` | Cliente |
| `/cliente/mis-solicitudes/:id` | `GET /solicitudes/:id`, `POST /solicitudes/:id/ofertas`, `POST /solicitudes/:id/elegir-oferta` | Cliente/trabajador según acción |
| `/trabajador/trabajos` | `GET /solicitudes/disponibles` | Trabajador |
| `/trabajador/mis-ofertas` | `GET /solicitudes/mis-ofertas` | Trabajador |
| Rutas de seguimiento del cliente y trabajador | `GET /solicitudes/:id`, `PATCH /solicitudes/:id/terminar` | Cliente/trabajador |
| Detalle de solicitud | `POST /solicitudes/:id/precio-final`, `POST /solicitudes/:id/incremento` | Actores autorizados |

La publicación exige zona entera desde 1, especialidad válida, tipo de problema de 3–100 caracteres, descripción de 30–2000, de una a tres fotos, dirección de 5–300 caracteres y fecha ISO válida. La solicitud queda `PUBLICADA` y aparece en el listado propio y en trabajos disponibles. Al recibir propuestas pasa a `CON_OFERTAS`.

El trabajador debe estar activo y verificado. No puede ofertar en su propia solicitud y solo presenta una oferta por trabajador y solicitud. El cliente no elige oferta de trabajador no verificado y solo elige una oferta. La selección deja la solicitud `PENDIENTE_PAGO`; la confirmación del anticipo habilita `CONFIRMADA` y luego `EN_PROGRESO`. El trabajador marca el trabajo terminado y el cliente confirma saldo para llegar a `FINALIZADA`. Una tarea programada anula las solicitudes vencidas sin trabajador.

Una operación no autorizada produce 401/403 y datos inválidos 400. El resultado visible debe mantener estado, ofertas y acciones coherentes entre los paneles de cliente y trabajador.

### 5.11.8 Módulo de pagos (`pagos`)

El flujo de pagos cubre anticipo del 25 %, saldo del 75 %, comprobante/QR, transferencia y devoluciones. El cliente inicia y confirma pagos; el trabajador recibe la transferencia registrada; supervisor o superadministrador administra transferencias y devoluciones conforme al permiso; el sistema simula la confirmación externa.

| Pantalla / ruta | Endpoint | Actor |
|---|---|---|
| Detalle de solicitud | `PATCH /pagos/:id/ya-pague`, `POST /pagos/:id/webhook-confirmar` | Cliente/sistema simulado |
| Seguimiento | `PATCH /pagos/:id/confirmar-75` | Cliente autorizado |
| Datos de transferencia | `GET/POST/PATCH /pagos/:id/transferencia` | Titulares para consulta; supervisor/superadmin para registrar/modificar |
| `/supervisor/devoluciones` | `GET /supervision/devoluciones`, `GET /supervision/devoluciones/pagos`, `POST /supervision/devoluciones` | Supervisor/superadministrador |

Los porcentajes y comisiones derivan de configuración de plataforma. El saldo solo se confirma cuando corresponde y el anticipo está aprobado. La cuenta bancaria se cifra con AES-256-GCM. Un pago admite varias devoluciones parciales: el backend bloquea el pago y verifica que el total devuelto no exceda el saldo disponible. La pantalla presenta el disponible y rechaza montos excesivos.

El anticipo aprobado permite avanzar al trabajo; el pago del saldo cierra el flujo. Una devolución inválida o superior al disponible devuelve 400; la falta de permiso devuelve 403. Tras cada devolución, el saldo disponible se recalcula. La transferencia queda registrada para trazabilidad, pero no se conecta con una entidad bancaria real.

### 5.11.9 Módulo de reputación, reclamos y sanciones

Este conjunto relaciona calificaciones, respuestas, reclamos, resolución supervisora, suspensiones, clientes conflictivos y devoluciones. El cliente califica y reclama; el trabajador consulta y responde; el supervisor resuelve y sanciona; la reputación pública se consulta según los endpoints descritos.

| Pantalla / ruta | Endpoint | Actor |
|---|---|---|
| Detalle de solicitud finalizada | `POST /solicitudes/:id/calificar` | Cliente |
| `/trabajador/calificaciones` | `GET /calificaciones/mi-resumen`, `GET /calificaciones/recibidas`, `PATCH /calificaciones/:id/responder` | Trabajador |
| Perfil público de trabajador | `GET /calificaciones/trabajador/:trabajadorId` | Consulta pública según API |
| `/trabajador/reclamos` | `GET /reclamos/mios`, `PATCH /reclamos/:id/responder` | Trabajador |
| `/supervisor/reclamos` | `GET /reclamos/bandeja`, `PATCH /reclamos/:id/resolver` | Supervisor |
| `/supervisor/sanciones` | `GET/POST /supervision/suspensiones` | Supervisor |
| `/supervisor/conflictivos` | Endpoints `/supervision/clientes-conflictivos` de listado, detección, detalle, historial y resolución | Supervisor |
| `/admin/configuracion` | `GET/PUT /admin/configuracion/clientes-conflictivos` | Superadministrador |
| `/supervisor/devoluciones` | `GET /supervision/devoluciones` | Supervisor |

Solo se califica un trabajo finalizado, una vez por día, trabajo y autor. El trabajador responde una vez y dentro de 48 horas. El reclamo se presenta en los siete días posteriores al cierre; el trabajador dispone de 48 horas para responder y el supervisor resuelve con SLA de 72 horas. Las suspensiones aplican una duración basada en la secuencia de Fibonacci según faltas comprobadas.

La detección de clientes conflictivos es configurable. Los valores por defecto documentados abarcan periodo de 90 días, mínimo de dos reclamos rechazados, tres cancelaciones y tres reportes; un umbral cero desactiva el criterio correspondiente. Reportes comprobados y pendientes se agregan. El supervisor puede ejecutar detección, registrar reporte y resolver como `CONFIRMAR` o `DESESTIMAR`; toda resolución requiere motivo y conserva fecha y responsable. El cliente confirmado puede continuar operando, con advertencias en flujos pertinentes, sin exponer datos privados en bandejas.

El resultado esperado es actualizar el promedio público tras calificar; impedir respuestas duplicadas y reclamos fuera de plazo con 400; conservar el historial de resolución; y presentar las decisiones sin filtrar información privada.

### 5.11.10 Módulo de alertas de solicitudes sin ofertas (`alertas`)

El sistema detecta solicitudes abiertas que superan un periodo configurable sin propuestas y ofrece al supervisor una bandeja para revisar y extender el vencimiento. Una tarea programada examina cada cinco minutos los estados `PUBLICADA` y `CON_OFERTAS`. Supervisor y superadministrador consultan alertas y amplían plazos; solo superadministrador configura el periodo.

| Pantalla / ruta | Endpoint | Actor |
|---|---|---|
| `/supervisor/alertas-sin-ofertas` | `GET /supervision/alertas-sin-ofertas`, `POST /supervision/alertas-sin-ofertas/:solicitudId/ampliar-plazo` | Supervisor/superadministrador |
| `/admin/configuracion` | `GET/PUT /admin/alertas-sin-ofertas` | Superadministrador |

Si la antigüedad sin ofertas supera el umbral, se crea una alerta activa; solo puede existir una activa por solicitud. El umbral debe ser entero positivo y el valor predeterminado es 1440 minutos. La pantalla expone espera, vencimiento y acción de ampliación. La nueva fecha debe ser futura y posterior al vencimiento vigente. No se amplía una solicitud que ya recibió ofertas o dejó de estar abierta.

Al ampliar, se actualiza `solicitud.vence_en` y se resuelve la alerta con trazabilidad. Si la solicitud recibe ofertas o cambia a estado no abierto, la alerta se resuelve automáticamente. Fecha inválida da 400 y un rol no autorizado 403.

### 5.11.11 Módulo de administración (`admin`)

El superadministrador gestiona supervisores, zonas, parámetros de plataforma, criterios de detección y reportes. El panel `/admin` enlaza a las funciones autorizadas; `/admin/supervisores` administra cuentas supervisoras, `/admin/zonas` administra cobertura, `/admin/configuracion` modifica valores y `/admin/reportes` consulta resultados agregados.

| Pantalla / ruta | Endpoint | Actor |
|---|---|---|
| `/admin` | Sin endpoint propio documentado | Superadministrador |
| `/admin/supervisores` | `GET/POST/PATCH/DELETE /admin/supervisores` | Superadministrador |
| `/admin/zonas` | `GET/POST/PATCH/DELETE /admin/zonas` | Superadministrador |
| `/admin/configuracion` | `GET/PUT /admin/configuracion`, `GET /admin/configuracion/historial`, configuración de conflictivos y alertas | Superadministrador |
| `/admin/reportes` | `GET /admin/reportes` y recursos `/solicitudes`, `/comisiones`, `/devoluciones`, `/reclamos` | Superadministrador |

El nombre del supervisor acepta entre 3 y 150 caracteres y la contraseña de alta entre 8 y 72. Los cambios de configuración se validan contra límites y generan historial con máximo documentado de 200 entradas. Los reportes aceptan fechas ISO opcionales y se calculan sobre registros existentes. El acceso de cualquier rol distinto a superadministrador debe resultar en 403.

El resultado esperado es que las zonas editadas aparezcan en selectores, supervisores creados puedan autenticarse, parámetros persistan y los totales reportados correspondan a la base de datos.

### 5.11.12 Módulo de archivos y almacenamiento (`uploads` / `storage`)

`StorageService` ofrece una frontera común para el driver local y Cloudinary, impidiendo que las pantallas dependan directamente del proveedor. Los usuarios autenticados cargan imágenes; documentos privados corresponden al trabajador y a supervisores/superadministradores autorizados.

| Pantalla / ruta | Endpoint | Actor |
|---|---|---|
| Publicar solicitud | `POST /uploads/imagen` | Usuario autenticado en flujo de cliente |
| Verificación | `POST /verificacion/documentos` | Trabajador |
| Visor de documento | `GET /verificacion/:trabajadorId/documentos/:documentoId/archivo` | Titular/supervisor autorizado |
| Imagen pública en modo local | `GET /uploads/imagenes/:nombre` | Consumidor de imagen |

El driver local almacena imágenes en `storage/public/imagenes` y documentos en `storage/private/documentos`; el documento se identifica por clave opaca `private://documentos/<uuid>`. En producción, imágenes Cloudinary usan URL pública y documentos `type=private` con URL firmada de 300 segundos. Imágenes admiten JPG, PNG o WebP y el límite indicado por `validar-imagen.ts`; documentos JPG, PNG o PDF hasta 5 MB. El nombre local se restringe a UUID y extensión admitida para evitar path traversal.

Un valor inválido de `STORAGE_DRIVER` detiene el arranque y no hace fallback silencioso a almacenamiento local. Se espera que las imágenes se visualicen en solicitudes y que los documentos nunca se publiquen por URL pública. El acceso a un documento ajeno se rechaza con 403.

### 5.11.13 Salud y despliegue

La pantalla de salud es un endpoint técnico y no un panel de usuario. `GET /health` devuelve estado, servicio, marca temporal, uptime y comprobación de base; si la base no responde devuelve 503. `GET /` responde `Hello World!` como ruta heredada mínima del scaffold, no como interfaz funcional de negocio.

| Interfaz / ruta | Respuesta o función | Actor/uso |
|---|---|---|
| `GET /health` | `status`, `service`, `timestamp`, `uptime_segundos`, `checks.database` | Monitor de Render/operación |
| `GET /` | `Hello World!` | Comprobación mínima heredada |

La arquitectura de despliegue documentada coloca frontend en Vercel, API en Render, PostgreSQL en Neon con SSL e imágenes en Cloudinary. Se comprobó una respuesta health satisfactoria en una verificación, pero no está confirmado que el commit de referencia vigente sea el artefacto desplegado. Esta distinción evita presentar un resultado histórico como garantía de disponibilidad presente.

### 5.11.14 Flujos completos de uso

#### Registro con OTP

La persona visitante abre `/registro`, completa nombre, teléfono y contraseña, acepta términos y solicita el código. El backend valida los datos y emite un OTP de seis dígitos con vigencia de cinco minutos; el mecanismo admite tres intentos y mantiene un único código vigente para ese teléfono. El envío de SMS es simulado y el código no se devuelve en producción. El usuario ingresa el código y envía el registro. Si las validaciones son correctas, queda creada la cuenta conforme al flujo de autenticación; los errores de formato, código inválido o expirado impiden continuar. Luego puede autenticarse desde `/login`.

#### Publicación de solicitud

El cliente inicia sesión y accede a `/cliente/publicar`. Selecciona zona y especialidad, describe el problema, añade entre una y tres fotografías, dirección y fecha válida. La API valida campos y archivos y registra la solicitud como `PUBLICADA`. La solicitud aparece en `/cliente/mis-solicitudes` y puede presentarse entre los trabajos disponibles de trabajadores que cumplan las reglas de actividad, verificación, especialidad y zona.

#### Oferta y selección

El trabajador consulta `/trabajador/trabajos`, revisa detalles y envía una propuesta. No puede ofertar en una solicitud propia y se limita a una oferta por trabajador y solicitud. Para una zona fuera de cobertura debe incluir justificación de longitud permitida. Las ofertas recibidas se muestran al cliente en el detalle de su solicitud; el cliente elige una propuesta válida de trabajador verificado. La solicitud pasa a `PENDIENTE_PAGO` y la elección no se considera confirmación del servicio hasta que se apruebe el anticipo.

#### Pago inicial y comienzo

El cliente revisa el importe y completa el pago inicial equivalente al 25 % del total. La interfaz permite indicar que ya pagó y el entorno de demostración puede confirmar el pago mediante el mecanismo simulado. Tras aprobación, el estado avanza a `CONFIRMADA` y luego `EN_PROGRESO`. La operación no representa una transacción con banco o pasarela real. El precio y la comisión se rigen por la configuración aplicable a la solicitud.

#### Seguimiento y cierre del trabajo

Cliente y trabajador consultan las pantallas de seguimiento, que muestran estado, precios, saldo y comprobante disponible. Si corresponde, se registra precio final o incremento mediante los endpoints documentados. Al concluir, el trabajador marca la tarea como terminada y la solicitud pasa a `TERMINADA_TRABAJADOR`. El cliente verifica el resultado y confirma el saldo restante; con el saldo aprobado, la solicitud llega a `FINALIZADA`.

#### Transferencia al trabajador

Una vez que el flujo financiero lo permite, los datos de transferencia se consultan con control de acceso al pago. Supervisor o superadministrador registra o actualiza la transferencia. La máquina de estados, el bloqueo pesimista y la idempotencia evitan transiciones incompatibles y duplicaciones dentro de la aplicación; el historial deja trazabilidad de la operación. El movimiento bancario se simula y no debe describirse como liquidación real.

#### Calificación

Tras la finalización, el cliente puede enviar la calificación desde el detalle. Se admiten estrellas de 1 a 5 y la regla limita una calificación por día, trabajo y autor. La valoración alimenta el promedio y resumen del trabajador. El trabajador puede responder una sola vez dentro de 48 horas; una respuesta duplicada se rechaza.

#### Reclamo y resolución

El cliente puede crear un reclamo dentro de los siete días del cierre. El trabajador responde dentro de 48 horas y el supervisor accede a la bandeja para resolver dentro del SLA de 72 horas. La resolución conserva motivo, fecha y responsable. Cuando corresponde, el supervisor puede aplicar una sanción conforme a faltas comprobadas y la regla Fibonacci. El sistema rechaza reclamos fuera de plazo.

#### Devolución

El supervisor consulta `/supervisor/devoluciones`, revisa pagos con saldo disponible y registra monto y motivo. El backend bloquea el pago y comprueba que el acumulado no supere el importe reembolsable. Se permiten varias devoluciones parciales; la interfaz actualiza el saldo después de cada operación y rechaza montos superiores. La devolución queda como registro interno y no implica una operación real del banco.

#### Alerta sin ofertas

Una tarea cada cinco minutos revisa solicitudes abiertas. Cuando transcurre el periodo configurado sin ofertas, crea una alerta activa para la solicitud. El supervisor consulta tiempo de espera y vencimiento en `/supervisor/alertas-sin-ofertas`, y puede proponer una fecha posterior a la vigente y futura. La operación actualiza el vencimiento y conserva trazabilidad; una solicitud que recibe ofertas o deja de estar abierta resuelve automáticamente su alerta.

#### Verificación de trabajador

El trabajador completa su expediente en `/trabajador/verificacion` con los cinco documentos obligatorios y consulta su estado. Los archivos son validados y guardados como privados. El supervisor revisa la bandeja, abre el expediente y decide aprobar, rechazar o solicitar datos adicionales. Las dos últimas decisiones requieren motivo. La aprobación actualiza nivel y vencimiento de antecedentes; el trabajador verificado puede ofertar si satisface también las demás condiciones de actividad y cobertura.

### 5.11.15 Capturas y estado físico de las evidencias

Las rutas de la tabla son relativas a la raíz del repositorio. Se contrastó el listado físico de `docs/evidencias` con las referencias de la documentación. Todas las capturas de la tabla existen físicamente: las C-03, C-04, C-05, C-07, C-09 y C-11 se tomaron el 12 de diciembre de 2026 sobre la aplicación en local (commit `73dc3e5`), y las ocho imágenes de aceptación también están presentes. No se les asigna una fecha de captura que no consta en su nombre/listado. La fecha local de C-01 y las capturas C-02, C-06, C-08, C-10, C-12 y C-13 a C-16 es 10 de diciembre de 2026 según la documentación de origen. C-17 acredita una verificación de producción, sin fecha individual precisa indicada en la tabla; su captura existe físicamente.

| Código | Archivo (ruta relativa a Escritorio) | Qué muestra | Módulo | Fecha / entorno | Existencia física |
|---|---|---|---|---|---|
| C-01 | `docs/evidencias/c01-login.jpeg` | Formulario de acceso y flujo de credenciales | Autenticación | 10-dic-2026, local | Sí |
| C-02 | `docs/evidencias/c02-panel-cliente.jpeg` | Panel, contadores y accesos del cliente | Usuarios/solicitudes | 10-dic-2026, local | Sí |
| C-03 | `docs/evidencias/c03-publicar.jpeg` | Formulario de publicación por pasos: especialidad, título, detalle y aviso de urgente | Solicitudes | 12-dic-2026, local (`73dc3e5`) | Sí |
| C-04 | `docs/evidencias/c04-detalle-solicitud.jpeg` | Comparador de ofertas con precio, transporte, total, reputación y acción de elegir | Solicitudes/pagos | 12-dic-2026, local (`73dc3e5`) | Sí |
| C-05 | `docs/evidencias/c05-seguimiento.jpeg` | Seguimiento finalizado con pago del 25 %, saldo, comisión y transferencia | Seguimiento/pagos | 12-dic-2026, local (`73dc3e5`) | Sí |
| C-06 | `docs/evidencias/c06-panel-trabajador.jpeg` | Nivel, reputación y accesos de trabajador | Trabajadores | 10-dic-2026, local | Sí |
| C-07 | `docs/evidencias/c07-verificacion.jpeg` | Estado del expediente, pasos, cuenta bancaria y documentos con vencimiento | Verificación | 12-dic-2026, local (`73dc3e5`) | Sí |
| C-08 | `docs/evidencias/c08-panel-supervisor.jpeg` | Bandeja de supervisión y accesos | Administración/verificación | 10-dic-2026, local | Sí |
| C-09 | `docs/evidencias/c09-revision.jpeg` | Expediente privado con documentos y decisión por documento | Verificación | 12-dic-2026, local (`73dc3e5`) | Sí |
| C-10 | `docs/evidencias/c10-panel-admin.jpeg` | Accesos administrativos | Administración | 10-dic-2026, local | Sí |
| C-11 | `docs/evidencias/c11-reportes.jpeg` | Totales reales de reportes de solicitudes, comisiones, devoluciones y reclamos | Administración | 12-dic-2026, local (`73dc3e5`) | Sí |
| C-12 | `docs/evidencias/c12-health.jpeg` | Health con estado de API y base | Salud/despliegue | 10-dic-2026, local/verificación | Sí |
| C-13 | `docs/evidencias/c13-alertas-sin-ofertas.jpeg` | Alerta activa y acción de ampliar plazo | Alertas | 10-dic-2026, local | Sí |
| C-14 | `docs/evidencias/c14-conflictivos.jpeg` | Resumen y bandeja de clientes conflictivos | Reputación/reclamos | 10-dic-2026, local | Sí |
| C-15 | `docs/evidencias/c15-devoluciones-parciales.jpeg` | Registro y saldo de devolución parcial | Pagos/devoluciones | 10-dic-2026, local | Sí |
| C-16 | `docs/evidencias/c16-cobertura-zona.jpeg` | Modal de cobertura y trabajadores de zona | Zonas | 10-dic-2026, local | Sí |
| C-17 | `docs/evidencias/c17-produccion-vercel.jpeg` | Vista de alertas en Vercel contra API/Neon | Despliegue/alertas | Verificación de producción; día individual no precisado | Sí |
| A-01 | `docs/evidencias/prueba-aceptacion/01-trabajador-solicitud-confirmada.png` | Trabajador observa solicitud confirmada | Solicitudes/pagos | Prueba de aceptación; fecha del conjunto 11-dic-2026, producción histórica | Sí |
| A-02 | `docs/evidencias/prueba-aceptacion/02-precio-final-registrado.png` | Precio final registrado | Solicitudes | Prueba de aceptación; 11-dic-2026, producción histórica | Sí |
| A-03 | `docs/evidencias/prueba-aceptacion/03-cliente-precio-final-pendiente.png` | Cliente ve precio final pendiente | Solicitudes/seguimiento | Prueba de aceptación; 11-dic-2026, producción histórica | Sí |
| A-04 | `docs/evidencias/prueba-aceptacion/04-cliente-solicitud-en-progreso.png` | Solicitud en progreso | Seguimiento | Prueba de aceptación; 11-dic-2026, producción histórica | Sí |
| A-05 | `docs/evidencias/prueba-aceptacion/05-cliente-ya-pague.png` | Cliente informa pago | Pagos | Prueba de aceptación; 11-dic-2026, producción histórica | Sí |
| A-06 | `docs/evidencias/prueba-aceptacion/06-trabajador-finalizada-transferencia.png` | Trabajo finalizado y transferencia | Seguimiento/pagos | Prueba de aceptación; 11-dic-2026, producción histórica | Sí |
| A-07 | `docs/evidencias/prueba-aceptacion/07-cliente-calificacion-enviada.png` | Calificación enviada | Reputación | Prueba de aceptación; 11-dic-2026, producción histórica | Sí |
| A-08 | `docs/evidencias/prueba-aceptacion/08-trabajador-reputacion.png` | Reputación resultante del trabajador | Reputación | Prueba de aceptación; 11-dic-2026, producción histórica | Sí |

#### Galería de capturas

Las imágenes siguientes corresponden a las mismas rutas de la tabla, incrustadas para que se vean junto a su explicación.

**Aplicación (C-01 a C-17)**

![C-01 Inicio de sesión](docs/evidencias/c01-login.jpeg)

*C-01 · Formulario de acceso.*

![C-02 Panel del cliente](docs/evidencias/c02-panel-cliente.jpeg)

*C-02 · Panel, contadores y accesos del cliente.*

![C-03 Publicar solicitud](docs/evidencias/c03-publicar.jpeg)

*C-03 · Formulario de publicación por pasos (12-dic-2026, local).*

![C-04 Detalle de solicitud](docs/evidencias/c04-detalle-solicitud.jpeg)

*C-04 · Comparador de ofertas con precio, reputación y acción de elegir (12-dic-2026, local).*

![C-05 Seguimiento](docs/evidencias/c05-seguimiento.jpeg)

*C-05 · Seguimiento finalizado con pago inicial, saldo y transferencia (12-dic-2026, local).*

![C-06 Panel del trabajador](docs/evidencias/c06-panel-trabajador.jpeg)

*C-06 · Nivel, reputación y accesos del trabajador.*

![C-07 Verificación](docs/evidencias/c07-verificacion.jpeg)

*C-07 · Estado del expediente y documentos con vencimiento (12-dic-2026, local).*

![C-08 Panel del supervisor](docs/evidencias/c08-panel-supervisor.jpeg)

*C-08 · Bandeja de supervisión y accesos.*

![C-09 Revisión de expediente](docs/evidencias/c09-revision.jpeg)

*C-09 · Expediente privado con documentos y decisión por documento (12-dic-2026, local).*

![C-10 Panel de administración](docs/evidencias/c10-panel-admin.jpeg)

*C-10 · Accesos administrativos.*

![C-11 Reportes](docs/evidencias/c11-reportes.jpeg)

*C-11 · Totales de reportes de solicitudes, comisiones, devoluciones y reclamos (12-dic-2026, local).*

![C-12 Health](docs/evidencias/c12-health.jpeg)

*C-12 · Health con estado de API y base.*

![C-13 Alertas sin ofertas](docs/evidencias/c13-alertas-sin-ofertas.jpeg)

*C-13 · Alerta activa y acción de ampliar plazo.*

![C-14 Clientes conflictivos](docs/evidencias/c14-conflictivos.jpeg)

*C-14 · Resumen y bandeja de clientes conflictivos.*

![C-15 Devoluciones parciales](docs/evidencias/c15-devoluciones-parciales.jpeg)

*C-15 · Registro y saldo de devolución parcial.*

![C-16 Cobertura de zona](docs/evidencias/c16-cobertura-zona.jpeg)

*C-16 · Modal de cobertura y trabajadores de zona.*

![C-17 Producción](docs/evidencias/c17-produccion-vercel.jpeg)

*C-17 · Vista de alertas en Vercel contra API/Neon (verificación de producción).*

**Prueba de aceptación (A-01 a A-08)**

![A-01 Trabajador: solicitud confirmada](docs/evidencias/prueba-aceptacion/01-trabajador-solicitud-confirmada.png)

*A-01 · Trabajador observa la solicitud confirmada.*

![A-02 Precio final registrado](docs/evidencias/prueba-aceptacion/02-precio-final-registrado.png)

*A-02 · Precio final registrado.*

![A-03 Cliente: precio final pendiente](docs/evidencias/prueba-aceptacion/03-cliente-precio-final-pendiente.png)

*A-03 · Cliente ve el precio final pendiente.*

![A-04 Cliente: solicitud en progreso](docs/evidencias/prueba-aceptacion/04-cliente-solicitud-en-progreso.png)

*A-04 · Solicitud en progreso.*

![A-05 Cliente: ya pagué](docs/evidencias/prueba-aceptacion/05-cliente-ya-pague.png)

*A-05 · Cliente informa el pago.*

![A-06 Trabajador: finalizada y transferencia](docs/evidencias/prueba-aceptacion/06-trabajador-finalizada-transferencia.png)

*A-06 · Trabajo finalizado y transferencia.*

![A-07 Cliente: calificación enviada](docs/evidencias/prueba-aceptacion/07-cliente-calificacion-enviada.png)

*A-07 · Calificación enviada.*

![A-08 Trabajador: reputación](docs/evidencias/prueba-aceptacion/08-trabajador-reputacion.png)

*A-08 · Reputación resultante del trabajador.*

La prueba de aceptación fue ejecutada sobre el commit `de16985` el 11 de diciembre de 2026 y registró el defecto B-01, corregido posteriormente. Las imágenes A-01 a A-08 son evidencia física del recorrido histórico, no certificación del commit actual. La captura C-17 y el smoke test acreditan una observación de infraestructura en una fecha determinada; no se extrapolan a disponibilidad presente.

### 5.11.16 Resultado global, cobertura y brechas

El resultado funcional previsto es que los cuatro roles ingresen a su panel correspondiente; que las vistas consuman la API real; que los permisos se apliquen tanto en la navegación como en servidor; que las imágenes públicas se muestren y los documentos privados exijan sesión y autorización; y que `/health` refleje la conectividad de la base mediante respuesta satisfactoria o 503. La documentación de interfaces describe formularios, reglas de validación y resultados para los módulos de autenticación, usuarios, zonas, trabajadores, verificación, solicitudes, pagos, reputación y reclamos, alertas, administración, storage y salud.

La evidencia visual cubre los comportamientos documentados de forma más uniforme: existen físicamente las capturas C-01 a C-17 y las ocho capturas de aceptación A-01 a A-08. Las seis capturas nuevas (C-03, C-04, C-05, C-07, C-09 y C-11) se tomaron el 12 de diciembre de 2026 contra la aplicación real en local sobre el commit `73dc3e5`; para C-07 y C-09 se cargaron documentos de prueba mediante la API en la base temporal, sin modificar el repositorio ni el seed. Las capturas no sustituyen pruebas automatizadas de autorización, validación, integridad financiera o persistencia.

La documentación no contiene una captura específica de cada ruta de búsqueda, pausa, cambio de rol, baja de cuenta, respuesta a reclamo, sanción, configuración o gestión de supervisores. La falta de imagen no implica por sí misma que la funcionalidad no exista; significa que la evidencia visual disponible no la demuestra. De igual forma, las capturas no sustituyen pruebas automatizadas de autorización, validación, integridad financiera o persistencia.

Como resultado global, la SPA proporciona navegación separada por perfil y permite completar los flujos principales de solicitud, oferta, pago, seguimiento, finalización y reputación en el entorno documentado. Los servicios de SMS y banco permanecen simulados; el almacenamiento OTP en memoria y la falta de rate limiting global son limitaciones declaradas. La evidencia de despliegue y aceptación es histórica y debe distinguirse de la versión que se encuentre publicada al momento de la evaluación.

<div style="page-break-after: always;"></div>

## 5.12 Pruebas y evidencias

### 5.12.1 Propósito y alcance de la verificación

La estrategia de pruebas de Arréglalo Ya combina verificaciones de componentes, validación de contratos de API, recorridos funcionales de interfaz y una prueba de aceptación sobre el entorno desplegado. Esta combinación permite observar tanto reglas aisladas como interacciones entre módulos y comportamiento visible para los actores.

Las cifras de esta sección se separan por commit. Las suites unitarias de backend y frontend y la suite de integración e2e se ejecutaron el 12 de diciembre de 2026 sobre el HEAD `73dc3e5`. Los builds y recorridos manuales citados corresponden al snapshot `b8d5cc2`, del 11 de diciembre de 2026, y no deben interpretarse como ejecución del HEAD. Las pruebas en producción citadas corresponden a otro snapshot, `de16985`, y tampoco certifican el despliegue del código actual.

La estrategia se organiza en cuatro niveles:

1. **Pruebas unitarias de backend.** Verifican servicios, reglas de negocio, controladores y validaciones del servidor mediante Vitest. Reducen dependencias externas y permiten localizar fallos en unidades específicas.
2. **Pruebas unitarias de frontend.** Verifican componentes, servicios y comportamiento de la aplicación Angular mediante Vitest y el ejecutor de pruebas de Angular. La ejecución registrada fue no interactiva.
3. **Integración y e2e de API.** Ejecutan solicitudes HTTP contra la aplicación NestJS levantada y una base PostgreSQL temporal. Supertest comprueba códigos, respuestas, permisos y flujos de API; cinco archivos contienen 25 casos, verificados en el HEAD actual.
4. **Pruebas funcionales de navegador y aceptación.** Playwright y la inspección manual recorren la interfaz con sesiones de los distintos roles. En producción se efectuó además una aceptación manual del flujo de dinero, con capturas por paso.

Estas capas no son intercambiables: una suite unitaria no acredita el despliegue, y una aceptación manual no sustituye la repetibilidad de las pruebas automatizadas. Los resultados deben leerse junto a su fecha, commit, entorno y evidencia.

### 5.12.2 Herramientas, comandos y entorno

| Nivel | Herramienta | Comando documentado | Propósito |
|---|---|---|---|
| Backend unitario | Vitest | `cd backend; npm run test` | Ejecutar las pruebas unitarias del backend. |
| Frontend unitario | Vitest / Angular | `cd frontend; npm test` o `ng test --watch=false` | Ejecutar pruebas de frontend; el segundo comando evita el modo interactivo. |
| Integración/e2e API | Supertest, Vitest y PostgreSQL | `cd backend; npm run test:e2e` | Enviar peticiones a la API real de pruebas y comprobar respuestas y persistencia. |
| Build backend | NestJS/TypeScript | `cd backend; npm run build` | Comprobar compilación de producción del backend. |
| Build frontend | Angular CLI | `cd frontend; npm run build` | Comprobar compilación de producción del frontend. |
| Navegador | Playwright y revisión manual | Abrir `http://localhost:4200` y recorrer CP-25..CP-30 | Comprobar rutas, interacción, datos reales y mensajes visibles. |
| Smoke producción | Script del proyecto | `cd backend; npm run smoke:deploy` | Revisar salud y lecturas autenticadas de los cuatro roles. |

El entorno e2e documentado emplea PostgreSQL local temporal, separado de una base de datos que contenga información que se quiera conservar. El puerto indicado para el servicio temporal es `55432`; se debe mantener libre antes de ejecutar la infraestructura del e2e. La configuración `synchronize` se limita a pruebas: no debe activarse en producción ni utilizarse como mecanismo de migración de una base persistente.

La suite e2e crea o prepara sus dependencias de prueba y valida la API con el `ValidationPipe` global replicado por `backend/test/e2e-utils.ts` (`whitelist`, `forbidNonWhitelisted` y `transform`). La base temporal evita que los casos de integración muten la base local de desarrollo o la de producción. Si el arranque de la infraestructura temporal no está disponible en el equipo, primero deben revisarse la configuración de pruebas y la disponibilidad del puerto, no sustituirla por la base productiva.

Para que la suite e2e se ejecute sobre el esquema que espera el código actual no basta con `db/setup` ni con cargar `db/schema.sql` y `db/seed.sql`: después de preparar la base temporal debe ejecutarse `npm run db:deploy` con las mismas variables de conexión. Ese comando aplica los complementos de clientes conflictivos, alertas sin ofertas y devoluciones parciales, y la migración TypeORM de cobertura geográfica. Si se omite, los casos que consultan `solicitud.ultima_ampliacion_en` u `oferta.fuera_de_zona` fallan por columnas inexistentes aunque el esquema base tenga las 16 tablas.

### 5.12.3 Resultado consolidado de suites

La siguiente tabla reproduce los resultados cuya ejecución está identificada con fecha y commit. Los conteos son históricos y no una afirmación de estado perpetuo.

| Suite | Archivos | Casos | Resultado | Herramienta / comando | Fecha y commit |
|---|---:|---:|---|---|---|
| Backend unitarias | 46 | 372 | 372/372 aprobadas; 31,97 s | Vitest; `npm test` | 12-dic-2026, `73dc3e5` (HEAD actual) |
| Frontend unitarias | 16 | 65 | 65/65 aprobadas; 11,84 s | Vitest/Angular; `ng test --watch=false` | 12-dic-2026, `73dc3e5` (HEAD actual) |
| Backend integración/e2e API | 5 | 25 | 25/25 aprobadas; 10,69 s | Supertest + PostgreSQL; `npm run test:e2e` | 12-dic-2026, `73dc3e5` (HEAD actual) |
| Build backend | — | — | Correcto | `npm run build` | 11-dic-2026, `b8d5cc2` |
| Build frontend | — | — | Correcto | `npm run build` | 11-dic-2026, `b8d5cc2` |
| Funcionales de navegador | — | CP-25..CP-30 (la matriz enumera CP-25..CP-30) | Documentados como aprobados, con hallazgos de auditoría anotados; ver subsección 5.12.4 | Playwright / manual | 11-dic-2026, `b8d5cc2` |
| Aceptación en producción | — | 8 pasos del flujo | Recorrido completado; pasos 3 y 4 con advertencia B-01 | Navegador manual | 11-dic-2026, `de16985` |

La salida e2e archivada de `b8d5cc2` registra cinco archivos aprobados, 25 pruebas aprobadas y una duración de 14,69 segundos. La nueva ejecución del HEAD registra los mismos cinco archivos y 25 pruebas aprobadas, con 10,69 segundos. La duración es propia de cada ejecución y no constituye un umbral de rendimiento.

En el commit actual `73dc3e5`, fechado el 12 de diciembre de 2026, se ejecutaron las tres suites automatizadas: backend, 46 archivos y 372/372 pruebas aprobadas en 31,97 segundos; frontend, 16 archivos y 65/65 pruebas aprobadas en 11,84 segundos; integración e2e, 5 archivos y 25/25 pruebas aprobadas en 10,69 segundos. La ejecución e2e se hizo contra una instancia PostgreSQL 17 temporal en el puerto 55432, preparada con el esquema base y actualizada con `npm run db:deploy`. El primer intento sobre una base que solo tenía `schema.sql` y `seed.sql` dio 20/25 porque faltaban columnas añadidas por los complementos y la migración de cobertura; tras aplicar `db:deploy`, la suite pasó completa. Este antecedente se conserva porque demuestra que la reproducibilidad exige la ruta de despliegue, no solo el esquema base.

### 5.12.4 Matriz de casos CP-01 a CP-30

Los CP-01 a CP-24 son casos automatizados de API incluidos en los cinco archivos e2e de `backend/test/`. CP-25 a CP-30 son recorridos funcionales de navegador, efectuados manualmente con Playwright y sesiones de los roles indicados. La identificación resumida del archivo sigue la matriz original; el prefijo común es `backend/test/`.

| ID | Funcionalidad | Tipo | Resultado registrado |
|---|---|---|---|
| CP-01 | Respuesta del servicio en `/` | API, feliz | HTTP 200 observado. |
| CP-02 | Inicio de sesión con credenciales válidas | API, feliz | HTTP 200 y token de acceso. |
| CP-03 | Inicio de sesión con contraseña incorrecta | API, error | HTTP 401 observado. |
| CP-04 | Inicio de sesión sin teléfono | API, validación | HTTP 400 observado. |
| CP-05 | Rechazo de campo no permitido en login | API, validación | HTTP 400 observado. |
| CP-06 | Resumen de reputación sin token | API, autorización | HTTP 401 observado. |
| CP-07 | Cliente solicita resumen propio de trabajador | API, autorización | HTTP 403 observado. |
| CP-08 | Trabajador solicita su resumen | API, feliz | HTTP 200 con resumen. |
| CP-09 | Cliente intenta acceder a reportes administrativos | API, autorización | HTTP 403 observado. |
| CP-10 | Cliente intenta consultar bandeja de verificación | API, autorización | HTTP 403 observado. |
| CP-11 | Token con formato inválido | API, autenticación | HTTP 401 observado. |
| CP-12 | Cliente lista sus solicitudes | API, feliz | HTTP 200 con arreglo. |
| CP-13 | Trabajador consulta solicitudes disponibles | API, feliz | HTTP 200 con arreglo. |
| CP-14 | Trabajador consulta sus ofertas | API, feliz | HTTP 200 con arreglo. |
| CP-15 | Creación de solicitud vacía | API, validación | HTTP 400 observado. |
| CP-16 | Consulta de solicitud inexistente | API, error | HTTP 404 observado. |
| CP-17 | Listado de solicitudes sin token | API, autorización | HTTP 401 observado. |
| CP-18 | Consulta del resumen de calificaciones | API, feliz | HTTP 200 con promedio. |
| CP-19 | Promedio del trabajador dentro del rango 0–5 | API, regla | Valor 5 registrado en el conjunto demo. |
| CP-20 | Consulta de calificaciones recibidas | API, feliz | HTTP 200 con arreglo. |
| CP-21 | Envío de calificación sin token | API, autorización | HTTP 401 observado. |
| CP-22 | Calificación con nueve estrellas | API, validación | HTTP 400 observado. |
| CP-23 | Calificación de solicitud inexistente | API, error | HTTP 404 observado; la matriz admite 400/403/404 como expectativa general. |
| CP-24 | Cliente solicita un resumen que no le corresponde | API, autorización | HTTP 403 observado. |
| CP-25 | Anónimo abre `/mi-cuenta` | Navegador manual, permisos | Redirección a `/login?volver=%2Fmi-cuenta`. |
| CP-26 | Anónimo abre `/admin` | Navegador manual, permisos | Redirección a `/login`. |
| CP-27 | Cliente recorre panel, publicación, listado, búsqueda, detalle y seguimiento | Navegador manual, feliz | Recorrido sin respuestas HTTP 4xx/5xx registradas. |
| CP-28 | Trabajador recorre panel, trabajos, ofertas, reputación, perfil, verificación y pausa | Navegador manual, feliz | Datos del perfil observados; promedio 5,0, oferta elegida y nivel 2. |
| CP-29 | Supervisor recorre panel, verificaciones, reclamos, sanciones, conflictivos y devoluciones | Navegador manual, feliz | Estados vacíos explícitos y mensajes claros. |
| CP-30 | Superadministrador recorre panel, supervisores, zonas, configuración y reportes | Navegador manual, feliz | Datos calculados visibles; total 5, urgentes 2 y con trabajador 2 en la pasada registrada. |

El registro de auditoría precisa límites de alcance: no se completó el alta OTP para no alterar los datos demo; tampoco la aprobación de una verificación porque la bandeja estaba vacía. Esas observaciones no se deben interpretar como casos CP aprobados de extremo a extremo.

### 5.12.5 Matriz de transferencia TR-01 a TR-10

La funcionalidad de transferencia documenta una máquina de estados, desglose económico, control de transición y compatibilidad con transferencias preexistentes. La tabla siguiente consolida los diez aspectos solicitados. El repositorio disponible no incluye una suite e2e dedicada a transferencias; por ello, el resultado de aceptación no debe confundirse con cobertura automatizada independiente de cada regla.

| ID | Caso | Tipo | Resultado / evidencia disponible |
|---|---|---|---|
| TR-01 | Desglose de importe bruto, comisión y neto del trabajador | Regla de negocio / manual | El flujo de aceptación registra bruto, comisión y neto; el cálculo de producción se observó en el recorrido documentado. |
| TR-02 | Comisión configurable por la plataforma | Regresión funcional / manual | La comisión es parámetro configurable; su valor por defecto documentado es 5 %. No se afirma aquí una ejecución específica de cambio de comisión en la aceptación. |
| TR-03 | Rechazo o neutralización de transferencia duplicada | Integración / idempotencia | La documentación de transferencia declara idempotencia y control de estados; no hay caso e2e dedicado identificado. |
| TR-04 | Rechazo de transición de estado inválida | Unitario / regla de máquina de estados | Máquina de estados documentada; caso dedicado de transferencia en e2e: no disponible. |
| TR-05 | Registro y manejo del estado de fallo | Unitario / integración | Estado `FALLIDA` forma parte del ciclo documentado; no se atribuye una ejecución específica de fallo a la aceptación de producción. |
| TR-06 | Fallo sin motivo informado | Validación / negativo | Se requiere motivo en el flujo de fallo según el alcance de validación solicitado; evidencia de ejecución específica: pendiente de evidencia. |
| TR-07 | Compatibilidad con registros SIM existentes | Regresión / compatibilidad | La auditoría registra sustitución de `TransferenciaSimulada` por la máquina de estados real. Una prueba específica de compatibilidad SIM no está individualizada en la matriz. |
| TR-08 | Cancelación con menos de dos horas | Regla de negocio / negativo | La regla de cancelación contempla devolución según antelación; prueba específica de transferencia/cancelación menor a dos horas: pendiente de evidencia. |
| TR-09 | Renderizado del desglose y estados en interfaz | Funcional de navegador | La auditoría comprobó seguimiento y datos desde API; la aceptación mostró el desglose de transferencia completada. No existe un caso automatizado e2e dedicado. |
| TR-10 | Flujo integral de transferencia mediante e2e | Integración/e2e | Brecha conocida: no existe e2e dedicado de transferencia. La aceptación manual en producción sí observó el paso de transferencia completada, pero no reemplaza ese caso automatizado. |

Los casos con resultado pendiente o sin evidencia individualizada se mantienen expresamente como tales; no se deduce su aprobación a partir de la presencia de la funcionalidad ni del éxito global de otra suite.

### 5.12.6 Aceptación en producción y smoke

La aceptación de producción se ejecutó el 11 de diciembre de 2026 sobre `de16985`, en Vercel, Render y Neon. Se siguió un caso con cliente y trabajador demo: selección de oferta, anticipo por QR simulado, registro y aprobación del precio final, finalización, confirmación del saldo, transferencia simulada al técnico y calificación.

El flujo terminó con la solicitud en estado final y la calificación visible. En los pasos de registro y aprobación del precio final se observó B-01: el recargo urgente se aplicaba dos veces. La secuencia se completó, pero los importes del total, anticipo y comisión quedaron incoherentes en esos pasos. Esta evidencia describe el estado observado en `de16985`; no se proyecta automáticamente al código posterior ni se declara aquí el commit de su corrección sin evidencia trazable.

El smoke de producción revisa `GET /health`, inicio de sesión de cuatro roles y una lectura autorizada por rol: solicitudes del cliente, trabajos disponibles del trabajador, bandeja de verificación del supervisor e informes del superadministrador. La documentación de despliegue registra health HTTP 200, estado `ok`, base de datos `up`, preflight CORS 204 y smoke satisfactorio en la verificación reportada. Es una evidencia temporal de respuesta de infraestructura, no una certificación de que el HEAD consolidado esté desplegado.

### 5.12.7 Evidencias y trazabilidad de hallazgos

Las evidencias visuales y textuales se ubican bajo `docs/evidencias/`. Al adjuntarlas o citarlas deben conservarse sus rutas relativas y evitar publicar datos sensibles.

| Evidencia | Ruta relativa | Qué permite verificar |
|---|---|---|
| Login y panel cliente | `docs/evidencias/c01-login.jpeg`, `c02-panel-cliente.jpeg` | Inicio de sesión y acceso a interfaz cliente. |
| Paneles de trabajador y supervisor | `docs/evidencias/c06-panel-trabajador.jpeg`, `c08-panel-supervisor.jpeg` | Presentación de datos por rol. |
| Panel de administración | `docs/evidencias/c10-panel-admin.jpeg` | Interfaz del superadministrador. |
| Salud del servicio | `docs/evidencias/c12-health.jpeg` | Respuesta de health registrada. |
| Alertas, conflictivos, devoluciones parciales y cobertura | `docs/evidencias/c13-alertas-sin-ofertas.jpeg`, `c14-conflictivos.jpeg`, `c15-devoluciones-parciales.jpeg`, `c16-cobertura-zona.jpeg` | Vistas funcionales de módulos administrativos. |
| Frontend de producción | `docs/evidencias/c17-produccion-vercel.jpeg` | Captura de Vercel con datos servidos por la API. |
| Aceptación de producción | `docs/evidencias/prueba-aceptacion/01-trabajador-solicitud-confirmada.png` a `08-trabajador-reputacion.png` | Ocho capturas del flujo de aceptación, con nombres descriptivos. |
| Smoke de cuatro roles | `docs/evidencias/smoke-produccion.txt` | Salida registrada del smoke de producción. |
| Suites automatizadas | `docs/matriz-pruebas.md` | Conteos, casos CP, comandos y fecha/commit. |
| Auditoría de UI | `docs/auditoria-funcionalidad.md` | Revisión de pantallas y hallazgos funcionales. |

Los hallazgos relevantes se consolidan sin atribuir commits que las fuentes no identifican de forma inequívoca:

| ID | Hallazgo | Estado documentado | Commit / trazabilidad |
|---|---|---|---|
| H-01 | Copy del botón de pago inducía a pensar en una simulación bancaria. | Corregido: el texto indica confirmar recepción del pago inicial y aclara su alcance. | La auditoría lo denomina «corregido en este PR»; commit específico no indicado en la fuente consultada. |
| H-02 | Transferencia presentada como simulación pese a existir lógica de estados y desglose. | Corregido en la UI/modelo documentados: estados pendiente, en proceso, completada y fallida, con bruto/comisión/neto y trazabilidad. | Commit específico de corrección no indicado en la auditoría consultada. |
| H-03 | Cuatro bloques `catch` silencian errores de API. | Pendiente de corrección según auditoría; requiere feedback o estado de reintento. | Sin commit de corrección indicado. |
| H-04 | No existía endpoint de salud para comprobar backend y PostgreSQL. | Corregido: `GET /health`, 503 si falla la base, health check de Render y prueba/smoke. | Implementación atribuida a archivos y PR de despliegue; la fuente no fija un commit único de corrección. |
| H-05 | Sanciones y clientes conflictivos requieren introducir UUID manualmente. | Pendiente de mejora: sustituir por buscador de trabajador/cliente. | Sin commit de corrección indicado. |
| B-01 | Recargo urgente aplicado dos veces al registrar precio final; inicial y comisión quedan desfasados. | Defecto observado en aceptación de producción; su corrección no queda confirmada por las fuentes leídas. | Observado el 11-dic-2026 sobre `de16985`; commit de corrección: pendiente de evidencia. |

La auditoría también consigna H-06, copy de pago y reportes corregido en el PR auditado, sin que la fuente consultada identifique un commit único. Los snapshots históricos de pruebas son:

| Snapshot | Fecha / cambio | Backend | Frontend | E2E | Interpretación |
|---|---|---:|---:|---:|---|
| Histórico inicial | 7-dic-2026, `8256a4b` | 256 | 41 | 25 | Snapshot previo; no es el conteo de `b8d5cc2`. |
| Histórico OTP | Evolución posterior del trabajo OTP | 266 | 41 | 25 | Conteo histórico intermedio. |
| Histórico transferencia | Evolución posterior de transferencia | 273 | 42 | 25 | Conteo histórico intermedio. |
| Ejecución completa en HEAD | 12-dic-2026, `73dc3e5` | 372 | 65 | 25 | Las tres suites automatizadas verificadas en esta sesión. |
| E2E histórico de matriz | 11-dic-2026, `b8d5cc2` | — | — | 25 | Evidencia previa; el HEAD también aprobó 25/25 en una ejecución independiente. |

### 5.12.8 Limitaciones y brechas

Se identifican dos límites explícitos. Primero, no existe un e2e dedicado que cubra la máquina de estados completa de transferencia y sus casos negativos. Segundo, la cobertura de código no fue medida, por lo que no se reporta porcentaje.

Además, la aceptación de producción se ejecutó sobre `de16985` y encontró B-01. Las pantallas auditadas incluyen casos parciales —alta OTP y aprobación de verificación— que no se completaron en aquella pasada. La aceptación de infraestructura (health, CORS y smoke) se refiere a la fecha registrada en la documentación de despliegue y no demuestra que el commit actual esté publicado.

Además, la aceptación de producción se ejecutó sobre `de16985` y encontró B-01. Las pantallas auditadas incluyen casos parciales —alta OTP y aprobación de verificación— que no se completaron en aquella pasada. La aceptación de infraestructura (health, CORS y smoke) se refiere a la fecha registrada en la documentación de despliegue y no demuestra que el commit actual esté publicado.

### 5.12.9 Procedimiento para reproducir las pruebas

1. Clonar el repositorio y comprobar versiones de Node.js y npm según 5.13.
2. Instalar dependencias con `npm ci` por separado en `backend/` y `frontend/`.
3. Preparar la base de datos de desarrollo con `db:setup` únicamente si se acepta la recreación de las tablas; de lo contrario, seguir el procedimiento no destructivo de migraciones.
4. Desde `backend/`, ejecutar `npm test` para las unitarias.
5. Ejecutar `npm run db:deploy` sobre la base temporal para aplicar complementos y migraciones; después, `npm run test:e2e` para la integración. Confirmar que el puerto `55432` esté libre y que la configuración de sincronización se utilice exclusivamente en el entorno de pruebas.
6. Desde `frontend/`, ejecutar `ng test --watch=false` para las unitarias de interfaz.
7. Compilar cada aplicación con `npm run build` desde su respectiva carpeta.
8. Para la revisión de navegador, iniciar backend y frontend, abrir `http://localhost:4200` y ejecutar los recorridos CP-25 a CP-30 con las cuentas demo, sin documentar contraseñas.
9. Para verificar un servicio desplegado autorizado, ejecutar el smoke con `SMOKE_BASE_URL=<URL_API>` y conservar la salida en la carpeta de evidencias. No incluir tokens ni secretos.
10. Registrar fecha, commit, entorno, comandos, resultados y cualquier desviación. No reutilizar cifras históricas como si fueran de una nueva ejecución.

## 5.13 Instalación y ejecución

### 5.13.1 Requisitos de hardware y software

El proyecto es una aplicación web cliente-servidor. La instalación local requiere los siguientes componentes de software:

| Requisito | Versión mínima o recomendada | Uso |
|---|---|---|
| Node.js | 22 o superior | Ejecución de NestJS, Angular, scripts y herramientas. |
| npm | 10 o superior | Instalación reproducible de dependencias con `npm ci`. |
| PostgreSQL | 14 o superior | Persistencia relacional; compatible con desarrollo y pruebas. |
| Git | Versión reciente | Clonado del repositorio y control de versiones. |
| Navegador moderno | Versión vigente de Chrome, Firefox o Edge | Interfaz, pruebas funcionales y revisión manual. |
| PowerShell | Windows, para scripts `.ps1` | Ejecución de `predefensa.ps1` y `tunnel.ps1`. |

El README no fija mínimos de CPU, memoria o almacenamiento ni exige Docker; por tanto, no se inventan requisitos cuantitativos de hardware. Se recomienda disponer de recursos suficientes para instalar dos conjuntos de dependencias JavaScript, compilar Angular y levantar PostgreSQL local. Los e2e pueden requerir el puerto `55432` disponible para PostgreSQL temporal.

### 5.13.2 Estructura y clonado del repositorio

El repositorio oficial es `https://github.com/armreyes-ucb/arreglalo-ya`. Para obtener una copia local:

```bash
git clone https://github.com/armreyes-ucb/arreglalo-ya.git
cd arreglalo-ya
```

La estructura relevante para instalación y operación es la siguiente:

| Ruta | Contenido / responsabilidad |
|---|---|
| `backend/` | API REST NestJS, reglas de negocio, configuración, pruebas e2e y scripts de base de datos. |
| `backend/src/` | Módulos, controladores, servicios, entidades y migraciones TypeORM. |
| `backend/test/` | Pruebas de integración/e2e de API. |
| `backend/.env.example` | Plantilla comentada de configuración del backend, sin valores secretos reales. |
| `frontend/` | Aplicación Angular de una sola página para los cuatro roles. |
| `frontend/src/app/core/api.ts` | Configuración de URL de API en desarrollo según README. |
| `frontend/src/environments/` | Configuración de entorno local y de producción. |
| `frontend/.env.example` | Referencia de variables; Angular no carga `.env` por sí solo. |
| `db/schema.sql` | Esquema base reproducible. |
| `db/seed.sql` | Datos de demostración idempotentes. |
| `db/migrations/` | Migraciones PostgreSQL numeradas. |
| `backend/database/` y `backend/sql/` | Scripts complementarios de esquema. |
| `scripts/` | Auxiliares PowerShell para predefensa y túnel. |
| `docs/` | Manuales de instalación, despliegue, auditoría y pruebas. |
| `render.yaml` | Blueprint de despliegue de API en Render. |

La instalación de dependencias se hace de manera independiente en backend y frontend, respetando los lockfiles:

```bash
cd backend
npm ci
cd ../frontend
npm ci
```

En PowerShell los comandos `cd` anteriores son equivalentes. No se deben copiar archivos `.env` al control de versiones; el repositorio contiene plantillas para que cada entorno genere su configuración privada.

### 5.13.3 Variables de entorno del backend

Crear `backend/.env` a partir de `backend/.env.example` y completar valores locales. Los ejemplos siguientes son marcadores ilustrativos y no contienen credenciales funcionales.

| Variable | Obligatoria | Ejemplo seguro | Descripción |
|---|---|---|---|
| `DB_HOST` | Sí, si no se usa URL | `localhost` | Host del servidor PostgreSQL. |
| `DB_PORT` | Sí, si no se usa URL | `5432` | Puerto PostgreSQL local. |
| `DB_USERNAME` | Sí, si no se usa URL | `<usuario_local>` | Usuario de base de datos. |
| `DB_PASSWORD` | Sí, si no se usa URL | `<contraseña_local_no_publicar>` | Credencial local; nunca incluirla en documentación pública. |
| `DB_DATABASE` | Sí, si no se usa URL | `arreglalo_ya_db` | Nombre de base de datos. |
| `DATABASE_URL` | Producción o conexión por URL | `<URL_POSTGRESQL_PRIVADA>` | Cadena de conexión; secreto, no debe imprimirse ni versionarse. Tiene prioridad sobre los parámetros `DB_*`. |
| `DB_SSL` | Según proveedor | `false` local / `true` Neon | Activa SSL para la base. |
| `DB_SSL_REJECT_UNAUTHORIZED` | No | `true` | Verificación del certificado; mantener `true` salvo exigencia documentada del proveedor. |
| `JWT_SECRET` | Sí | `<secreto_aleatorio_local_de_32_caracteres_o_mas>` | Firma de tokens; en producción se exige longitud mínima de 32 caracteres. |
| `JWT_EXPIRES_IN` | No | `7d` | Vigencia del token; predeterminado documentado de siete días. |
| `PORT` | No | `3000` | Puerto HTTP del backend. |
| `NODE_ENV` | No | `development` | Entorno de ejecución (`development`, `demo` o `production`). |
| `CORS_ORIGIN` | Recomendable | `http://localhost:4200` | Origen permitido; separar varios orígenes con comas. |
| `OTP_MOSTRAR_CODIGO` | No | `true` solo local | Permite mostrar OTP en desarrollo; no habilitar en producción. |
| `CUENTA_BANCARIA_KEY` | No | `<clave_aleatoria_privada>` | Cifrado de datos bancarios; si falta, la aplicación deriva la clave de `JWT_SECRET`. |
| `STORAGE_DRIVER` | No | `local` | Driver de archivos: `local` o `cloudinary`. |
| `CLOUDINARY_CLOUD_NAME` | En producción Cloudinary | `<cloud_name>` | Identificador de la cuenta Cloudinary; no es una contraseña, pero se configura por entorno. |
| `CLOUDINARY_API_KEY` | En producción Cloudinary | `<api_key>` | Credencial de Cloudinary; tratar como dato sensible. |
| `CLOUDINARY_API_SECRET` | En producción Cloudinary | `<api_secret_privado>` | Secreto de Cloudinary; solo en el panel seguro del hosting. |
| `UPLOADS_DIR` | No | `./storage/uploads` | Directorio local de cargas. |
| `DOCUMENTOS_DIR` | No | `./storage/private/documentos` | Directorio local para documentos privados. |
| `CONFIGURACION_ARCHIVO` | No | `./storage/configuracion.json` | Archivo JSON local de configuración de plataforma. |
| `OBSERVE_APP_KEY` | No | `<clave_opcional>` | Clave opcional de telemetría NestJS Observe. |
| `OBSERVE_APP_SECRET` | No | `<secreto_opcional>` | Secreto opcional de telemetría; no publicar. |
| `SEED_DEMO` | No | `false` | Permite solicitar la carga de datos demo en `db:deploy` sobre una base existente. |

Para producción, `DATABASE_URL`, `JWT_SECRET`, `CUENTA_BANCARIA_KEY` y credenciales de Cloudinary se establecen en el panel del proveedor. Nunca se deben escribir aquí valores reales, ni compartir una URL que incluya usuario o contraseña.

### 5.13.4 Configuración del frontend

Angular no interpreta automáticamente archivos `.env`. En desarrollo, el README identifica `frontend/src/app/core/api.ts` como punto de configuración de la URL de API, con valor local `http://localhost:3000`. Para el build de producción, `frontend/src/environments/environment.prod.ts` define `apiUrl` y `angular.json` selecciona dicho archivo en configuración `production`.

| Variable / configuración | Obligatoria | Ejemplo seguro | Descripción |
|---|---|---|---|
| `API_URL` / `apiUrl` | Sí para conectar al backend | `http://localhost:3000` | URL base de API para desarrollo local. |
| `environment.prod.ts: apiUrl` | Sí en build de producción | `https://<api-publica>` | URL HTTPS de Render o del servidor elegido. |
| `frontend/.env.example` | No se carga automáticamente | `<documentación_de_variables>` | Archivo de referencia; no es una fuente de configuración nativa de Angular. |

La URL de API no debe contener credenciales. Tras cambiarla, se debe compilar o reiniciar el servidor de desarrollo y verificar en las herramientas de red del navegador que las peticiones apuntan al host correcto.

### 5.13.5 Preparación de PostgreSQL

Instalar y arrancar PostgreSQL 14 o superior. Para el desarrollo local se puede utilizar la cuenta administradora local o crear un usuario con permisos limitados para la base del proyecto. Los valores concretos de contraseña dependen del equipo y deben permanecer en `.env` fuera del repositorio.

Ejemplo de preparación con herramientas PostgreSQL disponibles en `PATH`:

```bash
createdb -h localhost -U <usuario_administrador> arreglalo_ya_db
```

Si se requiere crear un usuario separado, hacerlo mediante una sesión administrativa de PostgreSQL y asignarle únicamente los permisos necesarios sobre la base. No se incluye una contraseña real ni un comando con una cadena de conexión. Si `createdb` o `psql` no están en `PATH` en Windows, invocar el ejecutable desde el directorio `bin` de la instalación PostgreSQL.

El esquema base utiliza tipos y extensiones PostgreSQL según `db/schema.sql`. Si la ejecución solicita `uuid-ossp` y el usuario de aplicación no tiene permiso para crear extensiones, un administrador debe habilitarla una vez en esa base. La necesidad y el nombre deben confirmarse contra el SQL del commit que se instale; no se debe conceder privilegio de superusuario permanente al usuario de aplicación como solución general.

Hay dos rutas de preparación y una ruta para actualizar sin pérdida:

#### Ruta A: `db:setup`, recreación de entorno demo

Desde `backend/`, con `.env` local configurado:

```bash
npm run db:setup
```

Este comando es **destructivo**. Aplica `db/schema.sql`, que elimina y recrea las tablas del proyecto, y después carga `db/seed.sql`. Debe reservarse para una base local desechable o para una instalación limpia cuyo contenido pueda borrarse. No debe ejecutarse sobre Neon, producción ni una base con información que se quiera conservar. El README especifica la creación de la base si no existe y la reconstrucción del conjunto base de 16 tablas; los módulos posteriores incorporan tablas complementarias.

#### Ruta B: ejecución manual de esquema y seed

Para controlar cada paso desde la raíz del repositorio:

```bash
psql -h localhost -U <usuario> -d arreglalo_ya_db -f db/schema.sql
psql -h localhost -U <usuario> -d arreglalo_ya_db -f db/seed.sql
```

Esta ruta también ejecuta un esquema que reconstruye las tablas del proyecto; no es una alternativa no destructiva. Se debe revisar el contenido de `schema.sql` antes de correrlo y utilizar una base vacía o descartable. El seed debe aplicarse después del esquema.

#### Ruta C: `db:deploy`, actualización preservando datos

Para desplegar complementos y migraciones sin borrar datos existentes:

```bash
cd backend
npm run db:deploy
```

La secuencia documentada aplica el esquema base solo cuando no existe `public.usuario`, scripts SQL complementarios, migraciones PostgreSQL numeradas, migración TypeORM de cobertura y seed únicamente cuando no hay usuarios o se configura `SEED_DEMO=true`. Es la ruta indicada para una base persistente. No se debe sustituir por `db:setup`.

### 5.13.6 Migraciones, orden e idempotencia

`db/schema.sql` representa la línea base del modelo. Los cambios posteriores se registran como migraciones numeradas en `db/migrations/`; los cambios TypeORM se mantienen en `backend/src/database/migrations/` y se registran en la tabla técnica de migraciones. El responsable de las migraciones SQL es Adrián Méndez; los cambios se coordinan con los integrantes responsables de módulos y despliegue.

En una base nueva, `db:deploy` sigue este orden:

1. `db/schema.sql`, solo si no existe la tabla base `public.usuario`.
2. `backend/database/2026-11-clientes-conflictivos.sql`.
3. `backend/database/alertas-sin-ofertas.sql`.
4. `backend/sql/devoluciones-parciales.sql`.
5. Archivos `db/migrations/NNN-*.sql` en orden numerado.
6. Migración TypeORM `CoberturaGeografica1795747200000`.
7. `db/seed.sql` únicamente cuando la base no tiene usuarios, salvo activación explícita de `SEED_DEMO=true`.

El comando está documentado como idempotente: puede repetirse sin duplicar filas ni recrear configuración. Esa propiedad no autoriza a ejecutar los scripts manuales destructivos repetidamente sobre datos valiosos. Antes de introducir una migración se debe asignar número, revisar el orden, probar en base desechable, documentar efectos y coordinar el despliegue. La reversión documentada para la migración de cobertura se realiza desde `backend/` con `npm run migration:revert`, usando la configuración correcta de base.

### 5.13.7 Seed y cuentas de demostración

`db/seed.sql` es idempotente y carga datos de demostración para poder validar flujos sin crear registros a mano. La base demo descrita contiene cuatro usuarios, uno por rol; tres zonas; un perfil de trabajador verificado de nivel 2; tres solicitudes en estados publicada, con ofertas y finalizada; una oferta; historial de estados; un pago con transferencia completada y una calificación de cinco estrellas.

| Rol | Teléfono demo | Uso |
|---|---|---|
| Cliente | `7225028655` | Publicar solicitudes, elegir ofertas, registrar pagos y calificar. |
| Trabajador | `7154344274` | Consultar trabajos, ofertar, completar trabajos y revisar reputación. |
| Supervisor | `7302147771` | Revisar verificaciones, reclamos, sanciones y devoluciones. |
| Superadministrador | `7854100849` | Gestionar supervisores, zonas, configuración y reportes. |

No se incluye ni reproduce contraseña en esta guía. La contraseña de las cuentas demo se comparte únicamente por canal privado del equipo. El entorno de prueba puede permitir sobreescribir teléfonos y credenciales e2e mediante variables de entorno; no deben escribirse valores sensibles en salidas o evidencias.

### 5.13.8 Inicio de backend y frontend

Con PostgreSQL preparado, variables locales configuradas y dependencias instaladas, iniciar el backend:

```bash
cd backend
npm ci
npm run start:dev
```

El backend escucha por defecto en `http://localhost:3000`; el puerto puede modificarse mediante `PORT`. En otra terminal iniciar Angular:

```bash
cd frontend
npm ci
npm start
```

El frontend se sirve por defecto en `http://localhost:4200`. El backend debe estar iniciado antes de utilizar las funciones que consumen API. `CORS_ORIGIN` del servidor debe permitir el origen de Angular, habitualmente `http://localhost:4200`.

### 5.13.9 Verificación de funcionamiento

La comprobación inicial debe seguir este orden:

1. Consultar `GET http://localhost:3000/health`. Se espera una respuesta saludable con estado del servicio y `checks.database` indicando conexión disponible. Si la base no responde, el endpoint debe reflejar indisponibilidad en lugar de ocultarla.
2. Abrir `http://localhost:4200` y confirmar que carga la aplicación sin errores de consola o de red.
3. Iniciar sesión con una cuenta demo autorizada, cuya contraseña se obtiene por canal privado del equipo; comprobar que la navegación corresponde al rol.
4. Ejecutar las pruebas unitarias, e2e y builds según 5.12.
5. Para un despliegue accesible, establecer `SMOKE_BASE_URL=<URL_API>` y ejecutar `npm run smoke:deploy` desde `backend/`. El smoke comprueba salud, login de los cuatro roles y una lectura autorizada por rol; no imprime tokens.
6. Guardar la salida del smoke en `docs/evidencias/smoke-produccion.txt` solo cuando se trate de la evidencia correspondiente y se haya verificado que no contiene secretos.

### 5.13.10 Despliegue en Vercel, Render, Neon y Cloudinary

La arquitectura documentada utiliza Vercel para Angular, Render para NestJS, Neon para PostgreSQL con SSL y Cloudinary para archivos. Los proveedores pueden cambiar; los pasos siguientes describen la configuración verificada en la documentación del proyecto, no certifican que cualquier despliegue futuro se encuentre activo.

#### Base de datos Neon

1. Crear un proyecto PostgreSQL en Neon y obtener sus parámetros de conexión desde el panel privado.
2. En Render configurar `DATABASE_URL` como secreto, `DB_SSL=true` y `DB_SSL_REJECT_UNAUTHORIZED=true`.
3. Desde un entorno autorizado ejecutar `npm run db:deploy` con acceso a la base, nunca `db:setup`.
4. Confirmar aplicación de migraciones y comprobar `GET /health` con `checks.database=up`.
5. Evitar pegar la cadena de conexión en documentación, capturas, terminales compartidas o repositorio.

#### API NestJS en Render

1. Importar el repositorio o definir un Blueprint usando `render.yaml`.
2. Seleccionar `backend` como directorio raíz.
3. Definir build `npm ci && npm run build` y start `node dist/main.js`.
4. Configurar `/health` como health check.
5. Establecer `NODE_ENV=production`, `DATABASE_URL`, `DB_SSL=true`, `DB_SSL_REJECT_UNAUTHORIZED=true`, un `JWT_SECRET` aleatorio de al menos 32 caracteres, `JWT_EXPIRES_IN=7d`, `CUENTA_BANCARIA_KEY` generada, `CORS_ORIGIN` con el dominio exacto del frontend, `STORAGE_DRIVER=cloudinary`, credenciales Cloudinary y `OTP_MOSTRAR_CODIGO=false`.
6. Guardar los secretos únicamente en el panel seguro de Render. Verificar health por HTTPS y ejecutar smoke de roles.

#### Interfaz Angular en Vercel

1. Importar el repositorio y fijar `frontend` como directorio raíz.
2. Seleccionar Angular, `npm run build` como comando de build y `dist/frontend/browser` como salida.
3. Confirmar que `frontend/vercel.json` preserva rutas SPA mediante rewrite a `index.html`.
4. Configurar `frontend/src/environments/environment.prod.ts` con `apiUrl: 'https://<API_PUBLICA>'` antes del build de producción.
5. Desplegar y abrir una ruta interna directa para comprobar que el rewrite funciona.
6. Actualizar `CORS_ORIGIN` en Render al dominio final exacto de Vercel, sin barra final.
7. Verificar preflight CORS y login desde el navegador.

#### Archivos en Cloudinary

1. Crear la cuenta y configurar Cloud Name, API Key y API Secret exclusivamente en Render.
2. Seleccionar `STORAGE_DRIVER=cloudinary` en producción.
3. Validar carga de imagen y acceso a documentos privados a través del endpoint autorizado.
4. Las imágenes de solicitudes pueden utilizar URL pública; los documentos de verificación se almacenan como privados y se entregan mediante URL firmada de 300 segundos.
5. En desarrollo local se mantiene `STORAGE_DRIVER=local`; los archivos privados se guardan fuera del control de versiones.

El smoke de producción se ejecuta desde `backend/` con `SMOKE_BASE_URL=<URL_API> npm run smoke:deploy`. Su salida comprueba health y los cuatro roles. La guía también documenta `npm run smoke:deploy | Tee-Object -FilePath ../docs/evidencias/smoke-produccion.txt` en PowerShell para conservar el registro. Revisar la salida antes de publicarla.

### 5.13.11 Scripts auxiliares

` scripts/predefensa.ps1` (sin espacio inicial en la ruta real: `scripts/predefensa.ps1`) prepara la verificación previa a una demostración: despierta o consulta la API de Render y ejecuta el smoke de cuatro roles usando la URL proporcionada mediante `-BaseUrl`. Ejemplo:

```powershell
.\scripts\predefensa.ps1 -BaseUrl https://<servicio>.onrender.com
```

` scripts/tunnel.ps1` (ruta real `scripts/tunnel.ps1`) expone temporalmente el backend local por medio de `cloudflared`, dirigido al puerto 3000 por defecto. Requiere instalar `cloudflared`; ejemplo:

```powershell
.\scripts\tunnel.ps1 -Port 3000
```

El túnel emite una URL temporal `https://<identificador>.trycloudflare.com`. Es un respaldo para demostración o redes con restricciones, no una configuración permanente ni sustituto de HTTPS, CORS y despliegue formal. Si se cambia temporalmente la URL de API para la demo, restaurar la configuración después.

### 5.13.12 Problemas frecuentes y resolución

| Síntoma | Causa probable | Acción recomendada |
|---|---|---|
| `ECONNREFUSED` a PostgreSQL | Servicio detenido, host o puerto incorrectos | Iniciar PostgreSQL y verificar `DB_HOST` y `DB_PORT`. |
| Puerto 5432 ocupado | Otra instancia de PostgreSQL escucha en el puerto | Identificar la instancia; ajustar `DB_PORT` y configuración local de forma coherente, sin detener un servicio ajeno sin autorización. |
| Puerto 55432 ocupado en e2e | PostgreSQL temporal de pruebas no puede iniciar | Cerrar la instancia temporal anterior o identificar el proceso que ocupa el puerto; no apuntar los e2e a producción. |
| `password authentication failed` | Usuario o clave incorrectos | Revisar `DB_USERNAME`/`DB_PASSWORD` en `backend/.env` y permisos de la base. No compartir el valor. |
| Base `arreglalo_ya_db` inexistente | No se creó la base o se configuró nombre distinto | Crear la base o corregir `DB_DATABASE`; ejecutar setup solo si se acepta su carácter destructivo. |
| Error de conexión SSL a Neon | SSL desactivado o certificado no verificado | Confirmar `DB_SSL=true` y `DB_SSL_REJECT_UNAUTHORIZED=true`; no reducir verificación salvo indicación del proveedor. |
| CORS bloquea peticiones | Origen local o de Vercel ausente de `CORS_ORIGIN` | Añadir el origen exacto, protocolo incluido y sin barra final; reiniciar o redesplegar API. |
| Login demo devuelve 401 | Seed ausente, clave incorrecta o cuenta bloqueada | Confirmar seed y teléfono; credencial por canal privado. Tras cinco intentos, el bloqueo documentado dura 15 minutos. No reinicializar una base persistente para resolverlo. |
| Error de extensión `uuid-ossp` | Usuario carece de permisos para crear extensión | Solicitar habilitación una vez a un administrador en la base correspondiente. |
| Fallo por tipos en seed, por ejemplo `text[]` | `seed.sql` antiguo o no compatible | Usar los archivos del mismo commit que el backend; recrear solo una base desechable si procede. |
| Frontend no conecta con API | URL en `api.ts` o entorno de producción incorrecto | Revisar `API_URL`/`apiUrl`, protocolo y puerto; inspeccionar Network del navegador. |
| Rutas Angular dan 404 al recargar en hosting | Falta rewrite SPA | Confirmar `frontend/vercel.json` y configuración de salida/rutas. |
| `ng test` queda esperando interacción | Modo watch | Usar `ng test --watch=false` o `CI=true npm test`. |
| Scripts de instalación npm se bloquean | Política de scripts de paquetes | Revisar la solicitud de npm y aprobar explícitamente los paquetes requeridos; no desactivar controles globales sin evaluación. |
| `db:deploy` no carga datos demo en base ya poblada | El seed se omite si hay usuarios | Comportamiento intencional; establecer `SEED_DEMO=true` solo en un entorno apropiado, tras evaluar duplicados y datos existentes. |
| `db:setup` borra datos | El esquema base elimina y recrea tablas | No ejecutarlo sobre información valiosa; restaurar desde respaldo si se actuó por error y existe una copia válida. |
| Render responde lentamente | Plan gratuito puede dormir | Ejecutar `predefensa.ps1` con antelación y comprobar health antes de la demo. |
| Archivos no se guardan localmente | Driver/directorio de almacenamiento incorrecto | Revisar `STORAGE_DRIVER`, `UPLOADS_DIR`, `DOCUMENTOS_DIR` y permisos de escritura; para producción validar Cloudinary. |

### 5.13.13 Checklist de instalación limpia y criterio de éxito

- [ ] Repositorio clonado desde la URL oficial y commit de trabajo registrado.
- [ ] Node.js 22 o superior, npm 10 o superior, PostgreSQL 14 o superior y Git disponibles.
- [ ] Dependencias instaladas con `npm ci` en `backend/` y `frontend/`.
- [ ] Archivo `backend/.env` creado localmente a partir de `.env.example`, sin secretos añadidos al repositorio.
- [ ] Base PostgreSQL creada y permisos comprobados.
- [ ] Elegida explícitamente una ruta de base: setup destructivo sobre base desechable, SQL manual sobre base vacía, o `db:deploy` para migraciones sin pérdida.
- [ ] Migraciones ejecutadas en orden; seed cargado según las condiciones documentadas.
- [ ] API inicia en `http://localhost:3000` y `/health` informa estado saludable y base disponible.
- [ ] Frontend inicia en `http://localhost:4200` y consume la URL correcta de API.
- [ ] Login demo verificado con credencial obtenida por canal privado y rol esperado.
- [ ] Suites y builds se ejecutan y sus resultados quedan asociados a fecha y commit.
- [ ] Si hay despliegue, SSL, CORS, variables secretas, almacenamiento y smoke se validan desde el entorno correspondiente.
- [ ] Evidencias se guardan bajo las rutas documentadas, sin contraseñas, tokens, cadenas de conexión ni datos sensibles.

Se considera exitosa una instalación local cuando la base queda accesible, `GET /health` confirma la conexión, ambos procesos arrancan en sus puertos previstos, el navegador carga y un acceso autenticado autorizado puede consultar datos de la API. Para declarar además una instalación validada integralmente, deben aprobarse las suites ejecutadas y consignarse el commit, sin extrapolar resultados históricos. En producción, el criterio adicional comprende health HTTP 200 con base `up`, CORS del dominio esperado y smoke de los cuatro roles; estos controles deben repetirse en la fecha del despliegue que se pretenda certificar.

<div style="page-break-after: always;"></div>

## 5.14 Gestión del proyecto

### 5.14.1 Organización del equipo

Arréglalo Ya se desarrolló por un equipo de cinco integrantes de la asignatura Sistemas de Información de la Universidad Católica Boliviana «San Pablo», sede Cochabamba. La organización combinó responsabilidades principales con colaboración transversal: la asignación de un módulo identifica a quien impulsó su implementación o documentación, pero no implica autoría exclusiva de cada componente que interactúa con él.

| Integrante | Rol principal | Responsabilidades | Módulos y artefactos a cargo |
|---|---|---|---|
| Armando Reyes Vallejos | Arquitectura, reputación y coordinación/QA | Definir y mantener criterios de arquitectura; desarrollar el resumen de reputación; coordinar iteraciones y registrar verificaciones; contribuir a auditoría, matriz y pruebas e2e. | API de calificaciones y reputación; integración de su resumen en la experiencia del trabajador; `docs/auditoria-funcionalidad.md`; `docs/matriz-pruebas.md`; suite `backend/test/`; documentos técnicos de consolidación. |
| Samuel Nostas | Autenticación y OTP | Implementar el ciclo de verificación del registro, sus reglas de expiración e intentos, controles de visibilidad por entorno, pruebas y guía técnica. | `backend/src/auth/`; registro en dos pasos en el frontend; pruebas de autenticación; `docs/otp-robusta/`. |
| Sebastián Mejía | Pagos y transferencia al trabajador | Modelar la transferencia, estados y transiciones; asegurar idempotencia, trazabilidad y control de acceso; integrar los estados en seguimiento y probar compatibilidad. | `backend/src/pagos/`; integración con cancelaciones en solicitudes; modelos y servicios de pagos del frontend; pantalla de seguimiento; documentación de transferencia. |
| Adrián Méndez | Base de datos y documentación de negocio | Mantener la definición reproducible de datos, datos de demostración, instrucciones de instalación y documentación de negocio/requisitos; coordinar cambios de esquema. | `db/schema.sql`, `db/seed.sql`, `db/migrations/README.md`, `.env.example`, README raíz y `docs/5.5`, `docs/5.6`, `docs/5.8`. |
| Luis Claros | Despliegue, almacenamiento y operación | Integrar alojamiento del frontend/API, configuración PostgreSQL administrada, salud, almacenamiento de archivos, scripts de despliegue y evidencias operativas. | `StorageService`, configuración Vercel/Render/Neon/Cloudinary, `render.yaml`, `GET /health`, `db:deploy`, scripts smoke y predefensa, guía de despliegue. |

### 5.14.2 Metodología y criterios de trabajo

El trabajo se organizó incrementalmente en cuatro sprints registrados. La secuencia permitió comenzar por la base funcional y avanzar mediante incrementos de autenticación, negocio, pagos, calidad y despliegue, en vez de postergar la integración hasta el final. La evidencia disponible identifica cuatro periodos y las horas históricas de Armando, así como historias asociadas a su registro; no conserva un calendario completo de fechas de inicio y cierre de cada sprint. Por ello, no se atribuyen fechas de calendario no verificadas.

El cambio se aisló en ramas por funcionalidad y se integró mediante pull request (PR), con revisión antes de la incorporación a `main`. La secuencia histórica verificada incluye PR #1–#5 como integración inicial de `dev`, PR #6–#11 para capacidades y entregables individuales, PR #12 para integrar `dev` en `main` (`53c4e59`, 10-dic-2026) y PR #13–#16 para correcciones y documentación de aceptación en producción. El PR obligatorio reduce el riesgo de sobrescribir trabajo concurrente, conserva el vínculo entre requisito, implementación y evidencia, y crea un punto explícito para discutir contratos compartidos. La revisión debe considerar tanto el cambio local como su compatibilidad con las ramas y módulos concurrentes.

| Práctica | Aplicación | Justificación |
|---|---|---|
| Desarrollo incremental por sprint | Entregar capacidades acotadas y verificables en iteraciones; registrar alcance y resultados del periodo. | Hace visibles bloqueos tempranos y permite obtener retroalimentación antes de acumular cambios difíciles de integrar. |
| Rama por funcionalidad | Crear una rama `feature/<integrante>-<tema>` desde una base explícita. | Aísla cambios, facilita comparar el diff y permite que varias personas trabajen simultáneamente. |
| PR obligatorio para integrar | Abrir PR dirigido a `main`, describir alcance, base, pruebas y riesgos. | Proporciona trazabilidad y una instancia verificable de revisión; evita integrar trabajo sin contexto. |
| Revisión y verificación | Revisar contratos, migraciones, autorización, pruebas y builds pertinentes. | Los módulos comparten entidades, servicios y configuración; una revisión funcional previene regresiones transversales. |
| Integración controlada | Resolver conflictos en la rama, actualizarla desde la base acordada y fusionar solo tras revisión. | Mantiene `main` como referencia integrada y limita que una resolución local silenciosa se pierda. |

### 5.14.3 Planificación por sprints

La tabla sintetiza el registro histórico disponible. Las horas son de Armando Reyes exclusivamente, distribuidas por el registro entre backend/base de datos y frontend/QA; **no representan la dedicación total del equipo**, que no está cuantificada en la evidencia consultada. Las historias HU02, HU04, HU10, HU13 (parte 2) y HU21 se relacionan con ese registro; la fuente las asocia al conjunto de sprints y no ofrece una asignación inequívoca de cada historia a una iteración. El calendario exacto de los cuatro periodos queda pendiente de evidencia.

| Sprint | Objetivo de iteración | Entregables representativos | Periodo/fechas | Historias abordadas en el registro | Horas de Armando: backend/BD | Horas de Armando: frontend/QA | Total de Armando |
|---|---|---|---|---|---:|---:|---:|
| 1 | Establecer cimientos de datos y cuenta/roles, y validar el primer flujo. | Modelo SQL inicial, cuenta y cambio de rol, base de verificación inicial. | Sprint 1; fechas de inicio y cierre pendientes de evidencia. | Registro global: HU02, HU04, HU10, HU13 (parte 2), HU21; asignación individual por sprint no documentada. | 4,5 | 3,5 | 8 |
| 2 | Completar perfiles y capacidades de publicación/consulta. | Perfil público y avances de solicitudes urgentes; integración frontend/backend. | Sprint 2; fechas de inicio y cierre pendientes de evidencia. | Mismas historias en el registro acumulado; desglose por sprint pendiente de evidencia. | 4 | 5,5 | 9,5 |
| 3 | Avanzar contratación, selección, pago inicial y controles del servicio. | Selección de ofertas, pago inicial QR y QA de flujos asociados. | Sprint 3; fechas de inicio y cierre pendientes de evidencia. | Mismas historias en el registro acumulado; desglose por sprint pendiente de evidencia. | 5,5 | 6 | 11,5 |
| 4 | Consolidar controles, pruebas y estabilidad de la entrega. | Suspensiones, gestión de clientes conflictivos y tareas de verificación. | Sprint 4; fechas de inicio y cierre pendientes de evidencia. | Mismas historias en el registro acumulado; desglose por sprint pendiente de evidencia. | 4 | 4 | 8 |
| **Total histórico de Armando** | — | — | Cuatro sprints registrados; calendario exacto no disponible. | HU02, HU04, HU10, HU13 (parte 2), HU21. | **18** | **19** | **37** |

La distribución por sprint de los temas de la columna «entregables representativos» es una síntesis de planificación, no una atribución de autoría exclusiva ni una reconstrucción de fechas. Para obtener cronología más precisa se requerirían el tablero de planificación o actas con fechas y asignaciones. Las 37 horas documentan el aporte histórico individual de Armando, no un total agregado de horas del equipo.

### 5.14.4 Desglose representativo de tareas

La estimación se incluye solo cuando existe un dato verificable. Las fuentes entregadas describen horas agregadas por sprint para Armando, pero no una estimación por tarea para los cinco integrantes; por tanto, no se fabrican horas individuales. El estado refleja lo acreditado en el snapshot documental: «documentado» no equivale a afirmar que una rama pendiente se fusionó.

| Tarea | Responsable principal | Estimación | Estado según evidencia |
|---|---|---|---|
| Definir estructura modular y contratos de integración | Armando Reyes, con revisión del equipo | Pendiente de evidencia por tarea | Criterios arquitectónicos documentados; no hay estimación granular disponible. |
| Implementar `GET /calificaciones/mi-resumen` y conectarlo con reputación | Armando Reyes | Pendiente de evidencia por tarea | PR #6, commit `c5b2c89`, fusionado en `8256a4b` el 7-dic-2026; el alcance individual es el endpoint y cambios asociados, no todo el módulo. |
| Preparar matriz de casos y auditoría funcional | Armando Reyes, con aportes de QA | Pendiente de evidencia por tarea | PR #7, commit `7e2e894`, fusionado en `625facc` el 7-dic-2026; resultados de pruebas se atribuyen al snapshot probado. |
| Construir OTP con vigencia, reintentos e invalidación | Samuel Nostas | Pendiente de evidencia por tarea | PR #8 fusionado en `f3eb78c`; commits `4556dd0` y `9a6d5ea`; la guía que lo llama pendiente corresponde a un snapshot anterior. |
| Implementar flujo de transferencia y presentación de estados | Sebastián Mejía | Pendiente de evidencia por tarea | PR #9 fusionado en `65173a1`; commits `51446bc` (implementación) y `8aa6354` (docs 5.10/5.12). |
| Crear esquema reproducible y seed idempotente | Adrián Méndez | Pendiente de evidencia por tarea | PR #10 fusionado en `eaaeee1`; commits `600d12f`, `402d374`, `f4a5f8a`, `b435196`, `bb6b7bc`. |
| Preparar guía, variables de ejemplo y documentación de negocio | Adrián Méndez | Pendiente de evidencia por tarea | README y documentos 5.5, 5.6 y 5.8 atribuidos en el registro; PR #10. |
| Implementar almacenamiento local/Cloudinary y acceso privado | Luis Claros | Pendiente de evidencia por tarea | PR #11 identificado como fusionado en `b8d5cc2`; commits y pruebas detallados en 5.15. |
| Configurar salud, SSL, Render/Vercel y automatización de despliegue | Luis Claros | Pendiente de evidencia por tarea | Parte del PR #11; la evidencia acredita salud 200 en una verificación concreta, no despliegue del commit de referencia actual. |
| Revisar migraciones y compatibilidad del esquema | Adrián Méndez, coordinado con Sebastián y Luis | Pendiente de evidencia por tarea | Acuerdo de coordinación documentado; la transferencia de Sebastián declara que no añadió tablas ni columnas. |
| Ejecutar pruebas de regresión y builds | Responsables de cada módulo; coordinación QA de Armando | Pendiente de evidencia por tarea | Resultados históricos fechados en matriz y documentos; cada cifra debe conservar su commit base. |

### 5.14.5 Estrategia de ramas e integración

La convención acordada para ramas funcionales es `feature/<integrante>-<tema>`, usando nombres legibles y evitando incluir credenciales o información sensible. La rama se crea desde una base conocida (por ejemplo, `main` en un commit identificado); no se debe confundir «rama creada desde una base» con «rama fusionada en main».

| Elemento | Regla de trabajo |
|---|---|
| Convención | `feature/<integrante>-<tema>`; nombres observados: `feature/samuel-nostas-otp`, `feature/sebastian-mejia-transferencia`, `feature/adrian-mendez-bd-readme` y `feature/luis-claros-deploy-storage`. |
| Base | Registrar la rama base y el SHA de partida en la descripción o documentación del cambio; actualizar la rama con la base acordada antes de completar el PR. |
| Alcance | Mantener cada rama centrada en una capacidad coherente. Si un cambio requiere contrato o esquema de otra rama, coordinar orden de integración y dependencias. |
| PR | Abrir PR hacia `main` con resumen, motivación, cambios, pruebas, capturas/evidencia, riesgos y migraciones. No declarar aprobado o fusionado sin estado verificable. |
| Merge | Tras revisión y checks aplicables, resolver conflictos, volver a ejecutar verificaciones y efectuar el merge según autorización del equipo. Registrar SHA de merge cuando exista. |

Ejemplos concretos: Samuel trabajó en `feature/samuel-nostas-otp`, apoyada en `625facc` y fusionada mediante PR #8 en `f3eb78c`; Sebastián trabajó en `feature/sebastian-mejia-transferencia`, apoyada en `f3eb78c` y fusionada mediante PR #9 en `65173a1`; Adrián registró `feature/adrian-mendez-bd-readme`, integrada mediante PR #10 en `eaaeee1`; Luis registró `feature/luis-claros-deploy-storage`, integrada mediante PR #11 en `b8d5cc2`. Los PR #6–#11 están fusionados según el historial local verificado. La documentación de módulo de Samuel que dice «PR pendiente» corresponde a un snapshot anterior, no al estado histórico posterior confirmado.

### 5.14.6 Flujo de PR, revisión y resolución de conflictos

La plantilla de trabajo para cada PR debe permitir a una persona revisora comprender el propósito y reproducir la verificación. No se afirma que el repositorio imponga automáticamente una plantilla de GitHub: lo siguiente describe el contenido mínimo de revisión adoptado para esta documentación y el proceso recomendado a partir de la práctica registrada.

| Campo de PR | Contenido que debe registrarse |
|---|---|
| Título y contexto | Capacidad modificada, problema o historia que motiva el cambio y alcance explícito. |
| Base y rama | Rama de origen, destino `main`, commit base y, al fusionar, SHA resultante. |
| Cambios | Módulos/archivos relevantes, decisiones y compatibilidad con versiones anteriores. |
| Persistencia | Si hay cambio de esquema, migración numerada, procedimiento de aplicación y reversión; si no lo hay, declararlo. |
| Validación | Comandos ejecutados, fecha, commit probado, resultado de unitarias, e2e, builds y pruebas manuales aplicables. |
| Evidencias | Capturas o logs sin secretos, matriz/casos cubiertos y limitaciones conocidas. |
| Revisión | Persona revisora, observaciones, resolución y decisión de integración. |

Criterios de revisión: (1) el cambio se limita al alcance declarado; (2) DTO, API, frontend y persistencia mantienen contratos compatibles; (3) se aplican autorización por rol y control de propiedad del recurso; (4) no se incorporan secretos, dumps con credenciales ni datos personales innecesarios; (5) toda regla nueva o corregida tiene pruebas pertinentes; (6) el esquema se modifica de forma reproducible y no destructiva salvo que se advierta explícitamente; (7) los builds y pruebas se ejecutan sobre la revisión exacta; y (8) la documentación describe límites y estado real, no resultados supuestos.

Ante conflictos, las personas responsables deben identificar primero si el solapamiento afecta texto, comportamiento o esquema. Para archivos compartidos se coordina el orden de integración, se toma la versión integrada como base, se resuelve explícitamente cada bloque y se inspecciona el diff resultante. No se debe aceptar automáticamente una resolución que elimine reglas de negocio o migraciones. Después de resolver se ejecutan de nuevo pruebas focalizadas y regresión pertinente, y se informa la resolución en el PR. Si el conflicto involucra una decisión de contrato o datos, se acuerda con las personas responsables antes de modificar el código.

### 5.14.7 Coordinación y comunicación

La coordinación se apoyó en acuerdos explícitos sobre archivos compartidos, contratos y responsabilidades. La documentación de transferencia advierte que `backend/src/pagos/pagos.service.ts` y `frontend/src/app/features/seguimiento/seguimiento.ts` son áreas de solapamiento con despliegue/otros cambios: antes de abrir PR se debía avisar al integrante afectado. La misma documentación declara que el cambio de Sebastián no modificó el esquema, por lo que no requería migración; este dato evitó coordinar una migración inexistente.

En cambio, esquema y despliegue sí requieren coordinación: la documentación de Adrián indica que los cambios de base se coordinan con Sebastián y Luis. El acuerdo de trabajo es definir el propietario del cambio, nombre/orden de la migración, compatibilidad entre código y esquema y secuencia de despliegue. Las modificaciones a `pagos.service.ts` requieren acordar interfaces y pruebas para no romper transferencias, cancelaciones y pagos; no se atribuye cada línea del archivo a una sola persona por el hecho de que varias tareas lo toquen.

| Área compartida | Coordinación requerida | Evidencia/criterio de acuerdo |
|---|---|---|
| Migraciones y esquema | Adrián coordina cambios de datos con Sebastián y Luis; validar que la migración sea reproducible y que el orden de aplicación esté documentado. | `db/migrations/README.md`, scripts versionados y revisión del PR. |
| `backend/src/pagos/pagos.service.ts` | Avisar antes de cambiar contratos o lógica de pagos/transferencia; revisar transacciones, idempotencia y efectos en cancelaciones. | Documentación de transferencia y pruebas de pagos/solicitudes. |
| Seguimiento frontend | Coordinar estados, campos del modelo y compatibilidad del endpoint con cambios en `seguimiento.ts`. | Pruebas del componente y contrato de transferencia. |
| `.env.example` y despliegue | Comunicar variables requeridas y distinguir nombres de variables de valores secretos; evitar sobrescribir configuraciones ajenas. | README, guía de despliegue, configuración de Render/Vercel. |
| Matriz de QA | Acordar identificadores de casos, alcance y snapshot probado; registrar fallos en vez de ocultarlos. | `docs/matriz-pruebas.md`, logs de suites y auditoría. |

La fuente consultada no especifica una plataforma, frecuencia o actas de reuniones. Esos detalles quedan pendientes de evidencia y no se atribuyen a un canal particular. Como práctica de coordinación, las decisiones que alteren contratos o datos deben registrarse en el PR o en documentación versionada para que no dependan únicamente de conversaciones informales.

### 5.14.8 Problemas encontrados y soluciones

La tabla reúne problemas reales descritos en los documentos de implementación, guías y contexto técnico. Distingue la solución aplicada de las limitaciones que permanecen; no presenta como resuelto un asunto que las fuentes describen solo como riesgo o recomendación.

| N.º | Problema observado | Efecto | Solución aplicada o medida documentada | Estado/limitación |
|---:|---|---|---|---|
| 1 | OTP guardado en memoria (`Map`) | Reinicio de instancia elimina códigos y varias instancias no comparten estado. | Se implementó ciclo funcional con expiración de 5 minutos, máximo 3 intentos e invalidación del anterior; la documentación propone persistirlo en Redis con TTL. | Reglas implementadas; persistencia distribuida y proveedor SMS quedan como deuda técnica. |
| 2 | Seed antiguo con columnas `email` y `rol` | No coincide con el esquema vigente, que usa `telefono` y `roles text[]`; puede fallar la carga de datos. | Se señaló expresamente que `backend/seed-demo.sql` está obsoleto y no debe ejecutarse; se documentaron `db/schema.sql`, `db/seed.sql` y `db:setup` como flujo reproducible. | Evitar el seed antiguo; conservar una única ruta de seed vigente. |
| 3 | Conflicto de tipo ENUM entre esquema base y cambios de módulos | Una migración o script puede exigir valores no disponibles en la base existente. | Coordinar cambios de esquema, scripts y migraciones versionadas; validar orden de despliegue y estado previo antes de integrar. | Es un riesgo de integración a gestionar; no se atribuye una incidencia puntual adicional sin log que la pruebe. |
| 4 | CORS entre frontend alojado y API | El navegador bloquea solicitudes de origen no permitido o preflight. | Restringir orígenes mediante `CORS_ORIGIN`; la verificación de despliegue documentó preflight `204`. | Respuesta verificada en una fecha concreta; no equivale a garantía permanente. |
| 5 | Conexión SSL a Neon | La conexión PostgreSQL administrada requiere configuración TLS compatible. | `data-source.ts` admite `DATABASE_URL`/SSL y se documentó `DB_SSL`; se incorporó configuración de despliegue. | Validar con credenciales del entorno fuera de la documentación y sin publicar secretos. |
| 6 | Render requiere escuchar en el puerto asignado | Un puerto fijo puede impedir que el proceso web reciba tráfico correctamente. | La configuración de despliegue contempla `PORT` y `render.yaml` con comandos de build/start. | Debe comprobarse el arranque y el endpoint de salud después de cada cambio relevante. |
| 7 | URL de API incorrecta o distinta entre desarrollo y producción | La SPA puede cargar, pero las llamadas al backend fallan o apuntan al host equivocado. | Configuración del frontend en `frontend/src/app/core/api.ts` o variable de compilación; verificación de URL desplegada. | El commit actual no se presume desplegado; comprobar build y entorno objetivo. |
| 8 | Comprobante JSON sin migración de esquema | La transferencia necesita estado y auditoría, pero el DDL estaba congelado y no debía alterarse. | Persistir el objeto estructurado en la columna existente `pago.comprobante_transferencia`; conservar lectura de comprobantes antiguos de texto `SIM-...`. | Solución deliberada sin tabla/columna nueva; existe deuda de tipado y normalización de datos. |
| 9 | Devoluciones parciales incompatibles con unicidad por pago | Una restricción `UNIQUE` en `devolucion.pago_id` impide más de una devolución parcial por pago. | Se retiró la unicidad de `devolucion.pago_id` y se incorporó el soporte correspondiente en scripts/migraciones. | El despliegue debe aplicar la migración compatible antes del código que la usa. |
| 10 | Bloqueo de cuenta por intentos fallidos | Sin control, intentos repetidos facilitan fuerza bruta; un bloqueo mal aplicado impediría acceso legítimo. | Bloquear tras 5 intentos durante 15 minutos, responder `429`, limpiar contadores tras autenticación correcta. | Regla de seguridad documentada; verificar casos de límite y recuperación en pruebas. |
| 11 | Despliegue puede aparentar éxito aunque DB/API no estén saludables | La interfaz puede quedar activa con backend o base inaccesibles. | `GET /health` devuelve estado y comprobación de base; `smoke:deploy` comprueba flujos de cuatro roles; se registró una verificación con health 200. | La evidencia es histórica y no prueba que el SHA de referencia esté desplegado actualmente. |
| 12 | Documentos privados expuestos como archivos públicos | Riesgo de divulgar documentación de verificación del trabajador. | `StorageService` separa objetos privados; acceso mediante autorización y URL firmada temporal de 300 segundos; validación de nombre/ruta. | Revisar permisos y expiración en cada cambio de almacenamiento. |
| 13 | Transferencias duplicadas o transiciones concurrentes | Reintentos podrían producir más de un registro o estados incoherentes. | Idempotencia por pago, bloqueo pesimista, transiciones terminales y eventos de auditoría. | Cobertura unitaria documentada; la integración bancaria externa continúa simulada. |
| 14 | Diferencias de snapshot al citar resultados de pruebas | Cifras de un commit anterior podrían presentarse erróneamente como actuales. | Registrar fecha, SHA y suite junto a cada resultado; separar resultados del 7, 8, 9 y 11 de diciembre según evidencia. | Requiere mantener disciplina documental; los resultados no se extrapolan al HEAD actual. |

### 5.14.9 Lecciones aprendidas y deuda técnica

La experiencia muestra que la integración debe planificarse alrededor de contratos compartidos, en especial esquema, pagos y configuración de despliegue. El trabajo incremental resulta más seguro cuando cada PR identifica la base exacta, el alcance y pruebas ejecutadas. También es necesario documentar las limitaciones como parte del diseño: OTP sin proveedor SMS, transferencia sin conexión bancaria y estado de despliegue con evidencia fechada son fronteras funcionales, no capacidades que deban sobreentenderse.

La planificación con cuatro sprints y una cifra individual de horas aporta trazabilidad, pero no reemplaza un registro de esfuerzo de todo el equipo. Para futuras iteraciones conviene mantener fechas de sprint, historias por periodo, responsable y estimación/real real por tarea. Las cifras de pruebas deben quedar vinculadas al commit ejecutado, y los merges a su SHA, evitando que una evidencia histórica se interprete como certificación del estado actual.

| Deuda o mejora pendiente | Razón | Próximo paso verificable |
|---|---|---|
| OTP distribuido y entrega real | Los códigos y el registro de envíos residen en memoria; el SMS está simulado. | Diseñar proveedor intercambiable, persistencia TTL segura, rate limiting y pruebas de expiración/reintento. |
| Integración bancaria real | La transferencia modela estados y trazabilidad, pero no mueve dinero. | Definir proveedor, conciliación, idempotencia externa, manejo de fallos y requisitos regulatorios antes de implementarla. |
| Normalizar el comprobante de transferencia | JSON en una columna existente preserva el DDL actual, pero limita consultas y tipado. | Evaluar migración versionada a entidad/estructura formal con transición compatible y respaldo. |
| Unificar y validar semillas | El seed histórico de OTP está obsoleto y puede confundir a quien instala el sistema. | Retirar o marcar de forma inequívoca la ruta antigua y probar la instalación desde base vacía en CI. |
| Documentar calendario y dedicación de equipo | Solo se verificó el registro de 37 horas de Armando, no la suma colectiva ni fechas precisas. | Mantener tablero/acta por sprint con fechas, historias, responsables y estimaciones, cuidando no inferir horas retrospectivamente. |
| Publicar contrato API formal | Los contratos se derivan de controladores y DTOs; no se verificó Swagger/OpenAPI publicado. | Generar y revisar especificación OpenAPI desde el código, incluyendo roles, errores y ejemplos seguros. |
| Confirmar despliegue por commit | Una respuesta health en fecha concreta no identifica necesariamente el commit actual. | Exponer o registrar SHA de build y adjuntar una verificación fechada del frontend, API y base. |
| Ampliar pruebas e2e específicas de transferencia | La documentación de Sebastián indica que la suite e2e existente no incluía caso dedicado a esos endpoints. | Incorporar escenarios HTTP de permisos, propiedad, idempotencia y transición con base aislada. |

## 5.15 Contribuciones individuales

### 5.15.1 Criterio de atribución y alcance

Esta sección identifica aportes concretos por integrante a partir de commits, PR, documentación de módulo y evidencias de prueba disponibles. Un commit identifica el cambio registrado bajo una identidad de control de versiones; no demuestra por sí solo que el autor haya creado en exclusiva todos los módulos, casos de prueba, documentos o decisiones que el cambio utiliza. De forma equivalente, un PR puede integrar trabajo compartido, ajustes de revisión y cambios de coordinación.

Se distinguen los estados registrados en snapshots anteriores de los datos posteriores verificados mediante `git log`. Los PR #6–#11 y sus SHA de integración se consignan aquí como fusionados conforme al historial local aportado; cuando una documentación anterior dice «PR pendiente», esa etiqueta describe únicamente su snapshot, no el estado posterior. El material de consolidación identifica como commit de referencia `main` @ `73dc3e5aafb7f227a15db7f95d0bfceb450591e6`; ese historial no permite afirmar por sí solo el estado remoto en vivo ni el despliegue actual.

La tabla general permite localizar evidencia; las fichas siguientes describen el rol, el alcance, commits, PR, verificaciones y límites de atribución. «Pendiente de evidencia» significa que las fuentes revisadas no contienen el dato requerido, no que el trabajo no se haya realizado.

| Integrante | Funcionalidad principal | Commit(s) identificados | PR | Evidencia principal | Estado documentado |
|---|---|---|---|---|---|
| Armando Reyes Vallejos | Arquitectura y reputación; auditoría, matriz, e2e y gestión/QA. | `c5b2c89`, `7e2e894` | #6 y #7 | Endpoint de reputación; `docs/matriz-pruebas.md`; `docs/auditoria-funcionalidad.md`; pruebas en `backend/test/`. | PR #6 fusionado en `8256a4b` y PR #7 en `625facc`, ambos 7-dic-2026. |
| Samuel Nostas | OTP robusta y registro en dos pasos. | `4556dd0`, `9a6d5ea` | #8 | `docs/otp-robusta/DOCUMENTACION.md`; suite histórica 266/25/41 y builds. | PR #8 fusionado en `f3eb78c`; «PR pendiente» en la guía OTP es un estado anterior. |
| Sebastián Mejía | Transferencia al trabajador: estados, idempotencia, auditoría y UI. | `51446bc` (implementación), `8aa6354` (docs 5.10/5.12) | #9 | `docs/transferencia-trabajador/DOCUMENTACION.md`; pruebas TR-01 a TR-10; matriz de resultados. | PR #9 fusionado en `65173a1`, 9-dic-2026. |
| Adrián Méndez | Esquema/seed reproducible, README y documentación de negocio/requisitos. | `600d12f`, `402d374`, `f4a5f8a`, `b435196`, `bb6b7bc` | #10 | `db/schema.sql`, `db/seed.sql`, README, `docs/5.5`, `docs/5.6`, `docs/5.8`. | PR #10 fusionado en `eaaeee1`. |
| Luis Claros | Despliegue, almacenamiento y salud. | `b38adbf`, `0b0280a`, `f1e9bff`, `9e46e50` y commits adicionales consignados en su ficha. | #11 | StorageService, guía, configuración de servicios, health y `smoke:deploy`. | PR #11 fusionado en `b8d5cc2`. |

### 5.15.2 Armando Reyes Vallejos

**Perfil y rol.** Armando asumió responsabilidades de arquitectura, desarrollo de reputación y coordinación de gestión/QA. Las fuentes también registran participación histórica en historias HU02, HU04, HU10, HU13 (parte 2) y HU21. Esa relación pertenece al registro de planificación y no sustituye la evidencia específica de sus PR.

**Funcionalidad aportada.** El PR #6 incorporó `GET /calificaciones/mi-resumen`, endpoint que obtiene la identidad del trabajador autenticado y presenta un resumen de reputación, junto con cambios relacionados en el servicio de calificaciones, integración con el frontend y pruebas. El PR #7 reunió trabajo de auditoría funcional, matriz de pruebas y pruebas de extremo a extremo. En gestión, se documentan cuatro sprints con 37 horas acumuladas atribuidas a Armando (8, 9,5, 11,5 y 8); son horas individuales registradas, no el total de dedicación del equipo.

**Archivos y módulos.** El alcance acreditado incluye controladores/servicios y pruebas del módulo de calificaciones, integración del resumen en frontend, archivos de e2e bajo `backend/test/`, `docs/matriz-pruebas.md` y `docs/auditoria-funcionalidad.md`. No se atribuye en exclusiva a Armando toda la API ni toda la documentación del proyecto.

| Commit | PR relacionado | Alcance documentado | Estado histórico |
|---|---|---|---|
| `c5b2c89` | #6 | API de reputación, incluido `GET /calificaciones/mi-resumen`, integración y pruebas relacionadas. | PR #6 fusionado en `8256a4b`, 7-dic-2026; autor `armreyes-ucb`. |
| `7e2e894` | #7 | Auditoría funcional, matriz y contribución a pruebas e2e. | PR #7 fusionado en `625facc`, 7-dic-2026. |

**PR y estado.** El historial local verificado precisa que PR #6 se fusionó en `8256a4b` y PR #7 en `625facc`, ambos el 7-dic-2026. El original describe ambos incorporados en `main` @ `625facc`, snapshot posterior al segundo merge; la referencia consolidada más reciente es `73dc3e5...`.

**Evidencias y pruebas.** Se citan `docs/matriz-pruebas.md`, `docs/auditoria-funcionalidad.md`, archivos de `backend/test/` y los cambios del módulo de reputación. El original registra auditoría y pruebas del 7-dic-2026 sobre `8256a4b`: 256 pruebas unitarias backend, 41 frontend y 25 e2e, además de flujos manuales. Son resultados históricos, no una ejecución realizada al redactar esta sección. La verificación general del 11-dic-2026 sobre `b8d5cc2` documenta 370/370 backend, 59/59 frontend y 25/25 e2e; no se atribuyen exclusivamente a Armando.

**Nota de atribución.** Se atribuyen a Armando el endpoint y cambios específicamente vinculados al PR #6, y su contribución a los entregables QA del PR #7. La auditoría, la matriz y la suite se entienden como artefactos de equipo con aportes compartidos. El registro de 37 horas no cuantifica el trabajo de los otros cuatro integrantes.

### 5.15.3 Samuel Nostas

**Perfil y rol.** Samuel implementó la robustez del proceso OTP de registro y documentó el comportamiento técnico, configuración, interfaz, seguridad y validación. Su rama identificada es `feature/samuel-nostas-otp`, basada según el documento de módulo en `main` @ `625facc`.

**Funcionalidad aportada.** El código OTP tiene seis dígitos, vigencia de cinco minutos, máximo de tres intentos y un único código vigente por teléfono; al solicitar uno nuevo se invalida el anterior. Se registra información del envío y se restringe la visibilidad del código a desarrollo/demo, sin mostrarlo en producción. La entrega por SMS continúa simulada: no se afirma que exista proveedor externo. El registro de usuario se presenta en dos pasos, datos y confirmación del código.

**Archivos y módulos.** El documento de implementación enumera `backend/src/auth/otp-visibility.ts` y su prueba; cambios en `sms-verification.service.ts`, `auth.service.ts` y sus especificaciones; la interfaz de respuesta `solicitar-codigo-response.interface.ts`; y `backend/.env.example`. También describe el flujo frontend y documentación en `docs/otp-robusta/`. La lista es la evidencia de alcance del módulo, no atribución exclusiva de archivos compartidos.

| Commit | Rama | Alcance registrado |
|---|---|---|
| `4556dd0` | `feature/samuel-nostas-otp` | Implementación OTP robusta, fechado 8-dic-2026 en el documento de módulo; integrado por PR #8. |
| `9a6d5ea` | `feature/samuel-nostas-otp` | Segundo commit integrado por PR #8; el diff granular de este commit no está detallado en la guía. |
| `f3eb78c` | — | Merge de PR #8; la rama se apoyó en `625facc`. |

**PR y estado.** La guía OTP conserva un estado histórico de **«PR pendiente en el snapshot»** y un enlace para abrir el PR. El historial local posterior confirma que el cambio se integró como PR #8 en `f3eb78c`, después de partir de `625facc`. Por tanto, la etiqueta pendiente no describe el estado posterior verificado; no se afirma estado remoto en vivo más allá de ese dato histórico.

**Pruebas y evidencia.** La guía del módulo registra resultados históricos del **8-dic-2026**, commit de implementación `4556dd0`: 266/266 pruebas unitarias backend en 36 archivos; 25/25 e2e en cinco archivos; 41/41 unitarias frontend en 13 archivos; builds backend y frontend correctos. También enumera evidencia en `docs/otp-robusta/evidencias/`: `otp-dev.json`, `otp-produccion.json`, `otp-flujo.json` y salidas de pruebas backend/frontend. No se reinterpretan estas cifras como resultados del commit actual o de `9a6d5ea` sin ejecución fechada sobre ese SHA.

**Nota de atribución.** Se atribuye a Samuel el ciclo OTP y documentación enumerados. La autenticación general, la infraestructura de pruebas y los modelos compartidos contienen trabajo de equipo. La limitación de almacenamiento en memoria y SMS simulado se conserva explícitamente y no se presenta como resuelta.

### 5.15.4 Sebastián Mejía

**Perfil y rol.** Sebastián desarrolló la capacidad de transferencia al trabajador y su presentación en seguimiento, tomando como base `f3eb78c`. La rama registrada es `feature/sebastian-mejia-transferencia` y la documentación fecha su implementación el 9-dic-2026.

**Funcionalidad aportada.** La transferencia registra monto bruto, comisión y neto; sigue la máquina de estados `PENDIENTE → EN_PROCESO → COMPLETADA` o `FALLIDA`; evita duplicados por pago; conserva referencia y eventos de auditoría; y permite visualizar estado y desglose en seguimiento. La operación bancaria externa permanece simulada. Los estados y la auditoría son lógica interna real, no evidencia de movimiento de dinero.

**Archivos y módulos.** Los archivos documentados incluyen enum `estado-transferencia.enum.ts`, interfaz `transferencia.interface.ts`, utilidad `transferencia.ts`, DTO `actualizar-transferencia.dto.ts`, `backend/src/pagos/pagos.service.ts` y controller, interfaces/mappers del pago, integración en `solicitudes.service.ts`, pruebas de pagos y solicitudes y modelos/servicios/UI de seguimiento del frontend. La persistencia reutiliza `pago.comprobante_transferencia` como JSON; la guía declara que no se agregaron columnas ni tablas ni fue necesaria migración. La documentación solicita avisar a Luis antes de modificar archivos compartidos como `pagos.service.ts` y `seguimiento.ts`.

| Identificador de revisión | Valor verificado | Interpretación |
|---|---|---|
| Base de rama | `f3eb78c` | SHA de base declarado; rama basada en la integración previa de Samuel. |
| Rama | `feature/sebastian-mejia-transferencia` | Rama funcional documentada. |
| Commits propios | `51446bc`, `8aa6354` | Implementación y documentación de 5.10/5.12, respectivamente. |
| PR / merge | #9 / `65173a1` | Fusionado el 9-dic-2026. |

**PR y estado.** El historial local confirma PR #9 fusionado en `65173a1` el 9-dic-2026. La rama se apoyó en `f3eb78c`; ese SHA de base es distinto tanto de los commits propios como del merge.

**Pruebas y evidencia.** `docs/transferencia-trabajador/DOCUMENTACION.md` registra resultados históricos de la implementación: backend 273/273 en 36 archivos; frontend 42/42 en 13 archivos; e2e 25/25 en cinco archivos; builds backend y frontend correctos. La evidencia describe la verificación del módulo con fecha 9-dic-2026 y base `f3eb78c`, pero no proporciona un SHA propio al que asignar con precisión cada ejecución. Por ello, la asociación commit-fecha queda pendiente de evidencia. La guía enumera casos TR-01 a TR-10 para desglose, comisión, idempotencia, transición inválida, fallos, compatibilidad, cancelación, renderizado y suite e2e existente.

**Nota de atribución.** Se atribuyen a Sebastián las capacidades enumeradas en la documentación de transferencia. Como el servicio de pagos y la UI de seguimiento son áreas compartidas, no se adjudica el archivo entero a una sola persona. La prueba e2e general preexistente no contenía, según la guía, un caso dedicado a los endpoints de transferencia; la cobertura descrita fue principalmente unitaria más integración de la suite existente.

### 5.15.5 Adrián Méndez

**Perfil y rol.** Adrián trabajó en persistencia reproducible, datos de demostración, configuración de desarrollo y documentación de negocio/requisitos/base de datos. También figura como responsable de coordinar migraciones numeradas y cambios de esquema con las personas cuyos módulos dependen de ellos.

**Funcionalidad aportada.** El alcance registrado comprende `db/schema.sql` con el esquema base de 16 tablas y restricciones, `db/seed.sql` idempotente, script `db:setup`, ejemplos de variables de entorno, README raíz y documentos 5.5 (modelo de negocio), 5.6 (requisitos, historias, casos y trazabilidad) y 5.8 (base de datos). El seed documentado incluye usuarios demo y datos para validar flujos; este documento no reproduce credenciales. Los scripts de módulos posteriores llevan el esquema documentado hasta 20 tablas de dominio más la tabla técnica de migraciones, y no se atribuyen automáticamente todos esos cambios al aporte inicial de Adrián.

**Archivos y commits.** La contribución registra rama `feature/adrian-mendez-bd-readme` y PR #10. Los commits enumerados son `600d12f` (base de datos, seed y `db:setup`), `402d374` (README y documentación), `f4a5f8a`, `b435196` y `bb6b7bc` (commits adicionales del PR; su desglose individual no está especificado en el material disponible). PR #10 se fusionó en `eaaeee1`.

| Commit | Artefactos principales | PR |
|---|---|---|
| `600d12f` | `db/schema.sql`, `db/seed.sql`, `db:setup` y configuración asociada. | #10 |
| `402d374` | README y documentación de negocio, requisitos y base de datos. | #10 |

**PR y estado.** PR #10 está fusionado en `eaaeee1`, según el historial local verificado. La ficha conserva la diferencia entre los cinco commits del PR y su SHA de merge; no equipara el commit de implementación con el commit de integración.

**Pruebas y evidencia.** La contribución describe reconstruir una base vacía mediante `db:setup`, comprobar los cuatro accesos demo y ejecutar e2e. El registro de contribuciones asociado documenta backend 370/370 en 46 archivos, frontend 59/59 en 16, e2e 25/25 y builds correctos, pero no aporta en la fila un par explícito fecha/SHA de ejecución. En consecuencia, se reportan como resultados documentados de la consolidación, no como ejecución atribuible en exclusiva a Adrián. La matriz general fecha resultados completos el **11-dic-2026**, sobre `main` @ `b8d5cc2`; esa es la fecha/SHA verificable para tales cifras y no debe confundirse con el commit `402d374`.

**Nota de atribución.** Se atribuyen a Adrián los artefactos concretos de esquema/seed, instalación y documentación listados. El diseño de base de datos evolucionó con contribuciones posteriores y coordinación del equipo; Adrián no es presentado como autor exclusivo de todas las tablas, migraciones o datos que existen en la versión consolidada.

### 5.15.6 Luis Claros

**Perfil y rol.** Luis asumió despliegue, almacenamiento de archivos y mecanismos de salud/operación. Su documentación abarca configuración del frontend en Vercel, API en Render, PostgreSQL en Neon con SSL y almacenamiento Cloudinary, así como scripts de verificación.

**Funcionalidad aportada.** Implementó la abstracción `StorageService` con drivers local y Cloudinary; documentos privados servidos mediante URL firmada temporal; configuración de salud `GET /health`; soporte de `DATABASE_URL`/SSL; scripts para `db:deploy`, smoke de roles, predefensa y túnel; y guía/capturas de despliegue. El `StorageService` desacopla el consumo del almacenamiento de los drivers. La evidencia de health 200 y preflight 204 pertenece a una verificación fechada y no demuestra por sí sola el despliegue del commit de referencia de diciembre.

**Archivos y commits.** La rama fue `feature/luis-claros-deploy-storage`; PR #11. Los commits listados incluyen `b38adbf` (StorageService y documentos privados), `0b0280a` (health, SSL, Render/Vercel y scripts), `f1e9bff` (documentación 5.11, guía y capturas), `9e46e50` (registro de contribución 5.15) y commits adicionales del PR: `a872ac1`, `6d9767d`, `6d52ea5`, `13fb7f9`, `89237b8`, `ad8c105`, `c6a989c`, `a76e637`, `c2cab19` y `937de69`. El desglose funcional individual de estos commits adicionales queda pendiente de evidencia.

| Commit | Alcance descrito |
|---|---|
| `b38adbf` | Abstracción de almacenamiento y documentos privados. |
| `0b0280a` | Salud, SSL, configuración Render/Vercel y scripts. |
| `f1e9bff` | Documentación de interfaces/despliegue y capturas. |
| `9e46e50` | Registro documental del aporte de despliegue/almacenamiento. |
| `a872ac1`, `6d9767d`, `6d52ea5`, `13fb7f9`, `89237b8`, `ad8c105`, `c6a989c`, `a76e637`, `c2cab19`, `937de69` | Commits adicionales incluidos en PR #11; descripción particular pendiente de evidencia. |

**PR y estado.** PR #11 se fusionó en `b8d5cc2`. No se afirma que ese SHA sea el HEAD actual ni que el commit de referencia `73dc3e5...` esté desplegado; la verificación disponible debe interpretarse en su propio snapshot.

**Pruebas y evidencia.** La fila de contribución registra reconstrucción local mediante `db:deploy`, backend 370/370, e2e 25/25, frontend 59/59, builds correctos, health 200 con base arriba y `npm run smoke:deploy` para los cuatro roles. La matriz de pruebas fecha la ejecución automatizada general el **11-dic-2026** sobre `main` @ `b8d5cc2`; esos resultados corresponden a esa base y no se afirman como una nueva ejecución sobre cada uno de los cuatro commits de Luis. Entre las evidencias disponibles se cuentan capturas de health y producción, `docs/despliegue-produccion.md` y `smoke-produccion.txt`.

**Nota de atribución.** Se atribuye a Luis la abstracción de almacenamiento, configuración y artefactos de despliegue enumerados. El esquema y la aplicación permanecen compartidos con los demás módulos. Una respuesta de servicio y un smoke histórico acreditan que la infraestructura respondió durante la verificación, no que todo commit posterior esté publicado.

### 5.15.7 Aportes compartidos, autoría individual y límites de evidencia

La autoría individual se determina por el alcance registrado en commits y documentación, no por la propiedad exclusiva de un archivo. Los cambios de transferencia y despliegue, por ejemplo, coinciden en servicios y componentes compartidos; el trabajo de base de datos condiciona módulos construidos por otros integrantes; las pruebas e2e ejercitan la aplicación completa y pueden incluir código de varias personas. En consecuencia, se atribuyen responsabilidades principales y entregables identificables, a la vez que se reconoce la integración y revisión colectiva.

| Tipo de evidencia | Qué permite afirmar | Qué no permite afirmar por sí sola |
|---|---|---|
| Commit SHA | Existe un cambio versionado con ese identificador y alcance inspeccionable. | Que el commit esté fusionado, desplegado o que su autor sea autor exclusivo de todos los archivos. |
| PR numerado | Existe una referencia de revisión asociada al cambio en la documentación. | Que haya sido aprobado o fusionado, salvo que se documente el estado y SHA de merge. |
| SHA de base | Desde qué estado se declara iniciada una rama o verificación. | Que sea el commit final del aporte o un merge. |
| Resultado de pruebas | Qué suite y cantidad se reportaron para un snapshot específico. | Que el resultado se reproduzca en otro SHA o que sea atribuible a una sola persona. |
| Captura/log de despliegue | Que una comprobación observada respondió en el contexto y fecha registrados. | Que el commit actual continúe desplegado o que el entorno no haya cambiado. |
| Documentación de módulo | Alcance técnico y limitaciones declaradas por su responsable. | Sustituir el historial Git o resolver por sí sola un estado de PR no consignado. |

La secuencia posterior de integración también incluye PR #12, que integró `dev` en `main` mediante `53c4e59` el 10-dic-2026; y PR #13 (`de16985`), #14 (`ce6bf0f`), #15 (`0e6c027`) y #16 (`73dc3e5`), del 11-dic-2026, relacionados con correcciones y documentación de aceptación en producción. En la etapa inicial existieron PR #1 (Samuel), #2 (Armando), #3 (Adrián), #4 (Luis) y #5 (Sebastián) dentro de la integración de `dev`; no se les asignan SHAs de merge que no fueron proporcionados. Los PR #6–#11 y sus merges concretos se describen arriba. Estos datos del historial local no acreditan por sí solos el estado remoto en vivo ni despliegue actual; las pruebas y aceptación deben conservar su fecha y commit.

<div style="page-break-after: always;"></div>

## 5.16 Conclusiones

### 5.16.1 Síntesis del producto construido

Arréglalo Ya es una plataforma web orientada a conectar clientes con trabajadores técnicos de oficios en Cochabamba. Su propuesta de negocio articula la publicación de solicitudes, recepción y comparación de ofertas, contratación, ejecución, seguimiento, pagos trazables y reputación. La plataforma contempla además supervisión de verificaciones, reclamos, sanciones, devoluciones y administración de parámetros globales. El modelo económico documentado utiliza por defecto una comisión del 5 %, un pago inicial del 25 % y un saldo del 75 %, con redondeo a múltiplos de 0,5 Bs y un factor de urgencia de 1,1; esos parámetros pueden configurarse y no modifican pagos ya generados.

La especificación funcional recoge requerimientos funcionales y no funcionales, actores, historias de usuario, criterios de aceptación, casos de uso y una matriz de trazabilidad entre requisitos, pruebas e implementación. Se documentan estados y reglas de negocio para solicitudes, elegibilidad de trabajadores, ofertas, pagos, reputación, reclamos y sanciones. El alcance incluye registro con OTP, autenticación por roles, perfiles verificados, solicitudes con imágenes, ofertas, administración y reportes; excluye una pasarela bancaria real, SMS real, aplicaciones nativas y facturación electrónica.

La solución emplea una arquitectura cliente-servidor: Angular 22 como SPA con rutas y guards, NestJS 12 como API REST modular, TypeORM 1.1 y PostgreSQL 14 o superior. El backend es un monolito modular y centraliza validaciones, reglas de negocio y autorización; la interfaz consume la API y sus guards complementan, pero no sustituyen, los controles del servidor. El despliegue documentado separa frontend en Vercel, API en Render, base de datos PostgreSQL en Neon con SSL y archivos en Cloudinary.

El esquema parte de 16 tablas base y suma cuatro tablas de dominio para funciones posteriores, además de la tabla técnica de migraciones. Se documentan 11 tipos ENUM, 18 índices, claves UUID, relaciones, restricciones e integridad referencial. El seed idempotente permite levantar datos reproducibles para demostración y pruebas. Los cambios posteriores se aplican mediante scripts y migraciones, preservando la distinción entre el setup destructivo local y `db:deploy`, que no elimina datos existentes.

La API expone módulos de autenticación, usuarios, zonas, trabajadores, verificación, solicitudes, pagos, calificaciones, reclamos, suspensiones, devoluciones, clientes conflictivos, alertas, administración, cargas y salud. Usa JSON, JWT Bearer y códigos HTTP coherentes con autenticación, autorización, validación, conflictos y recursos ausentes. No existe una especificación Swagger/OpenAPI publicada; los contratos se documentan a partir de controladores, DTO y servicios.

En seguridad se implementan contraseñas con bcrypt, JWT con validación del usuario y rol en cada petición, autorización RBAC, validación global de DTO, bloqueo temporal tras intentos fallidos, protección de documentos privados y cifrado de números de cuenta bancaria. Las cargas tienen límites y validaciones, los secretos se suministran mediante variables de entorno y CORS se restringe por origen. Los documentos privados se sirven mediante autorización y URL firmada temporal; las imágenes de solicitudes pueden ser públicas.

La interfaz ofrece experiencias para visitante, cliente, trabajador, supervisor y superadministrador. Incluye formularios y paneles por rol, guards de navegación, estados explícitos, seguimiento de solicitudes y vistas administrativas. Las evidencias disponibles incluyen capturas de los paneles, salud, alertas, clientes conflictivos, devoluciones parciales, cobertura geográfica y una pantalla de producción. El trabajo de pruebas combina unitarias, integración de API con PostgreSQL y recorridos manuales en navegador.

El despliegue se ha documentado con configuración de Vercel, Render, Neon y Cloudinary, migraciones, variables de entorno, health check, smoke test y alternativa de túnel para demostraciones. La evidencia histórica confirma que la infraestructura respondió correctamente en la verificación registrada; no permite afirmar que el commit de referencia del documento esté desplegado actualmente.

### 5.16.2 Cumplimiento de objetivos

La tabla contrasta objetivos de producto y de ingeniería con evidencia concreta. El estado «Parcial» identifica objetivos cuyo alcance está implementado, pero cuya operación real o verificación actual permanece limitada. «Pendiente» indica que no hay evidencia suficiente para declarar cumplimiento.

| Objetivo | Evidencia verificable | Estado |
|---|---|---|
| Facilitar que un cliente publique una necesidad y reciba propuestas comparables | Módulos de solicitudes y ofertas; RF, historias y casos de uso en `docs/5.6-requerimientos.md`; CP-12 a CP-17 en `docs/matriz-pruebas.md` | Logrado |
| Permitir contratar, seguir y cerrar servicios con estados trazables | Flujo de estados documentado; historial en BD; pruebas unitarias de servicios y recorridos de navegador CP-27 y CP-28 | Logrado |
| Habilitar pagos iniciales, saldo, comisión y registro de transferencia | Módulo `pagos`, cálculo parametrizable, QR y comprobantes; operaciones bancarias externas simuladas | Parcial |
| Verificar trabajadores y limitar acciones según rol | Módulo de verificación, documentos privados, guards Angular y `RolesGuard`; cobertura de permisos en CP-06 a CP-11 | Logrado |
| Proporcionar reputación, reclamos, sanciones y devoluciones | Módulos documentados y pruebas unitarias; funciones de reputación cubiertas también por CP-18 a CP-24 | Logrado |
| Proteger cuentas, datos financieros y documentos | bcrypt, JWT, RBAC, cifrado AES-256-GCM, URLs firmadas de 300 segundos y validación de cargas descritos en documentación técnica | Logrado |
| Ofrecer una interfaz web diferenciada por actor | Angular standalone, guards de rol, vistas de cuatro roles y pruebas manuales CP-25 a CP-30 | Logrado |
| Verificar comportamiento mediante pruebas automatizadas y manuales | Ejecución del 12-dic-2026 sobre el HEAD: 372/372 backend, 65/65 frontend y 25/25 e2e; cinco flujos manuales documentados sobre `b8d5cc2` | Logrado |
| Desplegar la solución en servicios accesibles y monitorizar su salud | Evidencia histórica de frontend, API y base operativos; `/health` HTTP 200. SHA actual no confirmado como desplegado | Parcial |
| Formalizar los procesos del negocio mediante BPMN 2.0 | Cuatro modelos BPMN 2.0 en `docs/bpmn/` para contratación, verificación, reclamo/sanción y cancelación, con carriles, compuertas y DI; documentados como no ejecutables | Logrado |
| Medir cobertura de código y demostrarla con un informe reproducible | No se encontró una medición de cobertura documentada en las fuentes consultadas | Pendiente |

### 5.16.3 Resultados verificables

Los resultados cuantitativos se presentan separados por commit y fecha. La ejecución
realizada el 12 de diciembre de 2026 corresponde al commit de referencia
`73dc3e5aafb7f227a15db7f95d0bfceb450591e6` y comprende las tres suites: unitarias de
backend, unitarias de frontend y e2e. Los builds y los recorridos manuales de navegador
pertenecen al snapshot anterior `b8d5cc2`, del 11 de diciembre, y no se atribuyen al HEAD
sin una nueva ejecución.

| Verificación | Commit y fecha | Resultado | Alcance registrado |
|---|---|---:|---|
| Pruebas unitarias backend | `73dc3e5`, 12-dic-2026 | 372/372 | 46 archivos, Vitest |
| Pruebas unitarias frontend | `73dc3e5`, 12-dic-2026 | 65/65 | 16 archivos, Vitest/Angular |
| Pruebas e2e de API | `73dc3e5`, 12-dic-2026 | 25/25 | 5 archivos, Supertest y PostgreSQL 17 temporal; 10,69 s |
| Pruebas unitarias backend (histórico) | `b8d5cc2`, 11-dic-2026 | 370/370 | 46 archivos, Vitest |
| Pruebas unitarias frontend (histórico) | `b8d5cc2`, 11-dic-2026 | 59/59 | 16 archivos, Vitest/Angular |
| Builds backend y frontend | `b8d5cc2`, 11-dic-2026 | Correctos | Backend produjo `dist/main.js`; frontend produjo `dist/frontend/browser` |
| Flujos manuales de navegador | `b8d5cc2`, 11-dic-2026 | 5 flujos reportados como satisfactorios | CP-25 a CP-30; la matriz enumera seis identificadores funcionales, agrupados en cinco flujos según el resumen |
| Salud de la infraestructura | Verificación documentada | HTTP 200 | `/health` devolvió `status=ok` y base de datos `up`; no certifica el SHA servido |
| CORS y datos de demostración | Verificación documentada | Preflight 204; datos del seed visibles | Cuatro usuarios, tres zonas y tres solicitudes, según la verificación documentada |

La ejecución e2e del HEAD requirió preparar una instancia PostgreSQL 17 temporal en el
puerto 55432 y aplicar, además de `schema.sql` y `seed.sql`, el comando `npm run db:deploy`.
Ese paso incorpora los complementos SQL y la migración TypeORM de cobertura geográfica; sin
él, cinco casos fallan por columnas ausentes (`solicitud.ultima_ampliacion_en` y campos de
oferta fuera de zona). Con el entorno completo, las cinco suites e2e finalizaron en 25/25.
El registro se conserva en `docs/evidencias/e2e-test.log` y el detalle del despliegue
de esquema en `docs/evidencias/db-deploy.log`.

La verificación de health 200 constata que la infraestructura respondió y que la base
estaba disponible en el momento documentado. La evidencia no enlaza ese resultado con el
SHA actual del documento; queda pendiente comprobar el SHA servido y repetir smoke tests
para certificar el despliegue del código actual.

### 5.16.4 Limitaciones y riesgos residuales

| Limitación | Consecuencia y tratamiento documental |
|---|---|
| Pago bancario externo simulado | La aplicación registra el flujo, estados y comprobantes, pero no liquida dinero mediante integración bancaria real. La operación monetaria real queda fuera del alcance y requiere integración, pruebas de conciliación y controles operativos. |
| Envío de SMS simulado | El OTP forma parte del registro, pero no se acredita el envío mediante un proveedor de mensajería real. No debe confundirse el flujo de verificación con entrega efectiva al teléfono. |
| OTP mantenido en memoria y sin rate limiting global | Las restricciones de vigencia e intentos descritas no equivalen a un limitador distribuido. En despliegues con varias instancias, la memoria de proceso no garantiza estado compartido; se requiere almacenamiento y limitación centralizados antes de endurecer la operación. |
| BPMN 2.0 no ejecutable | Los cuatro procesos están modelados en BPMN 2.0 con XML válido y diagramas de intercambio, pero se declaran `isExecutable="false"`: documentan el negocio y no se despliegan en un motor BPMN. La pasarela de pagos, el envío SMS y la consulta REJAP permanecen simulados y no se modelan como servicios ejecutables. |
| Despliegue del SHA actual sin confirmar | Se sabe que Vercel, Render y Neon respondieron en la verificación registrada; no hay evidencia que certifique que `73dc3e5...` sea el SHA actualmente servido. |
| Evidencia visual parcial en rutas secundarias | Las capturas C-01 a C-17 y A-01 a A-08 cubren las pantallas principales, pero no existe una imagen específica de búsqueda, pausa, cambio de rol, baja de cuenta, reclamo sancionado, configuración o gestión de supervisores. |
| Cobertura de código no medida | El número de pruebas no informa qué proporción de líneas, ramas o condiciones está cubierta. Se necesita ejecutar y conservar un informe de cobertura. |
| Deuda técnica y documentación de contratos | No se publica Swagger/OpenAPI; los contratos se reconstruyen desde el código y documentación. La amplitud del monolito modular, la coexistencia de scripts SQL y migraciones TypeORM y los flujos externos simulados requieren mantenimiento y pruebas de integración adicionales. |
| Dependencia de servicios externos y disponibilidad | Render en plan gratuito puede dormir; el servicio requiere despertar y puede necesitar alternativa de demostración. La evidencia de disponibilidad es puntual, no un SLA ni una medición de disponibilidad continua. |

### 5.16.5 Aprendizajes por dimensión

**Dimensión técnica.** La separación por módulos del backend permite organizar dominios que comparten una API y una base de datos sin introducir complejidad de microservicios. La persistencia explícita mediante esquema, scripts y migraciones favorece la reproducibilidad, aunque exige disciplina para coordinar cambios de las capas SQL y TypeORM. Las transiciones de estado y los registros financieros requieren transacciones, restricciones e idempotencia; la verificación de una sola respuesta HTTP no sustituye pruebas de consistencia de extremo a extremo.

**Trabajo en equipo.** Las contribuciones registradas asignan responsabilidades diferenciadas: Armando Reyes trabajó en arquitectura, reputación, gestión y QA; Samuel Nostas en OTP; Sebastián Mejía en transferencia; Adrián Méndez en base de datos, seed y documentación; y Luis Claros en despliegue, almacenamiento y health. La colaboración muestra el valor de acordar contratos entre módulos, coordinar cambios de esquema y mantener evidencia asociada a cada integración. La documentación disponible identifica PR y commits para las contribuciones indicadas, aunque el nivel de evidencia no debe ampliarse más allá de lo registrado.

**Calidad.** Combinar pruebas unitarias, e2e contra PostgreSQL y pruebas manuales en navegador permitió evaluar distintas capas del producto. La matriz RF→US→UC→CP facilita relacionar necesidades con verificaciones y archivos de implementación. Los resultados históricos son útiles como línea base, pero su utilidad depende de identificarlos con fecha y commit; un conjunto de pruebas aprobado no demuestra por sí solo cobertura exhaustiva ni ausencia de defectos.

**Seguridad.** Los controles deben aplicarse en el servidor aunque la interfaz oculte acciones por rol. La privacidad de documentos y datos financieros requiere autorización por recurso, almacenamiento privado y exposición temporal controlada. También se aprendió que una política OTP local no reemplaza rate limiting global, y que las integraciones de autenticación, mensajería y pagos deben diferenciarse claramente entre simulación y operación real.

**Documentación.** Mantener rutas, comandos, limitaciones, responsables y evidencias cercanas al código hace que el sistema sea más reproducible y auditable. Los snapshots históricos deben conservar su alcance y no presentarse como resultados actuales. Asimismo, una representación Mermaid comunica procesos, pero no debe etiquetarse como BPMN formal; los vacíos deben declararse junto con el procedimiento para cerrarlos.

### 5.16.6 Trabajo futuro priorizado

| Mejora | Prioridad | Impacto esperado |
|---|---|---|
| Integrar proveedor bancario real con confirmación autenticada, conciliación, idempotencia y manejo de reversos | Alta | Permitir operación financiera real y reducir errores de confirmación manual o simulada |
| Incorporar proveedor de SMS y gestión segura del OTP en almacenamiento compartido, con rate limiting global, expiración e invalidación | Alta | Mejorar seguridad y consistencia en despliegues con más de una instancia |
| Confirmar el SHA servido en Vercel y Render; ejecutar health, smoke de cuatro roles y registrar fecha, SHA y salida | Alta | Establecer evidencia reproducible del despliegue efectivo, sin inferirlo de una respuesta de infraestructura aislada |
| Reejecutar builds sobre el commit de referencia y publicar artefactos de CI asociados al SHA | Alta | Completar la evidencia de compilación del código actual; los builds registrados siguen siendo del snapshot anterior |
| Añadir cobertura de código por paquete y umbrales acordados, sin sustituir pruebas de comportamiento | Media | Identificar áreas no ejercitadas y orientar el esfuerzo de pruebas |
| Mantener los modelos BPMN 2.0 sincronizados con Mermaid y requisitos, y evaluar su ejecución en un motor | Media | Conservar la trazabilidad del negocio y habilitar simulación o automatización futura |
| Publicar contrato OpenAPI generado y validado contra controladores, DTO y respuestas reales | Media | Facilitar integración de clientes, revisión de permisos y mantenimiento de endpoints |
| Automatizar CI para instalación reproducible, lint, pruebas, builds y verificación de migraciones | Media | Reducir variación entre ejecuciones y anticipar defectos antes de integrar cambios |
| Revisar y consolidar deuda de migraciones, configuración, manejo de errores y pruebas de contratos | Media | Simplificar mantenimiento y disminuir divergencias entre documentación, SQL y servicios |
| Evaluar disponibilidad, métricas y alertas operativas más allá del endpoint `/health` | Baja | Mejorar diagnóstico de fallos y disponer de una visión temporal de la calidad del servicio |

### 5.16.7 Conclusión general

Arréglalo Ya materializa una solución funcional que integra necesidades de negocio con una aplicación web, una API modular, persistencia relacional, controles de acceso, interfaces diferenciadas por rol y pruebas en varias capas. El alcance documentado cubre el ciclo de contratación y mecanismos de confianza como verificación, reputación y supervisión. La arquitectura y el proceso de instalación permiten reproducir el sistema, mientras que la evidencia histórica aporta una línea base cuantitativa de pruebas y builds.

Los resultados deben interpretarse con rigor temporal: las tres suites del commit actual se ejecutaron el 12 de diciembre (372/372 backend, 65/65 frontend y 25/25 e2e), mientras que las cifras históricas, los builds y la respuesta HTTP 200 corresponden a verificaciones fechadas y no certifican automáticamente el despliegue actual. Además, permanecen brechas relevantes: pagos y SMS simulados, OTP sin limitación global, cobertura no medida, BPMN no ejecutable y ausencia de confirmación del SHA actualmente desplegado. Reconocerlas evita atribuir al producto garantías que la evidencia disponible no demuestra.

En conjunto, el proyecto constituye una base técnica y funcional coherente para continuar su evolución. La siguiente etapa debe priorizar la integración segura de servicios externos, la conservación de evidencia de CI sobre el commit vigente, la confirmación del despliegue y el cierre de brechas de medición. Con estas acciones, la solución podrá avanzar desde un prototipo académico documentado hacia una plataforma cuya operación, calidad y límites estén demostrados con evidencia actualizada.

## 5.17 Referencias y anexos

### 5.17.1 Referencias bibliográficas y técnicas

Las referencias web se consignan por entidad o proyecto responsable y nombre de la documentación. Se consultaron como fuentes técnicas del stack y del despliegue; las versiones implementadas concretas se especifican en el README y los archivos del proyecto.

1. Angular. (s. f.). *Angular documentation*. https://angular.dev/ (consulta: 12 de diciembre de 2026).
2. NestJS. (s. f.). *NestJS documentation*. https://docs.nestjs.com/ (consulta: 12 de diciembre de 2026).
3. TypeORM. (s. f.). *TypeORM documentation*. https://typeorm.io/ (consulta: 12 de diciembre de 2026).
4. PostgreSQL Global Development Group. (s. f.). *PostgreSQL documentation*. https://www.postgresql.org/docs/ (consulta: 12 de diciembre de 2026).
5. Jones, M., Bradley, J. y Sakimura, N. (2015). *JSON Web Token (JWT), RFC 7519*. RFC Editor. https://www.rfc-editor.org/rfc/rfc7519 (consulta: 12 de diciembre de 2026).
6. Vitest. (s. f.). *Vitest documentation*. https://vitest.dev/guide/ (consulta: 12 de diciembre de 2026).
7. Microsoft. (s. f.). *Playwright documentation*. https://playwright.dev/docs/intro (consulta: 12 de diciembre de 2026).
8. Vercel. (s. f.). *Vercel documentation*. https://vercel.com/docs (consulta: 12 de diciembre de 2026).
9. Render. (s. f.). *Render documentation*. https://render.com/docs (consulta: 12 de diciembre de 2026).
10. Neon. (s. f.). *Neon documentation*. https://neon.tech/docs (consulta: 12 de diciembre de 2026).
11. Cloudinary. (s. f.). *Cloudinary documentation*. https://cloudinary.com/documentation (consulta: 12 de diciembre de 2026).
12. Reyes Vallejos, A., Nostas, S., Mejía, S., Méndez, A. y Claros, L. (2026). *Arréglalo Ya* [repositorio de software]. GitHub. https://github.com/armreyes-ucb/arreglalo-ya. Rama de referencia `main`; commit de referencia `73dc3e5aafb7f227a15db7f95d0bfceb450591e6`.
13. Equipo Arréglalo Ya. (2026). *README del repositorio: Arréglalo Ya*. `README.md`.
14. Equipo Arréglalo Ya. (2026). *5.5 Modelo de negocio*. `docs/5.5-modelo-negocio.md`.
15. Equipo Arréglalo Ya. (2026). *5.6 Requerimientos*. `docs/5.6-requerimientos.md`.
16. Equipo Arréglalo Ya. (2026). *5.8 Base de datos*. `docs/5.8-base-datos.md`.
17. Equipo Arréglalo Ya. (2026). *5.11 Interfaces y funcionalidades por módulo*. `docs/5.11-interfaces-funcionalidades.md`.
18. Reyes Vallejos, A. (2026). *Matriz de casos de prueba — Arréglalo Ya*. `docs/matriz-pruebas.md`.
19. Claros, L. (2026). *Despliegue en producción*. `docs/despliegue-produccion.md`.
20. Equipo Arréglalo Ya. (2026). *Auditoría de funcionalidad*. `docs/auditoria-funcionalidad.md`.
21. Equipo Arréglalo Ya. (2026). *Contribuciones individuales, sección 5.15*. `docs/5.15-contribuciones.md`.
22. Nostas, S. (2026). *Documentación OTP robusta*. `docs/otp-robusta/DOCUMENTACION.md`.
23. Mejía, S. (2026). *Documentación de transferencia al trabajador*. `docs/transferencia-trabajador/DOCUMENTACION.md`.
24. Equipo Arréglalo Ya. (2026). *Prueba de aceptación en producción*. `docs/prueba-aceptacion-produccion.md`.

### 5.17.2 Anexo A: inventario resumido de módulos y endpoints

El inventario resume módulos identificados en controladores y documentación de interfaces. Se muestran rutas representativas y no constituye una enumeración exhaustiva de todos los endpoints. La API no publica Swagger/OpenAPI; para el contrato completo por método, parámetros, cuerpos, respuestas y permisos se requiere consultar controladores, DTO y servicios del repositorio.

| Módulo | Endpoints representativos | Función principal |
|---|---|---|
| `auth` | `POST /auth/login`; `POST /auth/solicitar-codigo`; `POST /auth/registro` | Inicio de sesión, OTP y registro |
| `usuarios` | `PATCH /usuarios/cambiar-rol`; `POST /usuarios/activar-trabajador`; `DELETE /usuarios/mi-cuenta` | Roles activos, activación y cuenta |
| `zonas` | `GET /zonas` | Consulta de zonas |
| `trabajadores` | `GET/PATCH /trabajadores/perfil`; `PATCH /trabajadores/pausa`; `GET /trabajadores/buscar`; `GET /trabajadores/:id` | Perfil, disponibilidad y búsqueda |
| `verificacion` | `GET /verificacion/estado`; `POST /verificacion/documentos`; `GET /verificacion/bandeja`; `PATCH /verificacion/:trabajadorId/revisar` | Expedientes y revisión de documentos |
| `solicitudes` | `POST /solicitudes`; `GET /solicitudes/mias`; `GET /solicitudes/disponibles`; `POST /solicitudes/:id/ofertas`; `POST /solicitudes/:id/elegir-oferta`; `PATCH /solicitudes/:id/terminar` | Publicación, ofertas y ciclo de trabajo |
| `pagos` | `PATCH /pagos/:id/ya-pague`; `POST /pagos/:id/webhook-confirmar`; `PATCH /pagos/:id/confirmar-75`; `GET/POST/PATCH /pagos/:id/transferencia` | Pago inicial, saldo y transferencia |
| `calificaciones` | `GET /calificaciones/mi-resumen`; `GET /calificaciones/trabajador/:trabajadorId`; `GET /calificaciones/mias`; `GET /calificaciones/recibidas`; `PATCH /calificaciones/:id/responder` | Consulta y respuesta de reputación |
| `reclamos` | `GET /reclamos/mios`; `PATCH /reclamos/:id/responder`; `GET /reclamos/bandeja`; `PATCH /reclamos/:id/resolver` | Reclamos y resolución supervisada |
| `suspensiones` | `GET/POST /supervision/suspensiones` | Sanciones y suspensiones |
| `devoluciones` | `GET /supervision/devoluciones`; `GET /supervision/devoluciones/pagos`; `POST /supervision/devoluciones` | Consulta y registro de devoluciones |
| `conflictivos` | `GET/POST /supervision/clientes-conflictivos`; `POST /supervision/clientes-conflictivos/detectar`; `POST /supervision/clientes-conflictivos/:clienteId/resolver` | Detección y resolución de casos |
| `alertas` | `GET /supervision/alertas-sin-ofertas`; `POST /supervision/alertas-sin-ofertas/:solicitudId/ampliar-plazo` | Alertas de solicitudes sin oferta |
| `admin` | `GET/POST/PATCH/DELETE /admin/supervisores`; `GET/POST/PATCH/DELETE /admin/zonas`; `GET/PUT /admin/configuracion`; `GET /admin/reportes` | Administración y reportes |
| `uploads` | `POST /uploads/imagen`; `GET /uploads/imagenes/:nombre` | Carga y consulta de imágenes |
| `health` | `GET /health` | Estado del servicio y conexión de base de datos |

### 5.17.3 Anexo B: resumen de la matriz de pruebas

Las cifras de esta matriz se separan por commit. Las tres suites se ejecutaron sobre el commit de referencia `73dc3e5` el 12 de diciembre de 2026; los builds y los recorridos manuales corresponden al snapshot `b8d5cc2`, del 11 de diciembre de 2026, y no describen automáticamente el commit actual.

| Suite | Tecnología / modo | Casos o pruebas | Resultado | Referencia |
|---|---|---:|---|---|
| Backend unitarias (HEAD) | Vitest, 46 archivos | 372 | 372/372 | Ejecución del 12-dic-2026; `docs/evidencias/backend-test.log` |
| Frontend unitarias (HEAD) | Vitest/Angular, 16 archivos | 65 | 65/65 | Ejecución del 12-dic-2026; `docs/evidencias/frontend-test.log` |
| E2E del HEAD | Supertest y PostgreSQL, 5 archivos | 25 | 25/25 | Ejecución del 12-dic-2026; `docs/evidencias/e2e-test.log` |
| Backend unitarias (histórico) | Vitest, 46 archivos | 370 | 370/370 | `docs/matriz-pruebas.md`; `backend/` |
| Frontend unitarias (histórico) | Vitest/Angular, 16 archivos | 59 | 59/59 | `docs/matriz-pruebas.md`; `frontend/` |
| E2E de API real (histórico) | Supertest y PostgreSQL, 5 archivos | CP-01 a CP-24 automatizados; 25 pruebas reportadas | 25/25 | `backend/test/`; `docs/matriz-pruebas.md` |
| Navegador | Playwright, manual | CP-25 a CP-30 | Seis IDs documentados como cinco flujos en el resumen de ejecución | `docs/matriz-pruebas.md` |
| Builds | Backend NestJS y frontend Angular | 2 builds | Ambos correctos en el snapshot | `README.md`; registro del 11-dic-2026 |
| Smoke de despliegue | Health y lectura autenticada por cuatro roles | Health + cuatro operaciones por rol | Evidencia de producción disponible; resultado corresponde a la verificación documentada, no certifica el SHA actual | `docs/despliegue-produccion.md`; `docs/evidencias/smoke-produccion.txt` |

Los CP-01 a CP-24 abarcan autenticación, permisos, solicitudes y calificaciones; CP-25 a CP-30 recorren rutas protegidas y paneles de cliente, trabajador, supervisor y superadministrador. Para el detalle de precondiciones, resultados esperados y observados, debe consultarse la matriz original. No se declara una cobertura porcentual porque no consta una medición.

### 5.17.4 Anexo C: cuentas de demostración

Estas cuentas son datos de demostración del seed. No se consignan contraseñas en este documento. La contraseña y cualquier dato de acceso asociado se distribuyen únicamente por un canal privado del equipo; no deben incorporarse a copias públicas ni a evidencias.

| Rol | Teléfono | Uso de referencia |
|---|---|---|
| Cliente | `7225028655` | Publicar solicitudes, elegir ofertas, pagar y calificar |
| Trabajador | `7154344274` | Consultar trabajos, ofertar, ejecutar y responder |
| Supervisor | `7302147771` | Verificaciones, reclamos, sanciones y devoluciones |
| Superadministrador | `7854100849` | Supervisores, zonas, configuración y reportes |

Las cuentas son datos de prueba, no identidades de usuarios productivos. Antes de publicar capturas o resultados, deben excluirse credenciales, tokens, información bancaria y datos personales no necesarios.

### 5.17.5 Anexo D: índice de evidencias y capturas

Las siguientes rutas son relativas a la raíz del repositorio y siguen el prefijo solicitado. La existencia y descripción de las capturas se basa en el inventario compartido y la documentación de interfaces; los nombres de la prueba de aceptación se transcriben tal como existen en el repositorio.

| Evidencia | Ruta relativa | Descripción resumida |
|---|---|---|
| C-01 Login | `docs/evidencias/c01-login.jpeg` | Formulario de acceso y validación |
| C-02 Panel cliente | `docs/evidencias/c02-panel-cliente.jpeg` | Panel y solicitudes del cliente |
| C-03 Publicar | `docs/evidencias/c03-publicar.jpeg` | Formulario de publicación de solicitud |
| C-04 Detalle de solicitud | `docs/evidencias/c04-detalle-solicitud.jpeg` | Comparador de ofertas y elección |
| C-05 Seguimiento | `docs/evidencias/c05-seguimiento.jpeg` | Seguimiento, pagos y transferencia |
| C-06 Panel trabajador | `docs/evidencias/c06-panel-trabajador.jpeg` | Panel, reputación y accesos del trabajador |
| C-07 Verificación | `docs/evidencias/c07-verificacion.jpeg` | Expediente y documentos del trabajador |
| C-08 Panel supervisor | `docs/evidencias/c08-panel-supervisor.jpeg` | Panel de supervisión |
| C-09 Revisión | `docs/evidencias/c09-revision.jpeg` | Revisión de documentos por el supervisor |
| C-10 Panel superadmin | `docs/evidencias/c10-panel-admin.jpeg` | Panel de administración |
| C-11 Reportes | `docs/evidencias/c11-reportes.jpeg` | Reportes financieros y administrativos |
| C-12 Salud | `docs/evidencias/c12-health.jpeg` | Respuesta de `/health` con estado y base disponibles en la captura |
| C-13 Alertas | `docs/evidencias/c13-alertas-sin-ofertas.jpeg` | Bandeja de alertas sin ofertas |
| C-14 Clientes conflictivos | `docs/evidencias/c14-conflictivos.jpeg` | Gestión de clientes conflictivos |
| C-15 Devoluciones parciales | `docs/evidencias/c15-devoluciones-parciales.jpeg` | Consulta y registro de devolución parcial |
| C-16 Cobertura | `docs/evidencias/c16-cobertura-zona.jpeg` | Cobertura de trabajadores por zona |
| C-17 Producción Vercel | `docs/evidencias/c17-produccion-vercel.jpeg` | Interfaz de producción documentada |
| Aceptación 01 | `docs/evidencias/prueba-aceptacion/01-trabajador-solicitud-confirmada.png` | Trabajador ante una solicitud confirmada |
| Aceptación 02 | `docs/evidencias/prueba-aceptacion/02-precio-final-registrado.png` | Precio final registrado |
| Aceptación 03 | `docs/evidencias/prueba-aceptacion/03-cliente-precio-final-pendiente.png` | Cliente con precio final pendiente |
| Aceptación 04 | `docs/evidencias/prueba-aceptacion/04-cliente-solicitud-en-progreso.png` | Cliente con solicitud en progreso |
| Aceptación 05 | `docs/evidencias/prueba-aceptacion/05-cliente-ya-pague.png` | Cliente que ya pagó |
| Aceptación 06 | `docs/evidencias/prueba-aceptacion/06-trabajador-finalizada-transferencia.png` | Trabajador con solicitud finalizada y transferencia |
| Aceptación 07 | `docs/evidencias/prueba-aceptacion/07-cliente-calificacion-enviada.png` | Cliente que envió una calificación |
| Aceptación 08 | `docs/evidencias/prueba-aceptacion/08-trabajador-reputacion.png` | Trabajador con su reputación |
| Smoke de producción | `docs/evidencias/smoke-produccion.txt` | Salida registrada del smoke test; no publicar secretos ni tokens |

### 5.17.6 Anexo E: glosario

| Término | Definición en el contexto del proyecto |
|---|---|
| Cliente | Actor que publica solicitudes, recibe ofertas, contrata, realiza pagos y puede calificar o reclamar. |
| Trabajador | Técnico que configura un perfil, acredita documentos, presenta ofertas y ejecuta servicios. |
| Oferta | Propuesta de un trabajador para atender una solicitud, con precio estimado, transporte y condiciones. |
| Solicitud | Registro de una necesidad de servicio publicado por un cliente y sometido a un flujo de estados. |
| Pago inicial | Primer componente del precio, configurado por defecto como 25 % del total y requerido para confirmar el trabajo. |
| Saldo | Parte restante del precio, configurada por defecto como 75 %, asociada al cierre del trabajo. |
| Comisión | Porción del total retenida por la plataforma; el valor predeterminado documentado es 5 %. |
| OTP | Código de un solo uso de seis dígitos para verificar el proceso de registro; el envío SMS real no está integrado. |
| JWT | JSON Web Token empleado como credencial Bearer para autenticar solicitudes a la API. |
| RBAC | Control de acceso basado en roles; autoriza operaciones según el rol y, cuando corresponde, el recurso. |
| Migración | Cambio versionado del esquema de base de datos que se aplica de forma ordenada para evolucionar la persistencia. |
| Seed | Conjunto reproducible e idempotente de datos de demostración y prueba. |
| Snapshot | Estado del repositorio medido en una fecha y commit concretos; sus cifras no se trasladan a otro commit sin repetir la medición. |

### 5.17.7 Anexo F: comandos útiles

Los comandos siguientes se ejecutan desde las carpetas indicadas. La configuración de variables de entorno es requisito previo; no se deben copiar secretos en repositorios, informes o capturas. `db:setup` recrea las tablas y es destructivo para los datos existentes; `db:deploy` aplica cambios sin borrar los datos existentes.

| Propósito | Comandos |
|---|---|
| Instalar backend | `cd backend` y `npm ci` |
| Instalar frontend | `cd frontend` y `npm ci` |
| Preparar base local desde cero | En `backend/`, configurar entorno y ejecutar `npm run db:setup` (destructivo: recrea tablas) |
| Aplicar esquema, complementos y migraciones sin borrar datos | En `backend/`, configurar `DATABASE_URL` y ejecutar `npm run db:deploy` |
| Ejecutar backend en desarrollo | En `backend/`, ejecutar `npm run start:dev` |
| Ejecutar frontend | En `frontend/`, ejecutar `npm start` y abrir `http://localhost:4200` |
| Pruebas unitarias backend | En `backend/`, ejecutar `npm run test` |
| Pruebas e2e backend | En `backend/`, ejecutar `npm run test:e2e` con PostgreSQL disponible |
| Pruebas frontend | En `frontend/`, ejecutar `npm test`; para CI, usar `CI=true npm test` |
| Build backend | En `backend/`, ejecutar `npm run build` |
| Build frontend | En `frontend/`, ejecutar `npm run build` |
| Smoke de despliegue | En `backend/`, definir `SMOKE_BASE_URL` con la URL de API autorizada y ejecutar `npm run smoke:deploy` |
| Predefensa | Desde la raíz, ejecutar `scripts/predefensa.ps1 -BaseUrl https://<servicio>.onrender.com` en PowerShell. |
| Túnel de respaldo | Desde la raíz, `.[0mscripts/tunnel.ps1 -Port 3000`; requiere `cloudflared` y backend local activo |

En los ejemplos de producción, `DATABASE_URL`, credenciales de servicio y otros secretos deben suministrarse por el gestor de secretos del entorno. El smoke test no debe guardar tokens en su salida.

### 5.17.8 Anexo G: matriz de cumplimiento de la rúbrica 5.1–5.17

Esta tabla funciona como índice de auditoría de las secciones del documento final. El estado no certifica por sí solo calidad o actualidad de cada evidencia: señala si el contenido está documentado, es incompleto o carece de evidencia suficiente en las fuentes consultadas. Las referencias internas son rutas relativas al repositorio y deben reconciliarse con el documento completo antes de su entrega final.

| Sección | Contenido requerido | Evidencia | Estado |
|---|---|---|---|
| 5.1 | Portada | Sección 5.1 del documento final, con institución, equipo, repositorio, commit y fecha | Completo |
| 5.2 | Índice | Sección 5.2 con apartados y subsecciones 5.1–5.17 | Completo |
| 5.3 | Introducción | Sección 5.3: contexto, solución, actores, tecnologías, método documental y verificación de evidencia | Completo |
| 5.4 | Objetivos y alcance | Sección 5.4: objetivo general y específicos, alcance incluido/excluido, supuestos, limitaciones y entregables | Completo |
| 5.5 | Modelo de negocio y procesos BPMN o equivalentes | Sección 5.5, `docs/5.5-modelo-negocio.md` y cuatro modelos BPMN 2.0 en `docs/bpmn/` con validación estructural | Completo |
| 5.6 | RF/RNF, historias, aceptación, casos de uso, priorización y trazabilidad | Sección 5.6 y `docs/5.6-requerimientos.md` | Completo |
| 5.7 | Arquitectura, diagramas, carpetas y justificación | Sección 5.7: visión, despliegue, secuencia, backend, frontend, estructura y atributos de calidad | Completo |
| 5.8 | Modelo ER/relacional, diccionario, relaciones, restricciones y justificación | Sección 5.8 y `docs/5.8-base-datos.md` | Completo |
| 5.9 | Cada endpoint con método, ruta, propósito, parámetros, request/response, estados, permisos y errores | Sección 5.9: inventario de 102 endpoints verificado contra controladores; Swagger/OpenAPI no publicado | Completo |
| 5.10 | Seguridad | Sección 5.10: autenticación, autorización, contraseñas/OTP, validación, archivos, secretos, integridad financiera y riesgos residuales | Completo |
| 5.11 | Interfaces por módulo, actor, captura, flujo, validación, reglas y resultados | Sección 5.11 y `docs/5.11-interfaces-funcionalidades.md`; flujos, actores, validaciones y reglas completos; capturas C-01 a C-17 presentes físicamente | Completo |
| 5.12 | Pruebas y evidencias | Sección 5.12; unitarias 372/65 y e2e 25/25 ejecutadas sobre `73dc3e5` el 12-dic-2026, con matriz CP-01 a CP-30; cobertura porcentual no medida se declara como límite | Completo |
| 5.13 | Instalación, requisitos, entorno, BD, migraciones, seeds y ejecución | Sección 5.13, README y documentación de despliegue | Completo |
| 5.14 | Gestión, equipo, metodología, responsabilidades, planificación, ramas, PR, colaboración y problemas | Sección 5.14: equipo, metodología, sprints, tareas, ramas, PR, coordinación y problemas/soluciones | Completo |
| 5.15 | Contribuciones por integrante con funcionalidad, commit, PR y evidencia | Sección 5.15: cinco integrantes con funcionalidades, commits/PR/merge y evidencias; límites de atribución explícitos | Completo |
| 5.16 | Conclusiones, cumplimiento, resultados fechados, límites, aprendizajes y trabajo futuro | Sección 5.16; 372/65/25 ejecutados sobre `73dc3e5`, health histórico y limitaciones explícitas | Completo |
| 5.17 | Referencias y anexos A–G | Sección 5.17; referencias técnicas e internas, inventarios, evidencias, glosario, comandos y esta matriz | Completo |

Todos los apartados quedan desarrollados y respaldados por el repositorio, el código o registros fechados. La cobertura porcentual no medida se declara como límite dentro de 5.12 y no impide acreditar la ejecución de las tres suites. La confirmación del SHA realmente desplegado en producción sigue siendo una verificación externa pendiente y no se presume en esta matriz.

