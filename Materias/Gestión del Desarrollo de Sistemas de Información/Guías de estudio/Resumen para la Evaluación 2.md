# 📗 Resumen para la Evaluación 2 — Proyectos y Procesos (GDSI)

> **Evaluación 2: lunes 30/11, presencial** (clase 13, cierre de la materia). Recuperatorio: **lunes 14/12**, en el mismo horario que el primer llamado a final. Quien recupere esa fecha rinde el final en **febrero**.
> Entran los bloques de **Proyectos** y **Procesos**: las clases 10 a 13 del cronograma, que son las **guías [10](10%20-%20Gesti%C3%B3n%20de%20proyectos.md), [11](11%20-%20Estimaciones%2C%20seguimiento%20y%20control.md), [12](12%20-%20Gesti%C3%B3n%20por%20flujo%20-%20Kanban.md) y [13](13%20-%20Mejora%20de%20procesos%20II%20e%20indicadores%20%28Toyota%20Kata%29.md)**. Se apoyan en lo de la [guía 09](09%20-%20Mejora%20y%20m%C3%A9tricas.md) (métricas y retrospectivas), que vuelve a aparecer acá.
>
> **De dónde sale este resumen:** del material que la cátedra subió al campus el **24/11** "para el bloque de Proyectos y Procesos, que entra en la Evaluación 2":
> - la **Guía de ejercicios (Proyecto y Proceso) v1.0**, que dice **qué tenés que poder hacer** (objetivos PROY-… y FLU-…) y trae ejercicios sobre el caso **Centro de Salud Norte**;
> - las prelecturas de **Gestión de proyectos** (charter, WBS, stakeholders), **Estimaciones**, **Gestión de la integración y de las contrataciones** (nueva) y **Kanban and Scrum** (Kniberg y Skarin);
> - el material del 23/11: **Toyota Kata** (cuadernillo de Kleer) e **indicadores** (slides de la clase 8 y la guía DORA de las **cinco** métricas);
> - la página **Riesgos de producto: modelo DVF**.
>
> Además, se cruzó con los **apuntes de un alumno de 1C 2026** (Notion público, "Práctica para el segundo parcial", ver [Material extra](../Material%20extra/README.md)). Su contenido ya estaba en las guías 08 a 13; lo que este resumen no tenía (método Kanban y STATIK, takt time y Monte Carlo, por qué y qué mejorar, indicadores anticipatorios) se sumó acá, y sus errores están marcados con ⚠️.
>
> ⚡ **Para la última lectura:** el [Machete para la Evaluación 2](Machete%20para%20la%20Evaluaci%C3%B3n%202.md) condensa lo indispensable en pocas páginas.
>
> Los PDF del campus no se suben al repo: acá va todo resumido con palabras propias.

**Leyenda:**
- 🔴 = la guía de ejercicios de la cátedra lo pide explícitamente como objetivo;
- 🟠 = importante, aparece en las prelecturas;
- 🟢 = complementario, baja probabilidad;
- ✍️ = ejercicio de la guía de la cátedra con respuesta modelo (propia, no hay resolución oficial).

---

## 🗓️ Qué entra y cómo estudiarlo

### Cómo va a ser (lo que se puede deducir)

- **No hay evaluaciones 2 anteriores** en el repo. Lo más parecido es la **Evaluación 1 de este cuatrimestre** ([ClubPlay](Evaluaciones%20anteriores%20resueltas.md#evaluación-1-del-26102026-2c-2026--caso-clubplay)): **todo aplicado a un caso**, múltiple choice **con justificación** y sin definiciones de memoria.
- La guía de ejercicios usa **dos casos encadenados** del Centro de Salud Norte: primero el **proyecto** de construir el sistema de turnos; después el **equipo de mantenimiento** del sistema ya en producción. Es muy probable que el examen tenga un caso parecido.
- La cátedra aclara el foco de los dos bloques:
  - **Proyecto:** *"comprender para qué sirve cada herramienta y cuándo aplicarla, **no ejecutar cálculos**"*.
  - **Proceso:** *"diseñar e interpretar, no calcular"*. Las métricas **se leen y se discuten** (qué incentivan, qué esconden), **nunca se calculan con fórmulas**. El tablero se **diseña y se justifica**.
- Lo más probable entonces: **redactar** (un charter), **dibujar** (una WBS, un tablero Kanban, un cronograma), **elegir y justificar** (qué técnica de estimación, qué tipo de contrato, qué enfoque) y **criticar** (una métrica, una lista de tareas que se hace pasar por WBS, un plan).

> 📋 **Cómo corrige la cátedra** (lo que se vio en la Evaluación 1, [detalle](Evaluaciones%20anteriores%20resueltas.md#-cómo-corrigió-la-cátedra)):
> - se corrige el **razonamiento**: una respuesta distinta, **bien fundamentada y con las hipótesis explícitas**, vale igual;
> - un múltiple choice **sin justificar vale la mitad**;
> - las respuestas **genéricas** ("hacer un experimento", "mejorar la comunicación") cuentan a medias: hay que **nombrar la herramienta y decir cómo se usa en el caso**.

### Los temas, por prioridad

| # | Tema | Prioridad | Material del campus |
| --- | --- | --- | --- |
| [1](#1-encuadre-proyecto-producto-o-proceso-) | Encuadre: cuándo conviene el enfoque predictivo | 🔴 | Guía de ejercicios |
| [2](#2-charter-acta-de-constitución-y-stakeholders-) | Charter y stakeholders | 🔴 | Prelectura clase 10 (Malsam, Usmani) |
| [3](#3-wbs--edt-) | WBS / EDT | 🔴 | Prelectura clase 10 (Burek, PMI) |
| [4](#4-estimación-) | Estimación (técnicas tradicionales, Monte Carlo, story points, #NoEstimates) | 🔴 | Prelectura Estimaciones + tabla comparativa |
| [5](#5-planificación-del-wbs-al-cronograma-) | Planificación: del WBS al cronograma, control de cambios | 🔴 | Guía de ejercicios |
| [6](#6-gestión-de-la-integración-y-de-las-contrataciones-) | Gestión de la integración y de las contrataciones | 🟠 | Lectura nueva + cap. "Formalizando compromisos" |
| [7](#7-kanban-) | Kanban: tablero, WIP, pull, clases de servicio | 🔴 | Guía de ejercicios + Kniberg |
| [8](#8-kanban-vs-scrum-kniberg-y-skarin-) | Kanban vs. Scrum (Kniberg) | 🔴 | Kniberg, págs. 65-66 + caso de estudio |
| [9](#9-métricas-) | Métricas: gestión vs. calidad, buena métrica, efectos perversos, DORA | 🔴 | Guía de ejercicios + clase 8 + DORA |
| [10](#10-estimación-adaptativa-y-noestimates-) | Estimación adaptativa y #NoEstimates | 🔴 | Guía de ejercicios |
| [11](#11-mejora-de-prácticas-y-procesos-) | Mejora continua, refinamiento y retrospectiva | 🔴 | Guía de ejercicios |
| [12](#12-toyota-kata-) | Toyota Kata | 🟠 | Material del 23/11 (Kleer) |
| [13](#13-otros-temas-del-programa-) | Indicadores y sistemas de gestión, flujo de fondos, auditoría, riesgos DVF, Team Topologies, repaso de equipos | 🟢 | Cronograma (sin material propio en el campus) y varios |

### Lo que pide el cronograma, tema por tema

> Cada tema que el [cronograma v0.5](../Cronograma%202C%202026.md) nombra para las clases 10 a 13, y dónde está en este resumen.

| Clase | Tema del cronograma | Dónde está |
| --- | --- | --- |
| **10** (2/11) | Chartering, project charter | [§2](#2-charter-acta-de-constitución-y-stakeholders-) |
| | Gestión de alcance y stakeholders | [§2](#stakeholders-interesados) y [§5](#gestión-del-alcance-moscow-y-buffering) |
| | WBS | [§3](#3-wbs--edt-) |
| | MoSCoW y buffering | [§5](#gestión-del-alcance-moscow-y-buffering) |
| **11** (9/11, feriado) | Enfoques y métodos de estimación | [§4](#4-estimación-) y [§10](#10-estimación-adaptativa-y-noestimates-) |
| | Estimación relativa | [§4](#las-técnicas) (story points) |
| | #NoEstimates | [§10](#10-estimación-adaptativa-y-noestimates-) |
| | Seguimiento por producto | [§5](#seguimiento-y-control) |
| | Indicadores de gestión y de calidad | [§9](#9-métricas-) |
| **12** (16/11) | Tablero Kanban, límites de WIP | [§7](#7-kanban-) |
| | Diagrama de flujo acumulado (CFD) | [§7](#cómo-leer-el-diagrama-de-flujo-acumulado-cfd) |
| | Límites de control | [§7](#límites-de-control-el-gráfico-de-control) |
| | Kanban and Scrum (Kniberg) | [§8](#8-kanban-vs-scrum-kniberg-y-skarin-) |
| **23/11** (feriado) | Toyota Kata: improvement kata, condición objetivo, experimentos | [§12](#12-toyota-kata-) |
| | Indicadores y sistemas de gestión | [§9](#9-métricas-) y [§13](#indicadores-y-sistemas-de-gestión) |
| | Control del flujo de fondos | [§13](#control-del-flujo-de-fondos) |
| | Auditoría | [§13](#auditoría) |
| | Gestión de la integración y de las contrataciones | [§6](#6-gestión-de-la-integración-y-de-las-contrataciones-) |
| **13** (30/11) | Learning board y cierre del bloque de flujo | [§12](#learning-board-el-tablero-del-aprendiz) |
| **1** (24/8) | Administración y control de proyectos: alcance, tiempos, costos y calidad | [§1](#las-cuatro-variables-alcance-tiempo-costo-y-calidad) |

### Plan de estudio: del jueves 26/11 al lunes 30/11

| Día | Qué hacer | Tiempo |
| --- | --- | --- |
| **Jue 26/11** | Bloque **Proyecto**: secciones 1 a 5. Hacer los ✍️ **sin mirar** la respuesta: el charter, la WBS y el cronograma, dibujados en papel | 3 h |
| **Vie 27/11** | Sección 6 (**integración y contratos**) y sección 4 otra vez (la **tabla de técnicas**: tenés que poder discutirla) | 2 h |
| **Sáb 28/11** | Bloque **Proceso**: secciones 7 a 9. Dibujar el **tablero** del caso de mantenimiento con límites de WIP y justificarlos | 3 h |
| **Dom 29/11** | Secciones 10 a 12. Después, las [preguntas para practicar](#16-preguntas-para-practicar-sin-mirar) **sin mirar** | 3 h |
| **Lun 30/11** | Solo las tablas de [no confundir](#14-no-confundir) y los [errores típicos](#15-ojo-con-esto-errores-típicos) | 1 h |

---

## 🧵 Las 6 ideas que atraviesan los dos bloques

1. **Tres enfoques, no uno mejor que otro.** Producto (descubrir qué construir), proyecto (entregar un alcance conocido con fecha y presupuesto) y proceso (hacer fluir trabajo continuo). Cada uno **sirve en un contexto**. La pregunta típica es **cuál conviene y por qué**.
2. **El predictivo se apoya en supuestos.** El alcance **se puede definir de antemano** y **planificar al inicio agrega valor**. Si esos supuestos no se cumplen, el plan se vuelve una ficción cara.
3. **Alguien carga con el riesgo de que la estimación falle.** El tipo de contrato decide quién: el proveedor (precio fijo), el cliente (tiempo y materiales) o los dos (alcance variable).
4. **Menos trabajo empezado, más trabajo terminado.** El límite de WIP y el sistema pull fuerzan a **terminar antes de empezar** y dejan ver los cuellos de botella.
5. **Una métrica es buena si ayuda a decidir.** Atada a un **objetivo**, difícil de "gamear", que **invite a conversar y no a castigar**. Y siempre más de una, con **tensión entre ellas** (velocidad y estabilidad).
6. **Mejorar es un ciclo, no una decisión.** Observar → hipótesis → probar → evaluar → repetir. Es lo mismo en la retrospectiva, en Kanban y en Toyota Kata.

---

# Bloque Proyecto (enfoque predictivo / PMI)

## 1. Encuadre: proyecto, producto o proceso 🔴

> **Objetivos:** PROY-0.1 (distinguir los enfoques y reconocer cuándo conviene el predictivo) y PROY-0.2 (explicitar sus supuestos y sus límites ante el cambio).

| | **Producto** | **Proyecto** (predictivo) | **Proceso** (flujo) |
| --- | --- | --- | --- |
| **Pregunta que responde** | ¿Qué conviene construir? | ¿Cómo entregamos este alcance a tiempo y en presupuesto? | ¿Cómo hacemos fluir un trabajo que no termina? |
| **Duración** | Continua | Inicio y fin definidos | Continua |
| **Incertidumbre** | Alta: se **aprovecha** experimentando | Baja: se intenta **eliminar** planificando | Trabajo impredecible pero repetitivo |
| **Éxito** | Resultados (outcome): uso, satisfacción, negocio | Alcance, plazo y costo cumplidos | Flujo predecible y sano |
| **Cambios** | Esperados, motor del aprendizaje | Excepcionales, por **control de cambios** | Entran cuando hay capacidad (pull) |
| **Herramientas** | Experimentos, story map, Scrum | Charter, WBS, estimación, cronograma | Kanban, métricas de flujo, mejora continua |
| **Equipo** | **Estable**: se queda con el producto y aprende el dominio | **Temporal**: se arma para el proyecto y se disuelve al terminar | Estable |
| **Plata** | **"En escalera"**: inversiones chicas que devuelven valor desde temprano | **"Pozo"**: se invierte todo y el valor llega recién con la entrega final | Costo continuo, valor en cada entrega |

> ⚠️ Los apuntes de 1C 2026 asocian "proyecto" con "cascada basada en el PMI". El **PMBOK no prescribe cascada**: desde la 6.ª edición incorpora enfoques adaptativos, y la 7.ª se organiza en principios y dominios de desempeño. Lo que la materia llama "proyecto" es el **enfoque predictivo**, que el PMBOK describe como una de las opciones.

### Las cuatro variables: alcance, tiempo, costo y calidad

La clase 1 presentó la administración de proyectos como el control de **alcance, tiempos, costos y calidad**. Están atadas (el "triángulo de hierro"):
- si fijás **tiempo y alcance**, sube el **costo** (más gente, horas extra);
- si fijás **tiempo y costo**, el que se ajusta es el **alcance**;
- **si fijás los tres, se sacrifica la calidad**, y casi nunca se dice en voz alta.

> 🔑 El enfoque **predictivo** intenta fijar el alcance y derivar tiempo y costo. El **ágil** fija tiempo y costo (equipo e iteraciones) y deja **variable el alcance**. Ninguno negocia la calidad a propósito.

**Cuándo conviene el enfoque predictivo:**
- alcance **estable y conocible**;
- **baja incertidumbre** (se hizo algo parecido antes);
- **contratos cerrados** (precio y fecha fijos);
- **cumplimiento o regulación** que pide documentación y planes aprobados.

**Sus supuestos y sus límites:**

| Supuesto | Qué pasa si no se cumple |
| --- | --- |
| El alcance **se puede definir** por adelantado | Se congela un alcance que después no sirve, o cada cambio es una renegociación |
| **Planificar al inicio agrega valor** | Se invierte mucho en un plan que queda viejo enseguida |
| Los cambios son **excepciones** | El control de cambios se vuelve un cuello de botella |

### ✍️ Ejercicio 1 de la guía: dos variantes del Centro de Salud Norte

> **(a)** Digitalizar la gestión de turnos actual, con fecha límite por la campaña de vacunación. **(b)** Una plataforma de salud digital ambiciosa (teleconsulta, seguimiento de tratamientos) donde no se sabe qué usarían los pacientes. ¿Qué enfoque conviene en cada una?

- **(a) Por proyecto.**
  - El alcance es **conocido**: se digitaliza un proceso que ya existe (sacar y cancelar turnos, agendas, recordatorios, reportes).
  - Hay **fecha límite** (la campaña, en ~5 meses) y **presupuesto fijo**.
  - Los supuestos del predictivo **se cumplen razonablemente**: se puede definir el alcance de antemano, y planificar al inicio sirve para llegar a la fecha.
- **(b) Por producto.**
  - El problema es **qué construir**: no se sabe qué usarían los pacientes. Ese es el primer supuesto del predictivo que **no se cumple**.
  - Planificar todo al inicio sería planificar sobre suposiciones. Conviene **descubrir**: entrevistas, prototipos, *fake door* para la teleconsulta, un piloto chico.
  - Después, desarrollo iterativo e incremental.

### ✍️ Ejercicio 2 de la guía: precio cerrado y fecha fija con necesidades sin definir

> La dirección exige precio cerrado y fecha fija, pero no está definido qué reportes quiere, cómo serán los recordatorios ni cómo se integra con el padrón.

- **Supuesto que se fuerza:** que el alcance **se puede definir por adelantado**. Hay partes que todavía nadie sabe cómo van a ser.
- **Riesgos:**
  - **para el proveedor:** estimar algo indefinido. Si estima bajo, pierde plata; si estima alto (con mucho colchón), pierde el contrato o encarece todo;
  - **para el Centro:** recibir lo que se escribió en el contrato y no lo que necesitaba. Cada aclaración se vuelve un **pedido de cambio** con costo extra;
  - **para los dos:** conflictos y desgaste por "eso no estaba en el alcance";
  - **técnico:** la **integración con el padrón** es la mayor incógnita y está en el camino de todo.
- **Alternativa** (combinar):
  - **fijar fecha y presupuesto, y dejar variable el alcance**, priorizado con **MoSCoW**: los *Must* son sacar y cancelar turnos, las agendas, la integración con el padrón y la normativa; los reportes y los detalles de los recordatorios pueden ser *Should* o *Could*;
  - **partir el contrato**: una etapa corta de relevamiento y una prueba técnica de la integración con el padrón, y recién después cerrar el precio del resto;
  - un **buffer** de alcance o de tiempo antes de la campaña.

---

## 2. Charter (acta de constitución) y stakeholders 🔴

> **Objetivos:** PROY-CH.1 a CH.4. Prelecturas: W. Malsam, *How to Write a Project Charter*; F. Usmani, *How to Identify Project Stakeholders*.

### Qué es y para qué sirve

- **Para qué sirve:** **autoriza formalmente** el proyecto, **designa al PM** (project manager) y le da **autoridad sobre los recursos**.
- **Cuándo:** al **inicio**. Es el primer documento del proyecto y el marco de todos los demás.
- **Quién lo firma:** el **sponsor** o la dirección que pone la plata.

### Qué tiene (componentes mínimos según la cátedra)

| Componente | Qué dice | Ejemplo (Centro de Salud Norte) |
| --- | --- | --- |
| **Justificación / caso de negocio** | Por qué se hace | Sobreturnos, demoras y ausentismo por la gestión manual |
| **Objetivos medibles** | Qué se logra, con número | Bajar el ausentismo del 20% al 10% en 6 meses; 60% de turnos sacados online |
| **Alcance de alto nivel** | Qué entra y qué **no** | Entra: turnos online, agendas, recordatorios, reportes. No entra: teleconsulta, historia clínica |
| **Interesados clave** | Quiénes afectan o son afectados | Dirección, recepción, profesionales, pacientes, área de sistemas del padrón |
| **Riesgos de alto nivel** | Las amenazas principales | Integración con el padrón, normativa de datos de salud, adopción por los pacientes mayores |
| **Hitos de alto nivel** | Las fechas importantes | Piloto en un consultorio; operativo antes de la campaña de vacunación |
| **Presupuesto** | Cuánto se puede gastar | El monto fijado por la dirección |
| **Criterios de éxito** | Cómo se sabe si salió bien | Operativo antes de la campaña, dentro del presupuesto, con los objetivos medibles cumplidos |
| **PM y su autoridad** | Quién conduce y qué puede decidir | PM designado, que puede asignar al equipo y aprobar cambios menores |

### Charter vs. otros documentos (PROY-CH.4)

| Documento | Qué decide | Ejemplo |
| --- | --- | --- |
| **Charter** | **Que el proyecto existe**, para qué, quién lo conduce y el marco general | Objetivos, PM, presupuesto total, hitos |
| **Enunciado de alcance** | **Qué** se entrega en detalle: entregables, criterios de aceptación, exclusiones | "El paciente puede cancelar hasta 2 h antes" |
| **Plan del proyecto** | **Cómo y cuándo**: cronograma, recursos, costos por actividad, plan de riesgos y de comunicación | Gantt, horas por persona |

> 🔑 **El charter no baja al detalle.** Si ves tareas, responsables por tarea, cronograma día por día u horas por persona, eso **no** es charter: es planificación.

### ✍️ Ejercicio 2 de la guía: clasificar elementos

| Elemento | ¿Charter? | Dónde va si no |
| --- | --- | --- |
| Objetivos a lograr | ✅ | |
| Designación del PM y su nivel de autoridad | ✅ | |
| Justificación / caso de negocio | ✅ | |
| Interesados clave | ✅ | |
| Hitos de alto nivel | ✅ | |
| Lista detallada de tareas con responsables | ❌ | WBS y plan del proyecto |
| Cronograma día por día | ❌ | Cronograma (plan) |
| Asignación de horas por persona y tarea | ❌ | Plan de recursos |

**Qué decide el charter:** que el proyecto se hace, para qué, con qué límites, con cuánta plata y quién lo conduce. **Qué queda para después:** el **cómo** y el **cuándo detallado**, que el PM arma con la autoridad que le da el charter.

### Stakeholders (interesados)

- **Quiénes son:** todas las personas o grupos que **afectan o son afectados** por el proyecto. No solo el cliente: usuarios, sponsors, el equipo, otras áreas, reguladores, proveedores.
- **Cómo se gestionan:**
  1. **Identificarlos** temprano (con el charter, entrevistas, organigrama, proyectos parecidos).
  2. **Analizarlos** con la matriz **poder × interés**:

| | **Poco interés** | **Mucho interés** |
| --- | --- | --- |
| **Mucho poder** | Mantener satisfecho | **Gestionar de cerca** |
| **Poco poder** | Monitorear | Mantener informado |

  3. Registrarlos (**registro de interesados**) y decidir **cómo y cada cuánto** comunicarse con cada uno.
- **Error típico:** olvidar a alguien con poder que aparece tarde (en el caso, el área legal por la **normativa de datos de salud**, o sistemas del **padrón**).

---

## 3. WBS / EDT 🔴

> **Objetivos:** PROY-WBS.1 a WBS.4. Prelectura: P. Burek, *The ABC basics of the WBS* (PMI).

**Qué es:** la **Estructura de Desglose del Trabajo** (*Work Breakdown Structure*). Descompone **todo** el trabajo del proyecto en **entregables**, en forma jerárquica, hasta llegar a piezas manejables: los **paquetes de trabajo**.

**Para qué sirve:** es la base de la **estimación** (se estima cada paquete), de la **planificación** (los paquetes se secuencian en el cronograma) y del **control** (se sigue el avance por paquete).

**Sus reglas:**
- **Regla del 100%:** la WBS incluye **todo** el trabajo del alcance, y **nada más**. Cada nivel suma exactamente el 100% de su padre. También entra la **gestión del proyecto**.
- **Orientada a entregables:** sustantivos (*"Módulo de recordatorios"*), no verbos (*"Programar los recordatorios"*).
- **No es un cronograma:** **no muestra orden ni tiempo**. La secuencia y las duraciones vienen después.
- **Sin solapamientos:** cada trabajo está en un solo lugar.

### ✍️ Ejercicio 1 de la guía: WBS del sistema de turnos

```text
1. Sistema de turnos del Centro de Salud Norte
├── 1.1 Gestión del proyecto
│   ├── 1.1.1 Charter y plan
│   └── 1.1.2 Seguimiento e informes
├── 1.2 Portal de turnos para pacientes
│   ├── 1.2.1 Alta de turno
│   ├── 1.2.2 Cancelación de turno
│   └── 1.2.3 Consulta de mis turnos
├── 1.3 Gestión de agendas
│   ├── 1.3.1 Administración de agendas (recepción)
│   └── 1.3.2 Agenda del día (profesionales)
├── 1.4 Recordatorios automáticos
├── 1.5 Reportes de ocupación
├── 1.6 Integración con el padrón de pacientes
├── 1.7 Cumplimiento de la normativa de datos de salud
└── 1.8 Puesta en marcha
    ├── 1.8.1 Ambiente productivo
    ├── 1.8.2 Capacitación del personal
    └── 1.8.3 Soporte inicial
```

**Chequeo del 100%:** están las cinco necesidades (turnos online, agendas, recordatorios, reportes, consulta del profesional), las dos restricciones (padrón y normativa), la puesta en marcha y la gestión. Las **pruebas** van dentro de cada entregable, que se considera terminado cuando está probado. También se puede agregar un entregable "Pruebas integrales" con su informe.

### ✍️ Ejercicio 2 de la guía: "esta lista es nuestra WBS"

> Relevar requerimientos → Diseñar la base de datos → Programar el alta → Programar la cancelación → Programar los recordatorios → Integrar con el padrón → Probar → Capacitar → Poner en producción.

**Por qué no es una WBS:**
1. Son **actividades** (verbos), no **entregables**.
2. Está **ordenada por fecha**: es un cronograma o una lista de tareas. La WBS no tiene secuencia.
3. Está descompuesta **por etapas temporales** (relevar, diseñar, programar, probar), no por **partes del sistema**.
4. **No cumple la regla del 100%:** faltan los **reportes de ocupación**, la **agenda de los profesionales**, la **normativa** y la **gestión del proyecto**.

**Cómo convertirla:** agrupar por **componente del sistema**. "Programar el alta" y "programar la cancelación" pasan a ser parte del entregable **1.2 Portal de turnos para pacientes**. "Diseñar la base de datos" queda **adentro** de los entregables que la usan, o como un entregable técnico propio.

---

## 4. Estimación 🔴

> **Objetivos:** PROY-EST.1 a EST.3. Prelectura: artículos de PM Academy (paramétrica vs. análoga), OBS (12 técnicas), Asana (Monte Carlo y story points) e InfoQ (#NoEstimates). La cátedra dice que **alcanza con leer una alternativa por tema**.

### Esfuerzo, duración y costo (PROY-EST.1)

| Qué se estima | Unidad | Ejemplo |
| --- | --- | --- |
| **Esfuerzo** | Horas-persona | "El alta de turno lleva 120 horas-persona" |
| **Duración** | Tiempo calendario | "Con 2 personas, 2 semanas (con reuniones y otras tareas)" |
| **Costo** | Plata | "120 h × valor hora, más licencias" |

> 🔑 **Esfuerzo ≠ duración.** La duración depende de cuánta gente, con qué dedicación y de las esperas. Y no escala lineal: duplicar la gente no divide la duración a la mitad (hay que coordinar).

### Las técnicas

| Técnica | Cómo funciona | Cuándo usarla |
| --- | --- | --- |
| **Análoga** (*top-down*) | Comparar con un proyecto parecido ya hecho y ajustar a ojo | Al **inicio**, con poca información, para decidir si conviene encarar |
| **Paramétrica** | Un dato histórico **por unidad** × cantidad (por ejemplo, horas por pantalla × cantidad de pantallas) | Cuando hay **datos históricos** y el trabajo es repetitivo y escalable |
| **Bottom-up** (sobre la WBS) | Estimar **cada paquete de trabajo** y sumar | Con la **WBS armada** y el alcance claro. Es la más detallada y la que más esfuerzo lleva |
| **PERT (3 puntos)** | Optimista, más probable y pesimista: E = (O + 4M + P) / 6 | Paquetes con **incertidumbre**, para dar un **rango** y no un número |
| **Delphi** | Rondas **anónimas** de expertos, con devolución, hasta converger | Sin datos históricos, con expertos disponibles. Evita que el más jerárquico arrastre a los demás |
| **Monte Carlo** | **Simular** miles de veces con distribuciones o datos históricos y dar **probabilidades** ("85% de terminar antes del 15/3") | Decisiones importantes con **datos** de duración o de flujo |
| **Story points** | Tamaño **relativo** entre ítems (Fibonacci, planning poker) | Equipos ágiles estables que miden su **velocidad** |
| **#NoEstimates** | No estimar ítem por ítem: partir en ítems chicos y parecidos y **proyectar con lead time y throughput** reales | Flujo continuo, ítems chicos, datos de flujo estables |

> Las fórmulas (PERT, paramétrica) conviene conocerlas para entender la técnica, pero la cátedra dice que **no se piden cálculos**.

### 🔴 La tabla comparativa de la cátedra (y por qué "desafiarla")

La prelectura trae una tabla **generada con IA** y pide **"desafiar cada afirmación"**. La guía de ejercicios la usa en un ejercicio. Conviene saberla y poder discutirla:

| Técnica | Época | Enfoque | Precisión | Esfuerzo | ¿Qué discutirle? |
| --- | --- | --- | --- | --- | --- |
| Análoga | Tradicional | Histórico | Baja | Bajo | Si el proyecto de referencia es **muy parecido** y del **mismo equipo**, puede ser bastante buena |
| Paramétrica | Tradicional | Estadístico | Media-Alta | Medio | Solo si el parámetro **escala de verdad** (no todas las pantallas cuestan lo mismo) y los datos son del contexto |
| PERT (3 puntos) | 1950s | Probabilístico | Alta | Alto | No es "más precisa": **hace explícita la incertidumbre**. Vale lo que valgan las tres estimaciones |
| Delphi | 1950s | Consenso de expertos | Media | Alto | El consenso no garantiza acierto: si todos comparten el mismo sesgo, convergen al error |
| Monte Carlo | 1940s-90s | Simulación | Muy alta | Muy alto | La precisión depende **de los datos de entrada** ("basura entra, basura sale"). Con datos de throughput y una herramienta, **el esfuerzo es bajo** |
| Story points | 2000s | Relativo | Media | Medio | No se pueden **comparar entre equipos** ni convertir directo a horas |
| #NoEstimates | 2010s | Empírico | Variable | Bajo | "Variable" es correcto: funciona si el flujo es **estable** y los ítems son **de tamaño parecido**. Sin historia, no hay de dónde proyectar |

> 💡 **La pregunta de fondo:** ¿cuándo **se justifica pagar el esfuerzo** de una técnica más precisa? Cuando **la decisión que depende de la estimación es cara** (un contrato a precio fijo, una fecha inamovible) y **hay información** para que esa precisión sea real. Si la decisión es barata o no hay datos, una estimación rápida alcanza.

### Estimación vs. presupuesto (lo que se dio en clase)

- La **estimación** es un **pronóstico**: idealmente un **rango** ("entre 3 y 5 semanas").
- El **presupuesto** (o compromiso) es una **decisión de negocio** que suma un margen por riesgo ("lo comprometemos en 6").
- **Las estimaciones no se negocian.** Si comercial necesita un precio más bajo para ganar, baja el **margen** (una decisión comercial válida y explícita), **no la estimación** (*Construcción de software*, "Formalizando compromisos").
- Un buen estimador es **insesgado**: erra igual por exceso que por defecto. Si se premia "cumplir la estimación", la gente infla.

### ✍️ Ejercicio 1 de la guía: qué técnica en cada situación

| Situación | Técnica | Qué se estima |
| --- | --- | --- |
| **Arranque**, con poca información del sistema completo | **Análoga** (con otro sistema de turnos o un proyecto parecido) o **juicio de expertos / Delphi** si no hay referencias | **Costo y duración totales**, en rango, para decidir si se encara |
| **Módulo de recordatorios**, muy parecido a uno que el equipo ya hizo | **Análoga** con ese módulo, o **paramétrica** si hay datos por unidad (horas por tipo de recordatorio) | **Esfuerzo** |
| **Paquete bien definido** ("alta de turno por el paciente") | **Bottom-up** sobre sus tareas, con **PERT** si hay incertidumbre | **Esfuerzo**, y de ahí la **duración** según quién lo hace |

### ✍️ Ejercicio 2 de la guía: dos momentos del proyecto

- **(a) Propuesta inicial, con muy poca información, para decidir si conviene encararlo.**
  - **Análoga** (bajo esfuerzo) y, si no hay proyectos comparables, **Delphi**.
  - **Por qué:** la decisión es "¿vale la pena?", y para eso alcanza un **orden de magnitud**. Pagar el esfuerzo de una técnica precisa no tiene sentido: no hay WBS ni datos sobre los cuales ser precisos. La precisión sería **falsa**.
- **(b) Planificación detallada, ya aprobado y con la WBS construida.**
  - **Bottom-up** sobre los paquetes de la WBS y **PERT** en los más inciertos (la **integración con el padrón**, la **normativa**).
  - **Por qué:** ahora sí hay información, y la decisión es cara: **fecha inamovible** (la campaña) y **presupuesto fijo**. Conviene saber con qué **margen** se llega.
  - **Monte Carlo** se justificaría solo con datos para alimentarlo y si hiciera falta decir "con qué probabilidad llegamos".

---

## 5. Planificación: del WBS al cronograma 🔴

> **Objetivos:** PROY-PLAN.1 a PLAN.3.

**Los pasos:**
1. De cada paquete de la WBS salen **actividades**.
2. Se **secuencian**: qué depende de qué. La dependencia más común es **fin → inicio**: B no empieza hasta que termina A.
3. Se estiman **duraciones**.
4. Se marcan **hitos**: momentos clave **sin duración** (un entregable aprobado, la puesta en marcha).
5. Se representa en un **Gantt** (barras en el tiempo, se lee fácil) o una **red de actividades** (muestra mejor las dependencias).
6. Se identifica el **camino crítico**: la cadena más larga de dependencias. Define la duración total: **cualquier atraso ahí atrasa el proyecto**. Las actividades fuera de él tienen **holgura**.

### ✍️ Ejercicio 1 de la guía: cronograma del sistema de turnos

| ID | Paquete | Semanas | Depende de | Empieza | Termina | Holgura |
| --- | --- | --- | --- | --- | --- | --- |
| A | Relevamiento y diseño general | 2 | — | 0 | 2 | 0 |
| B | Base de datos y modelo de datos | 1 | A | 2 | 3 | 0 |
| C | Módulo de turnos (alta y cancelación) | 3 | B | 3 | 6 | 0 |
| D | Integración con el padrón | 2 | B | 3 | 5 | **2** |
| E | Recordatorios automáticos | 2 | C | 6 | 8 | 0 |
| F | Reportes de ocupación | 1 | C, D | 6 | 7 | **1** |
| G | Pruebas integrales | 2 | E, F | 8 | 10 | 0 |
| H | Capacitación y puesta en marcha | 1 | G | 10 | 11 | 0 |

```mermaid
flowchart LR
    A["A · Relevamiento<br/>2 sem"] --> B["B · Base de datos<br/>1 sem"]
    B --> C["C · Turnos<br/>3 sem"]
    B --> D["D · Padrón<br/>2 sem"]
    C --> E["E · Recordatorios<br/>2 sem"]
    C --> F["F · Reportes<br/>1 sem"]
    D --> F
    E --> G["G · Pruebas<br/>2 sem"]
    F --> G
    G --> H["H · Puesta en marcha<br/>1 sem"]
    H --> M(["🏁 Operativo"])
    style A fill:#fdd
    style B fill:#fdd
    style C fill:#fdd
    style E fill:#fdd
    style G fill:#fdd
    style H fill:#fdd
```

- **Camino crítico: A → B → C → E → G → H = 11 semanas** (en rojo). Los otros caminos: A-B-C-F-G-H = 10 y A-B-D-F-G-H = 9.
- **Hitos:**
  - diseño aprobado (semana 2);
  - módulo de turnos listo (semana 6);
  - sistema probado (semana 10);
  - **operativo (semana 11)**.
- **Contra la fecha:** ~5 meses son unas 21 semanas, así que quedan **~10 semanas de margen** para la campaña. Ese margen es un **buffer**: no conviene regalarlo.
- **Lo que hay que mirar:** la **integración con el padrón** (D) tiene holgura de 2 semanas, pero es el **mayor riesgo técnico**. Si se atrasa más de 2 semanas, pasa a ser crítica. Conviene empezarla apenas termine B y, mejor todavía, hacer una prueba técnica durante A.

### ✍️ Ejercicio 2 de la guía: a mitad del proyecto piden teleconsulta

**Impacto en el plan:**

| Variable | Qué le pasa |
| --- | --- |
| **Alcance** | Aparece un entregable nuevo y grande en la WBS, con normativa extra (consulta médica a distancia) |
| **Tiempo** | Actividades nuevas, probablemente en el camino crítico. Se come el margen hasta la campaña |
| **Costo** | Más esfuerzo con **presupuesto fijo** |
| **Riesgo** | Tecnología y normativa nuevas, y además se pone en riesgo lo que ya estaba comprometido |

**Cómo lo gestiona el enfoque predictivo: control integrado de cambios.**
1. Se presenta una **solicitud de cambio** formal.
2. Se **analiza el impacto en todas las áreas** (alcance, tiempo, costo, riesgo, calidad).
3. **Decide** quien tiene autoridad: el sponsor o un comité de cambios.
4. Si se aprueba, se actualizan la **línea base** y los planes. Si no, se rechaza o se posterga para una fase 2.

**Recomendación razonable:** **postergar la teleconsulta** a otro proyecto o a una segunda etapa. Encima, es exactamente el tipo de iniciativa incierta que conviene encarar **por producto** (variante b del ejercicio 1).

**Qué limitación evidencia:** el plan predictivo **asume un alcance estable**. Un cambio grande obliga a **replanificar** y **renegociar**, es **caro y lento**, y por eso el enfoque **tiende a resistir** el cambio aunque el cambio aporte valor.

### Gestión del alcance: MoSCoW y buffering

> Están en el cronograma de la clase 10. Ya se vieron en riesgos (clase 7), y acá se aplican al **alcance de un proyecto**.

- **Gestión del alcance:** acordar **qué entra y qué no** (también lo que queda afuera, explícitamente) y **controlar que no crezca sin decisión**. El enemigo es el ***scope creep***: agregados chicos, "ya que estamos", que nadie aprueba formalmente pero que se comen el tiempo y la plata.
- **MoSCoW** prioriza el alcance:
  - **Must:** sin esto el proyecto no cumple su objetivo;
  - **Should:** importante, pero hay un rodeo posible;
  - **Could:** deseable, es lo primero que se cae;
  - **Won't (this time):** acordado que **esta vez no** entra (y queda escrito, lo que evita discusiones).
- **Buffering:** un **colchón explícito** para lo imprevisto:
  - de **tiempo** (las ~10 semanas de margen hasta la campaña);
  - de **alcance** (los *Could*: si algo se complica, se caen ellos y los *Must* llegan);
  - de **presupuesto** (una reserva de contingencia).
- **Cómo se relacionan:** MoSCoW **crea** el buffer de alcance. Si todo es *Must*, no hay de dónde recortar.

> 🔑 Un buffer **no es inflar cada estimación** "por las dudas": esos colchones escondidos se consumen solos (ley de Parkinson: el trabajo se expande hasta llenar el tiempo disponible). Es un colchón **explícito y compartido**, y se mira **cuánto se consumió** contra cuánto se avanzó.

**En el Centro de Salud Norte:**

| Prioridad | Alcance |
| --- | --- |
| **Must** | Sacar y cancelar turnos online, agendas de recepción, agenda del día del profesional, integración con el padrón, normativa de datos de salud |
| **Should** | Recordatorios automáticos (bajan el ausentismo, que es la justificación del proyecto, pero se pueden mandar a mano un tiempo) |
| **Could** | Reportes de ocupación detallados (al principio alcanza con una planilla exportada) |
| **Won't** | Teleconsulta, seguimiento de tratamientos |

### Seguimiento y control

> Cronograma de la clase 11: "seguimiento por producto" e "indicadores de gestión y de calidad".

- **Seguimiento por producto:** el avance se mide por **entregables terminados y aceptados**, no por tareas empezadas, horas consumidas ni "% de avance" declarado.
  - **Por qué:** el "% de avance" engaña. Un proyecto puede estar "al 90%" durante meses, porque lo último (integrar, probar, corregir) es lo más difícil de estimar.
  - **Herramienta típica:** un gráfico ***burn-up***: el **alcance total** y lo **terminado**, en el tiempo. Muestra el avance **y también los cambios de alcance** (la línea de arriba sube).
- **Curva en Z:** la entrega no es lineal. El primer ~20% es lento (aprendizaje, ambientes), el ~60% del medio va a ritmo sostenido y el último ~20% vuelve a ser lento (defectos, cierre). Proyectar con el ritmo del principio o del medio engaña.
- **En el enfoque predictivo:** se compara el avance **real contra la línea base** del plan (alcance, cronograma y costo) y se decide cómo corregir. Si el desvío exige cambiar la línea base, entra por **control de cambios**.
- **Qué seguir** (lo que se dio en clase):
  - **producto:** satisfacción, uso por característica, resultados de negocio;
  - **proceso:** avance y métricas de flujo y de DORA;
  - **equipo:** satisfacción, rotación.
- **Indicadores de gestión y de calidad:** los de gestión dicen **cuánto y qué tan rápido** se avanza; los de calidad, **qué tan bien** sale lo que se entrega. Detalle en la [§9](#9-métricas-).

---

## 6. Gestión de la integración y de las contrataciones 🟠

> **Lectura nueva** subida el 24/11 ("15 minutos"). Obligatoria: *Construcción de Software: una mirada ágil*, cap. **"Formalizando compromisos"**. Las dos áreas vienen del **PMBOK** pero, según la cátedra, aplican también al enfoque de producto.

### Gestión de la integración

**Qué es:** el área que **coordina a todas las demás**. Cuando alcance, tiempo, costo, riesgo y calidad tiran para lados distintos, alguien decide y mantiene **el conjunto coherente**.

| Momento | En el enfoque **planificado** (PMBOK) | En el enfoque **ágil / de producto** |
| --- | --- | --- |
| **Inicio** | **Charter**: autoriza y fija el marco | Visión de producto, objetivo |
| **Planificación** | **Plan integrado**: junta los planes de cada área y verifica que sean compatibles | **El backlog priorizado** es el instrumento de integración: cada vez que se reordena se balancean valor, costo, riesgo y tiempo |
| **Quién decide** | El **líder de proyecto** | Buena parte la asume el **Product Owner** |
| **Ejecución** | Dirigir y monitorear: avance real vs. plan, correcciones | Review, métricas, replanificación en cada iteración |
| **Cambios** | **Control integrado de cambios**: todo cambio se evalúa en todas las áreas antes de aprobarse | **Continuo y barato**: el cambio entra en la próxima iteración. **Se protege el objetivo, no el plan** |
| **Cierre** | Aceptación formal, cierre de contratos, **lecciones aprendidas** | **Repartido**: cada incremento tiene su Definition of Done y su revisión |

> 🔑 **La integración no desaparece en ágil: cambia de lugar** (del plan y el comité al backlog y al Product Owner).

**Integración en sentido técnico:** en sistemas grandes o con partes físicas, juntar componentes hechos por distintos equipos o proveedores. **Cuanto más tarde se integra, más caro es descubrir que las partes no encajan.** Integrar seguido (y probar integrado) es también una **decisión de gestión**.

### Gestión de las contrataciones (adquisiciones)

Cubre todo lo que el equipo **no hace por sí mismo**: un proveedor que desarrolla un módulo, un paquete que se compra, un servicio en la nube, una persona contratada. También al revés: cuando **nosotros** somos el proveedor.

**Primera decisión: hacer o comprar (*make or buy*).** Se comparan **costo, tiempo, riesgo y control**. Comprar **acelera**, pero agrega **dependencia** de un tercero y **menos control** sobre la calidad y los cambios.

**Segunda decisión: qué tipo de contrato.** 🔴 El tipo de contrato define **quién carga con el riesgo de que la estimación falle**:

| Contrato | Cómo se paga | Quién asume el riesgo | Cuándo conviene |
| --- | --- | --- | --- |
| **Precio fijo** (llave en mano) | Monto cerrado por un alcance cerrado | El **proveedor** (y lo cobra con margen) | Alcance **claro y estable** |
| **Tiempo y materiales** (T&M) | Horas o personas efectivamente usadas | El **cliente** | Alcance **incierto o cambiante** |
| **Costo más honorario** | Costos reales + un fee o incentivo | **Compartido** | Trabajo nuevo, difícil de estimar |
| **Alcance variable / por iteración** | Precio por iteración o por equipo; el alcance se prioriza cada vez | **Compartido**; el cliente puede **cortar** cuando ya obtuvo el valor | Desarrollo **ágil** o por producto |

**Después de firmar también hay gestión:** seguimiento del proveedor, **criterios de aceptación** de lo que entrega y cierre del contrato. Un criterio de aceptación **acordado de antemano** evita la mayoría de los conflictos.

### "Formalizando compromisos" (*Construcción de software: una mirada ágil*) — lo esencial

- **La escena del capítulo:** un gerente anuncia que el proyecto será ágil y, en la misma reunión, que el alcance es intocable y no se aceptan cambios. **El contrato contradice la forma de trabajo**: eso es lo que hay que aprender a detectar.
- **Tiempo y materiales:**
  - es el **más compatible** con ágil: el cliente lleva el proyecto hacia donde más valor aporta;
  - **su trampa:** el cliente empieza explorando con total libertad y, cuando se acerca una fecha, **espera un producto completo** que nunca se planificó. El equipo "cumplió todo lo que se pidió", pero el cliente **no obtuvo lo que esperaba** y el proyecto fracasa igual;
  - **cómo se mitiga:** gestión activa, mantener al cliente **enfocado en sus objetivos** y mostrarle después de cada planificación **a qué distancia están los hitos** que le importan. Lo ágil es **predecible** si se usa así.
- **Precio fijo:**
  - **choca con ágil:** fija alcance, tiempo y costo de antemano y trata los cambios como **excepción** (con control de cambios burocrático);
  - **cómo se mitiga:**
    - **estimaciones realistas y no negociables** (separar la estimación del precio comercial);
    - **partir** el proyecto en contratos más chicos, negociando cada uno al terminar el anterior;
    - **aislar al equipo** de las tensiones contractuales;
    - **mucho foco en la planificación** y alertar los desvíos **lo antes posible**.
- **Grises:**
  - **T&M con tope** (*capped*): se cobra por hora, pero hay un tope **y** un alcance comprometido. Si se acaba la plata, igual hay que entregar. **La peor opción para el proveedor**;
  - **licitaciones:** la competencia presiona a bajar la estimación. **No ceder**: bajar el precio es una decisión comercial, no técnica.
- **Qué tiene un contrato compatible con ágil** (no existe "el contrato ágil"):
  - el **alcance** como un **objetivo compartido**, con el cliente adentro del equipo;
  - los **compromisos** en términos del **equipo** (composición, dedicación) y de la **forma de trabajo**, **incluidos los del cliente**;
  - las **estimaciones como lineamientos**, no como compromiso;
  - un **equipo de ventas que entienda** el desarrollo ágil.
- **Aunque el contrato no sea ágil:** que su espíritu **no se traslade al equipo**. Las penalidades del contrato no se pasan como penalidades al equipo, y no se abandona el *timeboxing* por presión de fechas.

### ✍️ Las preguntas de la lectura, respondidas

**Un cliente pide un sistema a precio fijo pero no sabe bien qué necesita. ¿Qué riesgos corre cada parte y qué contrato propondrías?**
- **Proveedor:** estimar algo indefinido. Si estima bajo, pierde plata; si estima alto, pierde el negocio. Va a cobrar un **margen alto** para cubrirse.
- **Cliente:** paga ese margen, recibe **lo que se escribió y no lo que necesitaba**, y cada aclaración se negocia como un cambio.
- **Propuesta:** **alcance variable por iteración** (fijar equipo, tiempo y costo por iteración, priorizar el alcance en cada una, con cláusula para **cortar** cuando ya tenga el valor). O **partir**: una etapa corta de descubrimiento a precio cerrado y después contratar la construcción con más información.

**¿Por qué un control de cambios "caro" (comité, formularios) tiene sentido en algunos proyectos y no en otros?**
- **Tiene sentido** cuando **cambiar es caro o riesgoso**: obra física, hardware, sistemas regulados (salud, aviación), contratos a precio fijo, muchos proveedores integrados. Ahí un cambio mueve todo y conviene evaluarlo bien antes.
- **No tiene sentido** cuando **cambiar es barato** (software con entrega continua, pruebas automatizadas) y la incertidumbre es alta: el comité frena el aprendizaje y cuesta más que el cambio mismo.

**Si tu equipo depende de una API que desarrolla otro proveedor, ¿qué acordarías por contrato y qué harías para integrar temprano?**
- **Por contrato:**
  - la **especificación de la interfaz** (contrato de la API) y su versionado;
  - **criterios de aceptación** con ejemplos;
  - **hitos de entrega intermedios** (no una sola entrega al final);
  - un **ambiente de prueba** disponible;
  - tiempos de respuesta ante errores.
- **Para integrar temprano:**
  - un **mock o simulador** de la API desde el día uno;
  - **pruebas de contrato** automatizadas;
  - integrar contra la primera versión parcial apenas exista;
  - seguir la dependencia como un **riesgo** explícito.

**En tu TP, ¿quién hacía la gestión de la integración? ¿Cuándo tuvieron que resignar alcance por una fecha?** Respondela con tu TP. La estructura: *"La integración la hacía [el Product Owner / el grupo en la planificación], **reordenando el backlog** antes de cada entrega. En la entrega [vX] resignamos [historia] porque [motivo], y la decisión fue [MoSCoW: pasó de Should a Could]"*.

---

# Bloque Proceso (gestión de flujo / Kanban)

## 7. Kanban 🔴

> **Objetivos:** FLU-KAN.1 a KAN.3. Material: Kniberg y Skarin, *Kanban and Scrum: making the most of both*, y la clase del 16/11 (tablero de Mural).

### Lo que prescribe Kanban (Kniberg): solo tres cosas

1. **Visualizar el flujo de trabajo** en un tablero.
2. **Limitar el WIP** (trabajo en curso) **por estado** del flujo.
3. **Medir el lead time** (y optimizar el proceso para que sea corto y predecible).

> Kniberg ordena los métodos por **cuántas reglas prescriben**: RUP (más de 120), XP (13), Scrum (9), **Kanban (3)**, "hacé lo que quieras" (0). **Menos reglas no es mejor ni peor**: es una herramienta más adaptable que obliga a decidir más cosas.

### El método Kanban: principios, prácticas y STATIK 🟠

> Esto no está en el material del campus de este cuatrimestre, pero la cátedra lo dio en 1C 2026 (apuntes de un alumno, [guía 12](12%20-%20Gesti%C3%B3n%20por%20flujo%20-%20Kanban.md)). Es la versión "completa" del método (David Anderson); las tres reglas de Kniberg son el núcleo.

**Tres principios de gestión del cambio:** Kanban no pide una transformación de golpe.
1. **Empezar con lo que se hace hoy**: se dibuja el proceso actual tal como es, sin cambiar roles ni nombres.
2. **Acordar buscar la mejora con cambios evolutivos**: pasos chicos y seguidos, no un *big bang*.
3. **Fomentar el liderazgo en todos los niveles**: cualquiera puede proponer una mejora, no solo el jefe.

**Seis prácticas** (cada una está desarrollada en las subsecciones de abajo):

| Práctica | Qué es | En este resumen |
| --- | --- | --- |
| **Visualizar** | El trabajo del conocimiento es invisible: el tablero lo muestra | [El tablero](#el-tablero-flu-kan1) |
| **Limitar el WIP** | Tope de ítems por estado | [El límite de WIP](#el-límite-de-wip-flu-kan2) |
| **Gestionar el flujo** | Mirar dónde se traba el trabajo y actuar sobre la causa | [Métricas del flujo](#las-métricas-del-flujo) y [CFD](#cómo-leer-el-diagrama-de-flujo-acumulado-cfd) |
| **Hacer explícitas las políticas** | Reglas visibles y acordadas: cuándo algo está "listo", quién mueve, cómo se prioriza | [El tablero](#el-tablero-flu-kan1) |
| **Bucles de retroalimentación** | Reuniones con cadencia: daily frente al tablero, revisión del servicio, retro | [Mejora](#11-mejora-de-prácticas-y-procesos-) |
| **Mejorar colaborativamente, evolucionar experimentalmente** | Cambios como experimentos con hipótesis; si no funciona, se vuelve atrás sin daño | [Mejora](#11-mejora-de-prácticas-y-procesos-) y [Toyota Kata](#12-toyota-kata-) |

**STATIK** (*Systems Thinking Approach to Introducing Kanban*): los pasos para diseñar el sistema Kanban de un servicio. Sirve como **guion para el ejercicio del tablero**:

| Paso | Pregunta | En el equipo de mantenimiento del Centro de Salud Norte |
| --- | --- | --- |
| 1. **Insatisfacción** | ¿Qué molesta, adentro y afuera? | Recepción se queja de que los pedidos tardan; el equipo vive apagando incendios |
| 2. **Demanda** | ¿Qué piden, quién y por dónde? | Bugs, pedidos chicos de recepción, cambios normativos, urgencias de producción |
| 3. **Capacidad** | ¿Cuánto y qué tan rápido entregamos hoy? | Throughput y lead time de las últimas semanas |
| 4. **Flujo de trabajo** | ¿Por qué estados pasa un pedido? | Entrada → Listo para empezar → En desarrollo → En pruebas → En producción |
| 5. **Clases de servicio** | ¿Qué tipos de pedido se tratan distinto? | Urgente, fecha fija, estándar, intangible |
| 6. **Diseño del sistema** | Tablero, límites, políticas, métricas y reuniones | El tablero del [ejercicio 1](#-ejercicio-1-de-la-guía-tablero-para-el-equipo-de-mantenimiento) |

### El tablero (FLU-KAN.1)

- **Las columnas son los estados reales del proceso**, no roles ni personas: "En pruebas", no "Tester"; "En desarrollo", no "Juan".
- Cada **tarjeta** es un ítem de trabajo (un pedido, un bug, una mejora).
- Las **políticas explícitas**: qué significa que algo esté "listo" para pasar de columna (Definition of Ready, Definition of Done), quién mueve las tarjetas, cómo se prioriza.
- Columnas partidas en **"en curso" / "terminado"** (por ejemplo, "Desarrollo: haciendo | hecho") para ver qué está esperando que lo tome el paso siguiente.

### El límite de WIP (FLU-KAN.2)

- **Qué es:** un tope de ítems por columna.
- **Qué fuerza cuando se alcanza:**
  - **terminar antes de empezar** ("dejá de empezar, empezá a terminar");
  - **ayudar** donde está trabada la cosa, en vez de tomar algo nuevo;
  - **exponer el cuello de botella**: si "En pruebas" está siempre lleno, el problema es ahí y se vuelve **visible**.
- **Cómo se elige el número:** no hay fórmula. Se arranca con algo razonable (cerca de la **cantidad de personas** que trabajan en esa etapa, o algo menos para fomentar el trabajo en pares) y **se ajusta experimentando**. Muy alto: no limita nada. Muy bajo: gente ociosa.

### El sistema pull (FLU-KAN.3)

- **Push:** se empuja trabajo según un plan, sin mirar si hay capacidad.
- **Pull:** el trabajo se **tira** desde la etapa siguiente **solo cuando hay lugar**.
- **La regla de decisión:** "¿puedo empezar algo nuevo?" → **solo si la columna a la que lo voy a mover tiene lugar debajo de su límite**. Si no hay lugar, ayudo a destrabar lo que ya está empezado.

### Clases de servicio

Distintos tipos de trabajo con **reglas distintas**, según su **costo de demora**:

| Clase | Ejemplo | Regla típica |
| --- | --- | --- |
| **Urgente (*expedite*)** | El sistema no deja cancelar turnos | Carril propio con **WIP = 1**, se toma ya, puede pasar por encima del límite **según una regla acordada de antemano** |
| **Fecha fija** | Un cambio que exige una norma desde el 1/3 | Se empieza con tiempo según su fecha |
| **Estándar** | Pedido de recepción, mejora | Por orden de prioridad (FIFO dentro de la prioridad) |
| **Intangible** | Deuda técnica, actualizar librerías | Cuando hay capacidad, con un cupo reservado |

> ⚠️ Los apuntes de 1C 2026 solo nombran la urgente y dicen que "puede ignorar el límite de WIP". Son **cuatro clases**, y la urgente no ignora el límite a voluntad: tiene **su propio carril y su propia regla**, acordados antes de que llegue el urgente.

### Las métricas del flujo

| Métrica | Qué mide |
| --- | --- |
| **Lead time** | Desde que el pedido **entra** (o se compromete) hasta que está **en producción**. Es lo que ve el cliente |
| **Cycle time** | Desde que **se empieza** a trabajar hasta que se termina |
| **Throughput** | Cuántos ítems se terminan por semana |
| **WIP** | Cuántos ítems hay empezados |
| **CFD** (diagrama de flujo acumulado) | Ítems por estado a lo largo del tiempo. **Si una banda se ensancha, ahí se acumula trabajo** (cuello de botella) |

> 🔑 **Ley de Little:** lead time promedio ≈ WIP / throughput. Si querés bajar el lead time sin trabajar más rápido, **bajá el WIP**. (Es la razón de fondo del límite de WIP. No hace falta calcular, pero sí entender la relación.)

### Cómo leer el diagrama de flujo acumulado (CFD)

Eje horizontal: el **tiempo**. Eje vertical: la **cantidad acumulada** de ítems que llegaron a cada estado. Cada estado es una **banda**.

| Lo que ves | Qué significa |
| --- | --- |
| **Distancia vertical** entre dos líneas, en un día | El **WIP** en ese estado ese día |
| **Distancia horizontal** entre la línea de entrada y la de terminado | El **lead time** aproximado |
| **Pendiente** de la línea de terminado | El **throughput** (más empinada = se termina más) |
| Una banda que **se ensancha** | Se **acumula** trabajo en ese estado: cuello de botella |
| La línea de terminado **plana** | No se está terminando nada |
| Bandas **parejas y paralelas** | Flujo **sano y estable** |
| La línea de entrada que sube **más rápido** que la de terminado | Entra más de lo que sale: el backlog crece y el lead time va a crecer |

![CFD con bandas apiladas mostrando cuello de botella en Doing](assets/12-cfd-kanban.svg)

### Límites de control: el gráfico de control

- **Qué es:** un gráfico con **un punto por cada ítem terminado**: en el eje horizontal, **cuándo** se terminó; en el vertical, **cuánto tardó** (lead time o cycle time). Lleva una línea con el **promedio** y dos **límites de control**, uno superior y uno inferior, que marcan el rango de variación **esperable** del proceso.
- **Cómo se lee:**
  - **Puntos dentro de los límites:** variación **común**, propia del sistema. **No conviene reaccionar a cada punto**: si se quiere mejorar, hay que **cambiar el sistema** (WIP, políticas, refinamiento).
  - **Puntos fuera de los límites:** variación por una **causa especial** (un ítem bloqueado por un proveedor, uno mucho más grande que el resto). **Se investiga ese caso puntual.**
  - **Límites que se angostan con el tiempo:** el proceso se vuelve **más predecible**. Es lo que permite comprometer plazos sin estimar cada ítem ([§10](#10-estimación-adaptativa-y-noestimates-)).
  - **Una tendencia** (los puntos suben semana a semana, aunque estén dentro): algo está cambiando en el sistema. Mirar el WIP.
- **Para qué sirve en la gestión:** distinguir **cuándo intervenir y cuándo no**. Sin límites, cada ítem lento genera una reunión; con límites, se reacciona solo a lo que sale de lo normal.

> No se pide calcular los límites (se suelen tomar como el promedio ± 3 desvíos, o con percentiles). Sí hay que **saber leerlos**.

### ✍️ Ejercicio 1 de la guía: tablero para el equipo de mantenimiento

> Hipótesis: el equipo tiene **5 personas** (4 desarrollan, 1 se especializa en pruebas pero los demás también prueban).

| Carril | **Entrada** (sin límite) | **Listo para empezar** (WIP 4) | **En desarrollo** (WIP 3) | **En pruebas** (WIP 2) | **Listo para desplegar** (WIP 3) | **En producción** |
| --- | --- | --- | --- | --- | --- | --- |
| 🚨 **Urgente** (WIP 1) | | | 🚨 Bug: no se pueden cancelar turnos | | | |
| **Estándar** | Pedido de dirección: reporte por sede | Mejora: exportar reporte de ocupación | Bug: recordatorios duplicados | Pedido de recepción: filtrar agenda por profesional | | Bug: horario de verano en agendas |
| **Estándar** | Pedido de recepción: bloquear agenda por licencia | | Mejora: avisar al paciente si se cancela su turno | | | |

**Por qué cada límite:**
- **Entrada, sin límite:** es donde llegan los pedidos. Se **revisa y prioriza** periódicamente, pero no se trabaja.
- **Listo para empezar, 4:** lo que entra acá ya está **refinado** (entendido, partido, con criterios de aceptación). Más o menos lo que el equipo termina en una semana: no conviene refinar mucho más porque las prioridades cambian.
- **En desarrollo, 3:** 4 personas desarrollan; con **3** se fuerza que al menos dos trabajen **en pareja** o que alguien ayude a probar.
- **En pruebas, 2:** es la etapa con **menos capacidad**. Un límite bajo hace que, si se llena, los desarrolladores **ayuden a probar** en vez de empezar algo nuevo.
- **Listo para desplegar, 3:** evita acumular cambios sin desplegar (lotes grandes = despliegues riesgosos).
- **Carril urgente, 1:** para incidentes que **frenan la operación**. Uno a la vez.

**Políticas explícitas:** qué es "listo para empezar" (tiene criterios de aceptación acordados con quien lo pidió); qué es "en producción" (desplegado y verificado); qué califica como urgente (impide atender pacientes).

### ✍️ Ejercicio 2 de la guía: el bug urgente con el WIP lleno

> "En desarrollo" tiene límite 3 y hay 3 ítems. Llega un bug urgente: no se pueden cancelar turnos. Alguien dice "lo agarro ya y lo pongo igual, total es urgente".

- **Lo que dice el sistema pull:** la columna está **en su límite**, así que **no se empieza nada nuevo**. La pregunta "¿puedo empezar algo?" se responde **mirando el tablero**, no la urgencia que siente cada uno.
- **Pero el bug es realmente urgente** (cada hora sin cancelaciones genera sobreturnos y ausentismo, un **costo de demora** muy alto). No se trata de ignorarlo, sino de tratarlo **con una regla**, no rompiendo el límite a escondidas.
- **Alternativas:**
  1. **Carril urgente (*expedite*)** con su propia regla, acordada **antes**: WIP = 1, lo toma la primera persona que termine algo (o se pausa explícitamente un ítem), y tiene prioridad en pruebas y despliegue.
  2. **Pausar** un ítem de "En desarrollo" de forma **visible** (marcado como bloqueado) y liberar el lugar.
  3. **Todo el equipo sobre el bug** (*swarming*) hasta resolverlo.
- **Por qué no "lo pongo igual":** si cualquier cosa "urgente" saltea el límite, el límite **deja de existir**. Vuelve la multitarea, se alarga el lead time de todo y no se aprende nada (¿por qué llegan tantos urgentes?).
- **Para la retro:** si los urgentes son frecuentes, el problema es otro (calidad de las pruebas, despliegues riesgosos). **Medirlos**.

---

## 8. Kanban vs. Scrum (Kniberg y Skarin) 🔴

> La cátedra pide **la primera parte, hasta la pág. 66**: *"tenés que poder explicar las similitudes y diferencias (págs. 65-66)"*. Y **del caso de estudio** (segunda parte), *"dar ejemplos de cada elemento de Kanban y de cómo se implementó"*.

### Similitudes

- Los dos son **Lean y ágiles**.
- Los dos usan **planificación pull**.
- Los dos **limitan el WIP**.
- Los dos usan la **transparencia** para impulsar la mejora del proceso.
- Los dos se enfocan en **entregar software listo para usar temprano y seguido**.
- Los dos se basan en **equipos autoorganizados**.
- Los dos requieren **partir el trabajo en piezas**.
- En los dos, el **plan de entregas se optimiza continuamente con datos empíricos** (velocidad en Scrum, lead time en Kanban).

### Diferencias

| | **Scrum** | **Kanban** |
| --- | --- | --- |
| **Iteraciones** | **Prescribe** iteraciones con tiempo fijo (sprints) | Opcionales. La cadencia de planificación, entrega y mejora puede ir separada, o ser por evento |
| **Compromiso** | El equipo se compromete con un lote de trabajo por iteración | Opcional |
| **Métrica de planificación** | **Velocidad** | **Lead time** |
| **Equipos** | **Multifuncionales** (prescripto) | Opcional: se permiten equipos especialistas |
| **Tamaño de los ítems** | Tienen que **entrar en un sprint** | Sin tamaño prescripto |
| **Gráfico** | **Burndown** (prescripto) | Ninguno prescripto |
| **Límite de WIP** | **Indirecto**: por sprint | **Directo**: por estado del flujo |
| **Estimación** | Prescripta | Opcional |
| **Cambios durante el trabajo** | **No se agregan ítems a un sprint en curso** | Se agrega cuando hay **capacidad** |
| **Tablero** | Lo tiene **un equipo**; se **reinicia** cada sprint | Puede **compartirse entre equipos**; es **persistente** |
| **Roles** | Prescribe **tres** | No prescribe roles |
| **Backlog** | Product backlog **priorizado** (prescripto) | La priorización es opcional |

> 🔑 **No compiten.** Son herramientas: Scrum da más estructura (útil para un equipo que arranca), Kanban da más flexibilidad (útil para trabajo continuo e impredecible, como mantenimiento u operaciones). Se pueden **combinar** (Scrumban), y Kniberg insiste en **experimentar** y adaptar.

### El caso de estudio (segunda parte del libro)

> ⚠️ **Leelo vos:** son pocas páginas, y la cátedra pide **ejemplos concretos de cómo se implementó cada elemento**. No está en el repo. Mientras lo leés, completá esta tabla con lo que hizo el equipo del caso (un equipo de **operaciones y soporte**, con trabajo que llega de forma impredecible):

| Elemento de Kanban | Qué buscar en el caso |
| --- | --- |
| **Por qué cambiar** | Qué problema tenían antes (y por qué Scrum no les encajaba) |
| **El primer tablero** | Qué columnas armaron y cómo las fueron cambiando |
| **El primer límite de WIP** | Cómo eligieron el número y cómo lo ajustaron |
| **Respetar el límite** | Qué hacían cuando se alcanzaba |
| **Qué tareas entran al tablero** | Qué dejaron afuera y por qué |
| **Estimación** | Si estimaban, cómo y para qué |
| **Planificación** | Qué forma de planificar les funcionó |
| **Qué medir** | Qué métricas usaron (lead time) |
| **Qué cambió** | Los resultados y las lecciones generales |

---

## 9. Métricas 🔴

> **Objetivos:** FLU-MET.1 a MET.3. Material: slides de la clase 8 (Mejora y métricas) y la guía de DORA de las cinco métricas.

### Gestión (flujo) vs. calidad (FLU-MET.1)

| Tipo | Ejemplos | Qué dice |
| --- | --- | --- |
| **De gestión / flujo** | Lead time, throughput, WIP, frecuencia de despliegue | **Cuánto y qué tan rápido** fluye el trabajo |
| **De calidad** | Tasa de fallos en el cambio, bugs reabiertos, incidentes en producción | **Qué tan bien** sale lo que se entrega |

### 🆕 Las cinco métricas DORA (guía actualizada a enero de 2026)

DORA pasó de las **cuatro** métricas originales a **cinco**, agrupadas en dos factores. (La [guía 09](09%20-%20Mejora%20y%20m%C3%A9tricas.md) tiene las cuatro originales.)

| Factor | Métrica | Qué mide |
| --- | --- | --- |
| **Throughput** (cuántos cambios pasan) | **Change lead time** | Desde que el cambio se commitea hasta que está en producción |
| | **Deployment frequency** | Cuántos despliegues por período (o el tiempo entre despliegues) |
| | **Failed deployment recovery time** | Cuánto se tarda en recuperarse de un despliegue que falla y necesita intervención inmediata (reemplazó al viejo MTTR) |
| **Inestabilidad** (qué tan bien salen) | **Change fail rate** | Proporción de despliegues que necesitan intervención inmediata (rollback o *hotfix*) |
| | **Deployment rework rate** 🆕 | Proporción de despliegues **no planificados** que se hacen por un incidente en producción |

**Lo que dice DORA y conviene citar:**
- **Velocidad y estabilidad no son un trade-off:** en la mayoría de los equipos van juntas. Los mejores andan bien en las cinco; los peores, mal en las cinco.
- **Errores al usarlas:**
  - **convertirlas en meta** (Ley de Goodhart: la gente aprende a "inflarlas");
  - **una sola métrica** para todo: hay que tener varias, **con tensión entre ellas**;
  - **comparar** aplicaciones o equipos muy distintos;
  - **competir** entre equipos: el objetivo es que cada uno mejore contra sí mismo;
  - métricas **aisladas por silo** (desarrollo mide una cosa, operaciones otra): se terminan echando la culpa.
- **Lo que más las mejora:** **achicar el tamaño de los cambios**.

### Criterios de una buena métrica (FLU-MET.2)

| Criterio | Pregunta para chequearlo |
| --- | --- |
| **Asociada a un objetivo** (GQM) | ¿Qué decisión me ayuda a tomar? ¿Qué pregunta responde? |
| **Difícil de "gamear"** | ¿Se puede mejorar el número sin mejorar la realidad? |
| **Invita a conversar, no a castigar** | ¿Se usa para aprender o para premiar y castigar personas? |
| **Mide la realidad, no el éxito o el fracaso** (Tobias Mayer, slides de la clase 8) | ¿Muestra lo que pasa aunque no nos guste? |
| **Acompañada por otra en tensión** | Si solo miro esta, ¿qué me puede engañar? |

**Recordá de la clase 8:** **métrica** = la definición formal de la variable; **medición** = el acto de tomar el valor; **indicador** = su representación visual. Una métrica tiene **nombre, escala, valor más positivo, forma de medición y estadístico de agregación**.

**Para qué se usan:** caracterizar una parte de la realidad, mejorar procesos o prácticas, comparar contra lo esperado, controlar el avance para decidir qué hacer y analizar la calidad. **Nunca para premiar o castigar personas.**

**Indicadores que anticipan** (*leading*): avisan **antes** de que el problema llegue al cliente.

| Indicador | Qué anticipa |
| --- | --- |
| **Tiempo de revisión de código** que crece | Que la entrega se va a frenar |
| **Tamaño de los cambios** (*pull requests*) grandes | Integraciones difíciles, más fallos y demoras |
| **Estabilidad de los requisitos** baja | Retrabajo |
| **Tasa de retrabajo** (tarjetas que vuelven) | Problemas de calidad que todavía no explotaron |

**Indicadores de calidad técnica:** defectos encontrados **después** de entregar, cobertura de las pruebas automatizadas, tiempo de recuperación ante fallas, adopción de prácticas como TDD o integración continua.

### ✍️ Ejercicio 1 de la guía: "tickets cerrados por persona por semana, mínimo 8"

- **Tipo:** de **gestión** (mide cantidad de salida). No dice nada de calidad.
- **¿A qué objetivo real responde?** A ninguno explícito. "Productividad" no es un objetivo: lo que la dirección quiere es que **los pedidos se resuelvan rápido y bien**, y que el sistema **no falle**.
- **Qué incentiva** (efectos perversos):
  - **partir tickets** artificialmente para llegar a 8;
  - **elegir los fáciles** y dejar los difíciles (que suelen ser los importantes);
  - **cerrar sin probar bien**: más bugs reabiertos y más fallos;
  - **no colaborar** (ayudar a otro no suma a mi número), justo lo contrario del pull y del trabajo en pareja;
  - castigar a quien toma un bug complejo de tres días.
- **Veredicto: mala.** Es individual, se "gamea" fácil, castiga en vez de abrir una conversación y no tiene una métrica en tensión.
- **Alternativa (con GQM):** objetivo *"que los pedidos de recepción se resuelvan rápido sin romper nada"* → preguntas *"¿cuánto tarda un pedido?"*, *"¿lo que entregamos funciona?"* → métricas: **lead time** de los pedidos (del **equipo**, no por persona), **tasa de bugs reabiertos** o **change fail rate**, y **throughput** del equipo como contexto.

### ✍️ Ejercicio 2 de la guía: cuatro indicadores y un escenario

| Indicador | Tipo | Qué dice del proceso |
| --- | --- | --- |
| **Lead time** de un pedido | Gestión / flujo | Cuánto espera quien pidió algo. Si crece, hay acumulación o bloqueos |
| **Throughput** | Gestión / flujo | Cuánto termina el equipo por semana. Sirve para proyectar |
| **Frecuencia de despliegue** | Gestión / flujo (throughput en DORA) | Qué tan chicos y seguidos son los cambios que llegan a producción |
| **Tasa de fallos en el cambio** | Calidad (inestabilidad en DORA) | Qué tan seguido un despliegue rompe algo |

**Escenario: frecuencia de despliegue alta y tasa de fallos alta.**
- **Diagnóstico:** el equipo **despliega rápido pero rompiendo**. Probablemente las **pruebas no alcanzan** (pocas o manuales), los cambios no se verifican antes de salir, o hay presión por sacar cosas.
- **Por qué una sola métrica engaña:**
  - si solo miro la **frecuencia**, parece un equipo excelente;
  - si solo miro los **fallos**, la reacción sería **desplegar menos**, que empeora todo: lotes más grandes, más riesgosos y más difíciles de corregir.
- **Qué haría:** **no frenar los despliegues**, sino mejorar la estabilidad: pruebas automatizadas, revisar la Definition of Done, cambios más chicos, y medir también el **tiempo de recuperación**. DORA muestra que los buenos equipos tienen las dos cosas.

---

## 10. Estimación adaptativa y #NoEstimates 🔴

> **Objetivos:** FLU-EST.1 a EST.3.

### Los tres enfoques (FLU-EST.1)

| Enfoque | Cómo se estima | Cuándo conviene |
| --- | --- | --- |
| **Predictivo** | Todo al inicio, en detalle (bottom-up sobre la WBS) | Baja incertidumbre, alcance estable, **cambiar es caro** |
| **Adaptativo** | Poco y seguido: se estima lo próximo, se replanifica con datos reales (velocidad) | Incertidumbre media o alta, iterativo |
| **#NoEstimates** | No se estima ítem por ítem: se parten los ítems en **tamaños parecidos** y se **proyecta con datos del flujo** | Trabajo continuo, ítems chicos, flujo estable |

### La relación con el costo de cambio (FLU-EST.2)

> 🔑 **A menor costo de cambiar y mayor incertidumbre, menos sentido tiene estimar en detalle por adelantado.** Si cambiar de rumbo es barato, conviene empezar, aprender y ajustar. Si es caro (un edificio, un contrato cerrado), conviene pensar y estimar antes.

### Pronosticar con datos: takt time, Monte Carlo y percentiles 🟠

> No se pide calcular, pero sí **entender qué dice un P85** y por qué no se compromete el promedio. Lo dio la cátedra en 1C 2026 ([guía 11](11%20-%20Estimaciones%2C%20seguimiento%20y%20control.md)).

- **Takt time** (en esta materia): el **tiempo promedio entre dos entregas** sucesivas. Si el equipo entrega un ítem cada 1,7 días en promedio, 20 ítems llevan **unos 33 días**.
  > ⚠️ En manufactura, el takt time es otra cosa: el ritmo que **exige la demanda** (tiempo disponible ÷ unidades pedidas). Los apuntes de 1C 2026 mezclan las dos definiciones. Para el examen, usá la de la materia: el tiempo **observado** entre entregas.
- **El problema del promedio:** el takt time **varía** (a veces sale un ítem en medio día, a veces en cuatro). Comprometer "N × promedio" es comprometer una fecha que se cumple **más o menos la mitad de las veces**.
- **Bootstrapping:** tomar los takt times **históricos** y sortear de ahí, **con reposición**, para armar futuros posibles. Supone que el futuro se parece al pasado.
- **Simulación de Monte Carlo:** repetir ese sorteo **miles de veces**. Cada repetición da una duración posible; todas juntas forman un **histograma**.
- **Cómo se lee:** con **percentiles**.
  - **P50**: la mitad de las simulaciones terminó antes. Es una moneda al aire.
  - **P85**: el 85% terminó antes (más o menos **6 de cada 7**). Es el estándar para **comprometerse**.
- **Curva en Z:** el ritmo no es parejo (arranque lento, medio rápido, cierre lento; ver [§5](#seguimiento-y-control)). Una simulación más fina usa **una distribución de takt time para cada tramo**, en vez de una sola para todo el proyecto.

**Ejemplo** (datos inventados): 15 entregas pasadas, con takt times de ½ a 4 días (promedio ≈ 1,7). Quedan **20 ítems**. Una simulación de 10.000 repeticiones dio:

| Qué se informa | Días | Cómo leerlo |
| --- | --- | --- |
| 20 × promedio | 33 | Parece exacto, pero no dice nada del riesgo |
| **P50** | 33 | 50% de chances de terminar en 33 días o menos |
| **P85** | 38 | **85% de chances**: es lo que conviene comprometer |
| P95 | 41 | Para un compromiso con penalidad alta |

> 🔑 La respuesta pasa de ser **"en 33 días"** a ser **"85% de probabilidad de terminar en 38 días o menos"**. Es un compromiso **probabilístico basado en datos**, y cambia si cambian los datos: se recalcula a medida que se entrega.

### ✍️ Ejercicio 1 de la guía: "estimen las horas de cada pedido y comprométanse"

- **Contexto:** mantenimiento continuo, con bugs imprevistos y pedidos **chicos y cambiantes**.
- **Enfoque adecuado: adaptativo / #NoEstimates.**
  - **Incertidumbre alta:** un bug no se sabe cuánto lleva hasta encontrar la causa. Estimarlo es adivinar.
  - **Ítems chicos:** estimar cada uno cuesta casi tanto como hacerlo, y el error de la estimación es del mismo tamaño que el ítem.
  - **Costo de cambio bajo:** si un pedido resulta más grande, se parte o se repriorizan los demás. No hay un plan grande que proteger.
  - **El compromiso por ítem genera sesgo:** si se castiga no cumplir, la gente infla las estimaciones, y el número deja de servir.
- **El predictivo** tenía sentido en el **proyecto inicial** (alcance conocido, fecha y presupuesto fijos). **Cambió el tipo de trabajo, así que cambia el enfoque**.

### ✍️ Ejercicio 2 de la guía: previsibilidad sin estimar cada ítem

- **Cómo se le da previsibilidad a la dirección con datos del flujo:**
  - con la **distribución del lead time** se puede decir *"el 85% de los pedidos chicos sale en 4 días o menos desde que entra a 'listo para empezar'"*. Es un **compromiso probabilístico basado en datos**, no en una opinión;
  - con el **throughput** (por ejemplo, 8 a 12 pedidos por semana) se puede proyectar *"estos 20 pedidos priorizados, en 2 o 3 semanas"*, y con **Monte Carlo** sobre los datos históricos, dar la probabilidad;
  - **requisitos:** partir los ítems para que sean **de tamaño parecido**, flujo **estable** (WIP limitado) y **datos** de algunas semanas.
- **Cuándo no alcanza** (hace falta una estimación más detallada):
  - un ítem **mucho más grande** que lo habitual, o **nuevo** (la teleconsulta): no hay historia que lo represente;
  - cuando hay que **comprometer plata o una fecha contractual** (un presupuesto, un contrato a precio fijo);
  - si el **equipo o el proceso cambiaron** y los datos viejos ya no representan la realidad;
  - al **arrancar**, cuando todavía no hay datos.

---

## 11. Mejora de prácticas y procesos 🔴

> **Objetivos:** FLU-MEJ.1 a MEJ.3. Se conecta con la [guía 09](09%20-%20Mejora%20y%20m%C3%A9tricas.md) (retrospectivas) y con Toyota Kata (sección 12).

- **FLU-MEJ.1 · La mejora es un ciclo:** **observar** el flujo (tablero, CFD, lead time) → **hipótesis** de mejora → **probar** un cambio chico → **evaluar** con datos → adoptar, ajustar o descartar → repetir. **No es una decisión de una sola vez.** Es PDCA, y es lo mismo que el Improvement Kata.
- **FLU-MEJ.2 · El refinamiento mejora el trabajo que entra:** ítems **entendidos** (con criterios de aceptación y ejemplos), **divididos** (de tamaño manejable) y **listos**. Saltearlo trae retrabajo: tarjetas que **vuelven para atrás**, lead time más largo, pruebas que no saben contra qué probar.
- **FLU-MEJ.3 · La retrospectiva es el motor:** se lleva **evidencia** (el tablero y las métricas, no solo sensaciones) y se sale con **pocas acciones concretas** que se revisan en la próxima.

### Repaso de la clase 8: por qué y qué mejorar

> De la [guía 09](09%20-%20Mejora%20y%20m%C3%A9tricas.md). Lo pedían las preguntas de práctica del segundo parcial de 1C 2026.

- **Por qué mejorar:**
  - **entropía**: si nadie interviene, los procesos se degradan solos;
  - **no todo sale natural**: hay prácticas que hay que aprender;
  - **aspiración**: lo que valoramos está por encima de lo que hacemos hoy;
  - **adaptación**: el contexto cambia y lo que servía deja de servir;
  - **aprendizaje**: siempre hay algo nuevo.
- **Qué se puede mejorar** (objetos de mejora): procesos y prácticas, el equipo, las herramientas, el producto, la dirección, la organización y la propia conciencia de cómo trabajamos.
- **Kaizen vs. kaikaku:**
  - **kaizen**: mejora **continua**, pasos chicos (bajar el WIP de una columna);
  - **kaikaku**: mejora **radical**, de golpe (automatizar todo el despliegue).
- **Mejora de proceso vs. de producto:** la de **proceso** apunta a **cómo** se trabaja (flujo, desperdicio, calidad del trabajo); la de **producto**, a **qué** se entrega (valor, satisfacción, outcomes).

**Los 7 desperdicios** (la adaptación de Mary y Tom Poppendieck al software de los desperdicios de Toyota):

| Desperdicio | En el equipo de mantenimiento | Qué lo reduce |
| --- | --- | --- |
| **Trabajo a medio hacer** | Diez pedidos empezados, ninguno en producción | Límite de WIP |
| **Funcionalidades extra** | Un reporte que nadie pidió | Refinar con quien pide |
| **Reaprendizaje** | Volver a descubrir cómo se despliega cada vez | Documentar, automatizar |
| **Traspasos** | El pedido pasa por cuatro personas antes de empezarse | Equipos multifuncionales, menos etapas |
| **Cambio de contexto** | Saltar entre tres pedidos en el día | Límite de WIP, terminar antes de empezar |
| **Demoras** | Esperar que alguien apruebe o pruebe | Ver la espera en el tablero, swarming |
| **Defectos** | Bugs reabiertos | Pruebas automatizadas, Definition of Done |

### ✍️ Ejercicio 1 de la guía: ítems amontonados en "En pruebas" y pedidos que vuelven

- **Qué observar** (durante un par de semanas):
  - en el **CFD**, la banda de "En pruebas" que se **ensancha**;
  - el **tiempo en cada columna**: dónde se va el lead time;
  - **cuántas tarjetas vuelven** hacia atrás y **por qué** (anotarlo en la tarjeta).
- **Hipótesis para probar** (de a una, para saber cuál funcionó):
  1. *"Si refinamos cada pedido con recepción antes de empezarlo (criterios de aceptación con ejemplos), los retrocesos bajan a la mitad en 3 semanas"*.
  2. *"Si bajamos el WIP de 'En pruebas' y los desarrolladores ayudan a probar cuando se llena, la cola de pruebas se mantiene corta"*.
  3. *"Si automatizamos las pruebas de regresión de los turnos, el tiempo en pruebas baja"*.
- **Cómo evaluar:** comparar contra la **línea de base** (retrocesos por semana, tiempo en pruebas, lead time) después del período acordado. Si mejoró, queda como **política explícita**; si no, se descarta y se prueba la siguiente.
- **Papel del refinamiento:** los pedidos vuelven porque **no se entendía qué pedía recepción**. Es un problema del **trabajo que entra**, no de pruebas. Refinar con quien pide (con ejemplos concretos, como en Example Mapping) evita que se descubra el malentendido en la etapa más cara.
- **Riesgo de tomar un pedido sin refinar:** construir **lo que no era**, retrabajo, ocupar lugar de WIP con algo que va a volver, y que el lead time crezca para todos.

### ✍️ Ejercicio 2 de la guía: la retro con el tablero y las métricas

> Lead time creciente, ítems frenados en "En pruebas" y varios bugs reabiertos.

**Cómo pasar de lo observado a acciones:**
1. **Datos:** mostrar el tablero, el CFD y la evolución del lead time. Hechos, no opiniones.
2. **Análisis:** agrupar los síntomas (los tres pueden tener una **causa común**: pruebas débiles → bugs reabiertos → más trabajo en pruebas → lead time más largo). Ir a la causa con **5 porqués**.
3. **Compromisos:** elegir **una o dos** acciones, con **responsable**, **cómo sabremos si funcionó** (qué métrica debería moverse) y **cuándo lo revisamos** (la próxima retro).
4. **Cierre:** en la próxima retro, **revisar primero las acciones anteriores**.

**Por qué pocas, accionables y revisables:**
- **Pocas:** la capacidad de cambio también es limitada (es **WIP de mejoras**). Diez acciones a la vez no las cumple nadie, y no se sabe cuál funcionó.
- **Accionables:** "mejorar la calidad" no es una acción; "escribir las pruebas de aceptación antes de pasar a desarrollo" sí.
- **Revisables:** sin revisión no hay aprendizaje. Es el **Check** del PDCA.

---

## 12. Toyota Kata 🟠

> Material del 23/11: *Mejora continua con Toyota Kata — Conceptos* (cuadernillo de **Kleer**). Ya se había visto en la clase 8 ([guía 13](13%20-%20Mejora%20de%20procesos%20II%20e%20indicadores%20%28Toyota%20Kata%29.md)).

**Qué es:** una práctica (Mike Rother) para volver la mejora un **hábito**, practicando el **pensamiento científico**. "Kata" es una rutina que se repite hasta que sale sola. Tiene dos patrones:

### Improvement Kata (IK): los 4 pasos

```mermaid
flowchart LR
    A["1 · Entender la dirección<br/>(el desafío)"] --> B["2 · Comprender la<br/>condición actual"]
    B --> C["3 · Establecer la siguiente<br/>condición objetivo"]
    C --> D["4 · Experimentar (PDCA)<br/>hacia la condición objetivo"]
    D -->|"alcanzada"| C
    D -->|"aprendo"| D
```

1. **Desafío:** la visión a largo plazo. La pregunta: *"¿no sería genial si pudiéramos…?"*. Algunas preguntas de referencia del cuadernillo:
   - ¿qué valoran los clientes que hoy no les damos?
   - ¿qué capacidad queremos desarrollar?
   - ¿cómo se ve el éxito dentro de tres años?
2. **Condición actual:** cómo funciona hoy el proceso, **con datos**, observado **donde ocurre** (el *genba*).
3. **Siguiente condición objetivo:** el **próximo escalón** alcanzable en poco tiempo (no el desafío entero). Es un **estado** del proceso, no una lista de acciones.
4. **Experimentar:** probar de a un cambio, con una **predicción**, mirar qué pasa y aprender. Se registra (PDCA Record Sheet).

**Tipos de experimento** (cuadernillo):

| Tipo | Qué es |
| --- | --- |
| **Ir y ver** | Observar y recolectar datos **sin cambiar nada**, para aprender del proceso |
| **Exploratorio** | Introducir un cambio para ver **cómo reacciona** el proceso y entenderlo mejor |
| **Probar una hipótesis** | Un cambio, **idealmente de un solo factor**, junto con una **predicción** de lo que va a pasar |

### Coaching Kata (CK)

- **Para qué:** acompañar a quien practica el IK (el **aprendiz**, *learner*). El objetivo del **coach** es que el aprendiz **incorpore el patrón** y desarrolle la habilidad, **no** resolverle el problema.
- **El patrón del coach:** **ver** (entender cómo piensa el aprendiz, observando y preguntando) → **comparar** con el patrón deseado → **instruir** (ajustar con feedback y guía, si hace falta).
- **Las 5 preguntas** (siempre en el mismo orden, frente al proceso y al *learner board*):
  1. ¿Cuál es la **condición objetivo**?
  2. ¿Cuál es la **condición actual** ahora?
     - *(Reflexión sobre el último paso: ¿cuál fue? ¿qué esperabas? ¿qué pasó? ¿qué aprendiste?)*
  3. ¿Qué **obstáculos** creés que te impiden llegar? ¿**Cuál** estás abordando ahora?
  4. ¿Cuál es tu **próximo paso** (experimento)? ¿Qué **esperás** que pase?
  5. ¿Cuándo podemos ir a ver **qué aprendimos** de ese paso?
- **Las recomendaciones del cuadernillo:**

| ✅ Hacer | ❌ Evitar |
| --- | --- |
| Sesiones **diarias** y cortas | Sesiones irregulares |
| Seguir las 5 preguntas **sistemáticamente** | Discusiones sin estructura, buscar "la pregunta perfecta" |
| Hacerlas **frente al proceso** | Hacerlas en la oficina |
| Que el aprendiz **actualice el learner board antes** | Usar datos viejos de la condición actual |
| Preguntar para entender cómo piensa | Preguntar para auditar o para que adopte **tus** soluciones |
| La pregunta 5 es **"¿qué aprendimos?"** | Convertirla en **"¿para cuándo lo tenés?"** |
| Terminar cuando el próximo experimento está claro y registrado | Seguir discutiendo con el experimento ya definido |

- **Segundo coach:** observa la sesión de coaching y después da **feedback al coach** (no lo juzga: observaciones concretas, *"yo observé que…"*) y acuerdan **una sola** cosa en la que concentrarse en el próximo ciclo.
- **Un buen coach:** escucha más de lo que habla, saca lo mejor del aprendiz en lugar de empujar conocimiento, da feedback frecuente y específico, y le importa de verdad el progreso del aprendiz.

### Learning board: el tablero del aprendiz

> El cronograma lo pone en la **clase 13** ("Learning board y cierre del bloque de flujo"). El cuadernillo de Kleer lo llama ***learner board*** y lo usa en el Coaching Kata.

Es el tablero donde el aprendiz hace **visible** su Improvement Kata. El coach le hace las 5 preguntas **frente a él**, y el aprendiz lo **actualiza antes** de cada sesión. Tiene una columna por cada parte del kata:

| Desafío | Condición objetivo (con fecha) | Condición actual | Obstáculos | Registro de experimentos (PDCA) |
| --- | --- | --- | --- | --- |
| Hacia dónde vamos a largo plazo | El próximo escalón | Cómo está hoy, con datos | La lista de lo que impide llegar (el "estacionamiento" de obstáculos); se marca el que se ataca ahora | Cada experimento: el paso, qué esperaba, qué pasó, qué aprendí |

**Ejemplo con el equipo de mantenimiento:**

| Desafío | Condición objetivo (en 4 semanas) | Condición actual | Obstáculos | Experimentos |
| --- | --- | --- | --- | --- |
| Que recepción reciba sus pedidos resueltos en días, no semanas | El 85% de los pedidos chicos sale en ≤ 4 días; ningún pedido vuelve atrás por no entenderse | Lead time de 9 días; 3 de cada 10 tarjetas vuelven desde "En pruebas" | 🎯 Pedidos sin criterios de aceptación · cola en pruebas · bugs urgentes que interrumpen | **#1:** refinar con recepción antes de empezar. *Espero:* que los retrocesos bajen a la mitad. *Pasó:* … *Aprendí:* … |

> 🔑 Es la misma idea que el tablero Kanban, aplicada **a la mejora**: hacer visible el trabajo (acá, el aprendizaje) para poder conversar sobre él con datos.

### Cómo se conecta con el resto

| Toyota Kata | En el resto de la materia |
| --- | --- |
| Desafío | La visión de producto, el objetivo del GQM |
| Condición actual | El tablero, el CFD, las métricas de flujo |
| Condición objetivo | Una meta de proceso: "lead time de pedidos chicos ≤ 3 días" |
| Experimentos | Las hipótesis de mejora de la retro, los experimentos de producto |
| Coach | El rol del líder que **habilita** en lugar de ordenar (como un equipo habilitador) |

> 🔑 Y con *Artful Making*: **ensayar barato, observar y ajustar** en lugar de planificar todo de antemano.

---

## 13. Otros temas del programa 🟢

| Tema | Qué saber | Dónde |
| --- | --- | --- |
| **Riesgos de producto: modelo DVF** (IDEO) | Tres dimensiones: **Deseabilidad** (que el usuario lo quiera y le sirva, incluida la usabilidad), **Factibilidad** (que se pueda construir y operar) y **Viabilidad** (que funcione para la organización). La cátedra aclara que **lo importante no es acertar la categoría** sino **cómo tratás cada riesgo**: mitigación, contingencia, transferencia o aceptación | Página del campus (sección Productos), publicada con el material de la Evaluación 2. Sirve para los **riesgos de alto nivel del charter** |
| **Team Topologies** | Carga cognitiva, Conway, 4 tipos de equipo, 3 modos de interacción. El cronograma lo pone en el bloque de Producto | [Guía 08](08%20-%20Equipos%2C%20personas%20y%20comunicaci%C3%B3n.md), con la guía de prácticos 4 resuelta |
| **Equipos, personas y comunicación** | Entró en la **Evaluación 1** de este cuatrimestre; en 1C 2026 caía en el segundo parcial. Lo mínimo: **teoría X** (control) vs. **Y** (autonomía, base de lo ágil); equipos **por componente** (dependencias) vs. **por funcionalidad** (de punta a punta); **alineación + autonomía** (el líder dice qué y para qué, el equipo decide cómo); **Ley de Conway** (el sistema copia la estructura de comunicación). ⚠️ Los apuntes de 1C 2026 atribuyen el "7 ± 2" al Manifiesto Ágil: **el Manifiesto no habla de tamaño de equipo** | [Guía 08](08%20-%20Equipos%2C%20personas%20y%20comunicaci%C3%B3n.md) y [Resumen para la Evaluación 1](Resumen%20para%20la%20Evaluaci%C3%B3n%201.md#91-equipos-personas-y-comunicación) |
| **Seguimiento y control** | Seguimiento por producto, curva en Z, burn-up. Más detalle (takt time, estimación vs. presupuesto) en la guía | [§5](#seguimiento-y-control) y [Guía 11](11%20-%20Estimaciones%2C%20seguimiento%20y%20control.md) |

> ⚠️ **Los tres temas de abajo están en el cronograma del 23/11**, pero el campus **no trae material propio** sobre ellos. Para "indicadores", el campus remite a las slides de la clase 8 y a DORA. Para flujo de fondos y auditoría no hay nada: lo que sigue es la base general del tema, para poder responder si aparece.

### Indicadores y sistemas de gestión

- **Un indicador** es la **representación visual** de una métrica (clase 8): el número puesto en un gráfico o un semáforo, para que se lea de un vistazo.
- **Un sistema de gestión con indicadores** es un **conjunto chico** de indicadores **conectados a los objetivos** (GQM), con una **cadencia** para mirarlos (la daily, la review, la retro, un comité mensual) y **decisiones** que salen de ellos. Sin decisiones, es un tablero decorativo.
- **Qué conviene combinar:** indicadores de **gestión** (avance, flujo) y de **calidad**; de **resultado** (lo que ya pasó, como los incidentes del mes) y **anticipatorios** (lo que avisa antes, como el tamaño de los cambios o el tiempo de revisión de código). DORA plantea sus cinco métricas así: **anticipan** el desempeño de la organización y **reflejan** las prácticas de entrega.
- **Los riesgos:** convertirlos en metas (Goodhart), mirar uno solo, usarlos para castigar ([§9](#9-métricas-)).

### Control del flujo de fondos

- **Qué es:** proyectar y seguir **cuándo sale y cuándo entra la plata** del proyecto, período por período. No alcanza con que el proyecto sea rentable al final: **hay que tener caja en el medio**.
- **Egresos:** sueldos, licencias, infraestructura en la nube, proveedores. **Ingresos** (si somos proveedores): los cobros, que dependen del contrato.
- **El desfase típico:** los sueldos se pagan **todos los meses** y el cliente paga **por hitos** o **al final**. Esos meses de diferencia hay que **financiarlos**.
- **Cómo cambia según el contrato** ([§6](#6-gestión-de-la-integración-y-de-las-contrataciones-)):
  - **tiempo y materiales:** se factura por período, el flujo acompaña al gasto;
  - **precio fijo:** se cobra por hitos o contra entrega. Un atraso en un hito **atrasa el cobro**;
  - **por iteración:** cobro regular, parecido a T&M.
- **Cómo se controla:** el **costo acumulado real contra el planificado** (suele tener forma de **curva S**: lento al inicio, rápido en el medio, lento al cierre). Comparado con el **avance real** (seguimiento por producto), dice si se gasta más de lo que se avanza.

### Auditoría

- **Qué es:** una revisión **independiente** (de alguien que no hizo el trabajo, interno o externo) que verifica que algo **cumple con un criterio definido**: un proceso acordado, un contrato, una norma, una regulación.
- **Tipos:**
  - **de proceso:** ¿se trabaja como se dijo que se iba a trabajar?
  - **de producto o configuración:** ¿lo que se entrega es lo que se especificó y está versionado y documentado?
  - **de cumplimiento:** ¿se cumple la regulación? En el caso: la **normativa de datos de salud** (quién accede a qué, registros de acceso).
  - **de proyecto:** ¿el avance y el gasto que se informan son reales?
- **Auditoría vs. retrospectiva:**

| | **Retrospectiva** | **Auditoría** |
| --- | --- | --- |
| Quién | El **propio equipo** | Alguien **independiente** |
| Para qué | **Aprender y mejorar** | **Verificar cumplimiento** y dar garantía a terceros |
| Contra qué | Lo que el equipo quiere mejorar | Un **criterio** externo o acordado |
| Resultado | Acciones de mejora | Hallazgos y no conformidades |

- **En un contexto ágil** no desaparece: conviene que sea **continua y automatizada** (registros de despliegue, pruebas, trazabilidad entre historias y cambios), en lugar de una revisión grande al final.

---

## 14. No confundir

| | | |
| --- | --- | --- |
| **Charter** | **Enunciado de alcance** | **Plan del proyecto** |
| Autoriza el proyecto y fija el marco | Detalla **qué** se entrega | Detalla **cómo y cuándo** |

| | |
| --- | --- |
| **WBS** | **Cronograma** |
| **Qué** hay que entregar, jerárquico, sin tiempo | **Cuándo** se hace cada actividad, con secuencia |
| Sustantivos (entregables) | Verbos (actividades) |

| | | |
| --- | --- | --- |
| **Esfuerzo** | **Duración** | **Costo** |
| Horas-persona | Tiempo calendario | Plata |

| | |
| --- | --- |
| **Estimación** | **Presupuesto / compromiso** |
| Pronóstico (un rango) | Decisión de negocio con margen |
| No se negocia | Se negocia |

| | |
| --- | --- |
| **Análoga** (*top-down*) | **Bottom-up** |
| Todo junto, comparando con algo parecido | Paquete por paquete de la WBS |
| Al inicio, poca información, poco esfuerzo | Con la WBS armada, mucho esfuerzo |

| | | |
| --- | --- | --- |
| **Precio fijo** | **Tiempo y materiales** | **Alcance variable** |
| Riesgo del **proveedor** | Riesgo del **cliente** | Riesgo **compartido** |
| Alcance claro y estable | Alcance incierto | Desarrollo ágil |

| | |
| --- | --- |
| **Integración (gestión)** | **Integración (técnica)** |
| Coordinar alcance, tiempo, costo, riesgo y calidad | Juntar componentes de distintos equipos o proveedores |
| En ágil, la hace el backlog priorizado | Conviene hacerla temprano y seguido |

| | |
| --- | --- |
| **Lead time** | **Cycle time** |
| Desde que **entra** el pedido | Desde que **se empieza** a trabajar |
| Lo que ve el cliente | Lo que ve el equipo |

| | |
| --- | --- |
| **Lead time (Kanban)** | **Change lead time (DORA)** |
| Desde que entra el pedido hasta producción | Desde el **commit** hasta producción |

| | |
| --- | --- |
| **Variación común** (gráfico de control) | **Causa especial** |
| Dentro de los límites, propia del sistema | Fuera de los límites |
| Para mejorar, se cambia el sistema | Se investiga el caso puntual |

| | |
| --- | --- |
| **Seguimiento por producto** | **Seguimiento por tareas / % de avance** |
| Entregables terminados y aceptados | Tareas empezadas, horas consumidas |
| Muestra el avance real | "Estamos al 90%" durante meses |

| | |
| --- | --- |
| **Push** | **Pull** |
| Se empuja trabajo según el plan | Se toma trabajo cuando hay lugar |

| | |
| --- | --- |
| **Límite de WIP en Scrum** | **Límite de WIP en Kanban** |
| **Indirecto**: lo que entra en el sprint | **Directo**: por columna |

| | |
| --- | --- |
| **Métrica de gestión** | **Métrica de calidad** |
| Cuánto y qué tan rápido | Qué tan bien |
| Lead time, throughput | Tasa de fallos, bugs reabiertos |

| | |
| --- | --- |
| **P50** | **P85** |
| La mitad de las veces se termina antes | 6 de cada 7 veces se termina antes |
| Una moneda al aire | Lo que se compromete |

| | |
| --- | --- |
| **Kaizen** | **Kaikaku** |
| Continua, pasos chicos | Radical, de golpe |

| | |
| --- | --- |
| **Takt time** (en la materia) | **Lead time** |
| Tiempo **entre** dos entregas | Tiempo que tarda **un** pedido de punta a punta |

| | |
| --- | --- |
| **Desafío** (Toyota Kata) | **Condición objetivo** |
| La visión a largo plazo | El próximo escalón, alcanzable pronto |

---

## 15. Ojo con esto (errores típicos)

- ❌ **Charter con tareas y horas.** Eso es plan. El charter es el marco y la autorización.
- ❌ **WBS con verbos y ordenada por fecha.** Es una lista de tareas. La WBS son **entregables** y **no tiene tiempo**.
- ❌ **WBS sin la gestión del proyecto o sin una necesidad del caso.** Rompe la **regla del 100%**: chequeá contra el enunciado que esté todo.
- ❌ **Decir que una técnica de estimación "es la mejor".** Depende del **momento** y de **la información** disponible. Justificá con **enfoque, precisión y esfuerzo**.
- ❌ **Confundir esfuerzo con duración.** 100 horas-persona no son 100 horas de calendario.
- ❌ **"Bajamos la estimación para ganar el contrato".** Se baja el **margen** (decisión comercial explícita), no la estimación.
- ❌ **Precio fijo para un alcance que nadie conoce.** Es forzar el supuesto del predictivo. Proponé alcance variable o partir el contrato.
- ❌ **Columnas del tablero con nombres de personas o roles.** Tienen que ser **estados** del trabajo.
- ❌ **Límites de WIP sin justificar.** La consigna pide **justificar cada uno**. Ligalo a la capacidad de esa etapa y a qué querés forzar.
- ❌ **"Es urgente, lo meto igual".** Lo urgente se trata con **una clase de servicio y su regla**, no salteando el límite.
- ❌ **Calcular métricas con fórmulas.** La cátedra pide **leerlas y discutirlas**: qué incentivan y qué esconden.
- ❌ **Criticar una métrica sin proponer otra.** En la Evaluación 1, "no sirve" solo valía a medias. Proponé una alternativa **atada a un objetivo** (GQM).
- ❌ **Mirar una sola métrica.** Siempre poné otra **en tensión** (velocidad con estabilidad).
- ❌ **Decir que DORA tiene "4 métricas".** La guía actual tiene **cinco** (se sumó *deployment rework rate*, y el MTTR pasó a ser *failed deployment recovery time*). Los apuntes de 1C 2026 todavía dicen cuatro.
- ❌ **Comprometer el promedio** (N × takt promedio, o el P50). Se cumple la mitad de las veces. Se compromete un percentil alto (**P85**).
- ❌ **Reaccionar a cada ítem lento.** Si está dentro de los límites de control, es variación común: se mejora el sistema, no se persigue el caso.
- ❌ **Medir el avance por "% hecho" o por horas consumidas.** Se mide por **entregables terminados y aceptados**.
- ❌ **Un buffer escondido en cada estimación.** El buffer es **explícito y compartido**, y se sigue cuánto se consumió.
- ❌ **Retro con diez acciones.** Una o dos, con responsable y revisables.
- ❌ **Condición objetivo = el desafío.** La condición objetivo es el **próximo escalón**, no la meta final.
- ❌ **Coach que da la solución.** El coach pregunta para que el aprendiz aprenda el patrón.
- ❌ **"Kanban no tiene compromisos ni planificación".** No los **prescribe**, pero se pueden usar. Y sí tiene reglas: visualizar, limitar el WIP y medir el lead time.

---

## 16. Preguntas para practicar (sin mirar)

**Proyecto:**
1. Un banco quiere migrar su sistema de sueldos a una nueva plataforma por un cambio regulatorio con fecha fija. ¿Qué enfoque usarías y por qué? ¿Qué supuestos del predictivo se cumplen?
2. Redactá un charter de media página para un proyecto que elijas. ¿Qué pusiste que **no** debería ir?
3. Armá la WBS de 2 niveles de "organizar un congreso de estudiantes". Chequeá la regla del 100%.
4. Para cada técnica de la tabla, decí una situación en la que la usarías y una en la que no.
5. ¿Por qué un paquete fuera del camino crítico puede volverse crítico? Dalo con el ejemplo del padrón.
6. Un cliente pide a mitad de proyecto un cambio que mejora mucho el producto. Contá cómo lo trataría un proyecto predictivo y cómo uno ágil.
7. ¿Quién hace la gestión de la integración en Scrum? ¿Con qué herramienta?
8. Explicá con un ejemplo por qué T&M con tope es "la peor opción" para el proveedor.

**Proceso:**
9. Diseñá un tablero Kanban para la mesa de ayuda de la facultad. Justificá cada límite de WIP.
10. La columna "En revisión" está siempre llena y "En desarrollo" vacía. ¿Qué hacés según el sistema pull?
11. Nombrá cuatro diferencias entre Scrum y Kanban según Kniberg y dos similitudes.
12. La gerencia propone medir "líneas de código por desarrollador". Evaluala con los criterios de buena métrica.
13. Un equipo baja la frecuencia de despliegue para reducir los fallos. ¿Qué te dice DORA de eso?
14. ¿En qué situación #NoEstimates **no** alcanza?
15. Los ítems vuelven desde "En pruebas" a "En desarrollo". Planteá una hipótesis de mejora con su forma de evaluarla.
16. Escribí las 5 preguntas del Coaching Kata y explicá por qué la quinta no es "¿para cuándo lo tenés?".
17. ¿Qué diferencia hay entre la condición objetivo y el desafío? Dalo con un ejemplo de tu TP.
18. En un CFD, la banda "En pruebas" se ensancha y la línea de terminado se aplana. ¿Qué está pasando y qué harías?
19. En el gráfico de control, un pedido tardó 25 días y el límite superior es 12. Otro tardó 10. ¿A cuál le prestás atención y por qué?
20. Armá el learning board de una mejora que quieras hacer en tu forma de estudiar.
21. Clasificá con MoSCoW el alcance de un proyecto que elijas y explicá dónde está el buffer.
22. ¿Por qué un proyecto rentable puede quedarse sin plata en el medio? ¿Qué tiene que ver el tipo de contrato?
23. ¿En qué se diferencian una auditoría y una retrospectiva?
24. Una simulación de Monte Carlo da P50 = 30 días y P85 = 37. La dirección pide "la fecha". ¿Qué le decís y por qué no 30?
25. Recorré los seis pasos de STATIK para la mesa de ayuda de la facultad.
26. Encontrá tres de los 7 desperdicios en el caso de "En pruebas" que se llena y decí qué harías con cada uno.
27. Dá un ejemplo de mejora kaizen y uno de kaikaku para el equipo de mantenimiento.
28. Proponé dos indicadores que avisen de un problema **antes** de que lo note el cliente.

---

<sub>⚙️ Armado con el material que la cátedra publicó en el campus para la Evaluación 2 (guía de ejercicios de Proyecto y Proceso v1.0, prelecturas de las clases 10 y 12, lectura de integración y contrataciones, cuadernillo de Toyota Kata de Kleer, página del modelo DVF), el capítulo "Formalizando compromisos" de *Construcción de software: una mirada ágil* (Páez et al., EDUNTREF), la guía de métricas de DORA (dora.dev, enero de 2026), los apuntes de un alumno de 1C 2026 (Notion público, ver [Material extra](../Material%20extra/README.md)) y las [guías de la materia](README.md). Las respuestas de los ✍️ son propias: no hay resolución oficial.</sub>
