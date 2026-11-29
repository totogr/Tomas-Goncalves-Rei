# ⚡ Machete para la Evaluación 2 — Proyectos y Procesos (GDSI)

> **Para la última lectura antes del parcial (lunes 30/11).** Solo lo que hay que saber sí o sí, en el orden en que conviene repasarlo. El detalle y los ejercicios resueltos están en el [Resumen para la Evaluación 2](Resumen%20para%20la%20Evaluaci%C3%B3n%202.md).

---

## 🎯 Cómo contestar (vale tanto como saber)

- **Todo es sobre un caso.** Nombrá la **herramienta** y decí **cómo la usás en ese caso**. "Hacer un experimento" o "mejorar la comunicación" valen la mitad.
- **Múltiple choice: siempre justificá.** Sin justificación vale la mitad.
- **Hipótesis explícitas:** si falta un dato, suponelo y escribilo ("supongo un equipo de 5"). Se corrige el razonamiento.
- **No se calcula:** se **diseña** (charter, WBS, tablero), se **elige y justifica** (técnica, contrato, enfoque) y se **critica** (una métrica, una WBS mal hecha, un plan).
- **Si criticás algo, proponé una alternativa.** "No sirve" solo vale a medias.

---

## Las 6 ideas que lo atan todo

1. **Producto, proyecto y proceso** sirven cada uno en un contexto. La pregunta es **cuál conviene y por qué**.
2. **El predictivo funciona si se cumplen sus supuestos:** el alcance se puede definir de antemano y planificar al inicio agrega valor.
3. **El contrato decide quién carga con el riesgo** de que la estimación falle.
4. **Menos trabajo empezado, más trabajo terminado** (límite de WIP y pull).
5. **Una métrica sirve si ayuda a decidir**, no se puede "gamear" fácil y va con otra en tensión.
6. **Mejorar es un ciclo:** observar → hipótesis → probar → evaluar → repetir.

---

# Bloque Proyecto

## 1. Cuándo conviene el enfoque predictivo

**Cuatro condiciones:** alcance **estable y conocible**, **baja incertidumbre**, **contrato cerrado** (precio y fecha fijos), **regulación** que pide planes aprobados.

| | **Producto** | **Proyecto** | **Proceso** |
| --- | --- | --- | --- |
| Duración | Continua | Inicio y fin | Continua |
| Incertidumbre | Se aprovecha (experimentos) | Se intenta eliminar (planificando) | Trabajo impredecible y repetitivo |
| Éxito | Outcomes: uso, satisfacción | Alcance, plazo y costo cumplidos | Flujo predecible |
| Cambios | Esperados | Excepción: control de cambios | Entran cuando hay lugar (pull) |
| Equipo | Estable | Temporal | Estable |
| Plata | "Escalera": valor desde temprano | "Pozo": valor al final | Continuo |

**Triángulo de hierro:** si fijás tiempo, costo **y** alcance, **se sacrifica la calidad**. Predictivo fija alcance y deriva tiempo y costo; ágil fija tiempo y costo y **deja variable el alcance**.

> 🗣️ **Frase para el caso "precio y fecha fijos con necesidades sin definir":** *"Se fuerza el supuesto de que el alcance se puede definir por adelantado. Propongo fijar fecha y presupuesto y dejar variable el alcance con MoSCoW, o partir el contrato: primero un relevamiento corto y una prueba técnica de la integración, después el precio del resto."*

## 2. Charter

- **Para qué:** **autoriza** el proyecto, **designa al PM** y le da **autoridad** sobre los recursos. Lo firma el **sponsor**. Es el primer documento.
- **Qué tiene:** justificación, **objetivos medibles**, alcance de alto nivel (qué entra y qué **no**), interesados clave, riesgos de alto nivel, hitos de alto nivel, presupuesto, criterios de éxito, PM y su autoridad.
- **Qué NO tiene:** tareas con responsables, cronograma día por día, horas por persona. **Eso es plan.**

| **Charter** | **Enunciado de alcance** | **Plan** |
| --- | --- | --- |
| Que el proyecto existe, para qué y quién lo conduce | **Qué** se entrega en detalle | **Cómo y cuándo** |

**Stakeholders:** todos los que **afectan o son afectados**. Matriz **poder × interés**: mucho poder y mucho interés → **gestionar de cerca**; mucho poder y poco interés → mantener satisfecho; poco poder y mucho interés → mantener informado; poco y poco → monitorear. Error típico: olvidarse de legales (normativa de salud) o del área del padrón.

## 3. WBS (EDT)

- Descompone **todo** el trabajo en **entregables** jerárquicos hasta los **paquetes de trabajo**. Base de la estimación, la planificación y el control.
- **Reglas:**
  - **regla del 100%:** todo el alcance y nada más, **incluida la gestión del proyecto**;
  - **sustantivos, no verbos** ("Módulo de recordatorios", no "Programar recordatorios");
  - **sin tiempo ni orden**;
  - sin solapamientos.
- **"Esta lista es nuestra WBS"** (relevar → diseñar → programar → probar): **no lo es**, porque son verbos, está ordenada por fecha, está partida por etapas y no por partes del sistema, y le faltan entregables.

## 4. Estimación

- **Esfuerzo** (horas-persona) ≠ **duración** (calendario) ≠ **costo** (plata).
- **Estimación** = pronóstico, un **rango**, **no se negocia**. **Presupuesto** = decisión de negocio con margen. Para ganar un contrato se baja el **margen**, no la estimación.
- **Insesgado:** erra igual por exceso que por defecto. Si se premia "cumplir", la gente infla.

| Momento | Técnica | Por qué |
| --- | --- | --- |
| **Inicio**, poca información, "¿lo encaramos?" | **Análoga** (o Delphi si no hay referencias) | Alcanza un orden de magnitud; precisión con poca información es **falsa** |
| Algo **muy parecido** a lo ya hecho | Análoga o **paramétrica** (dato histórico por unidad) | Hay historia |
| **Paquete bien definido**, WBS armada | **Bottom-up** + **PERT** en lo incierto | Hay información y la decisión es cara |
| Decisión cara **con datos** | **Monte Carlo** | Da probabilidades ("85% antes del…") |
| Flujo continuo, ítems chicos | **#NoEstimates** | Se proyecta con throughput y lead time |

> 🗣️ **¿Cuándo vale pagar una técnica más precisa?** Cuando la **decisión que depende de ella es cara** (precio fijo, fecha inamovible) **y hay información** para que esa precisión sea real. La tabla de la cátedra hay que **desafiarla**: Monte Carlo es "muy precisa" solo si los datos de entrada son buenos.

## 5. Cronograma, alcance y seguimiento

- **Pasos:** paquetes → actividades → dependencias (fin → inicio) → duraciones → **hitos** (sin duración) → Gantt o red → **camino crítico**.
- **Camino crítico:** la cadena más larga; **cualquier atraso ahí atrasa el proyecto**. Lo demás tiene **holgura**.
- **El caso:** **A → B → C → E → G → H = 11 semanas**. D (padrón) tiene **2 semanas de holgura** y F (reportes) **1**. Ojo: D es el **mayor riesgo técnico**; si se atrasa más de 2 semanas, se vuelve crítica. Hasta la campaña quedan ~10 semanas de margen: es **buffer**, no se regala.
- **Pedido de teleconsulta a mitad del proyecto → control integrado de cambios:** solicitud formal → análisis de impacto en **todas** las áreas (alcance, tiempo, costo, riesgo, calidad) → decide el sponsor o un comité → si se aprueba, se actualiza la **línea base**. Recomendación: **postergarla** (fase 2 o gestionarla como producto). Límite del predictivo: **resiste el cambio aunque aporte valor**.
- **MoSCoW:** Must / Should / Could / **Won't (esta vez)**. **Crea el buffer de alcance**: si todo es Must, no hay de dónde recortar.
- **Buffer:** colchón **explícito y compartido** (de tiempo, alcance o plata). **No** es inflar cada estimación a escondidas (ley de Parkinson).
- **Seguimiento por producto:** el avance se mide por **entregables terminados y aceptados**, no por "% de avance" ni horas consumidas ("al 90% durante meses"). Herramienta: **burn-up** (muestra también los cambios de alcance).
- **Curva en Z:** ~20% lento al inicio, ~60% a ritmo sostenido, ~20% lento al cierre. Proyectar con un solo ritmo engaña.

## 6. Integración y contrataciones

- **Gestión de la integración:** coordinar alcance, tiempo, costo, riesgo y calidad. En PMBOK: charter, plan integrado, **control integrado de cambios**, cierre. En ágil **no desaparece, cambia de lugar**: el **backlog priorizado** y el **Product Owner**.
- **Hacer o comprar:** comprar acelera pero da dependencia y menos control.

| Contrato | Riesgo de quién | Cuándo |
| --- | --- | --- |
| **Precio fijo** | **Proveedor** (lo cubre con margen) | Alcance claro y estable |
| **Tiempo y materiales** | **Cliente** | Alcance incierto |
| **Alcance variable / por iteración** | **Compartido**; el cliente puede cortar | Ágil, producto |

- **"Formalizando compromisos":**
  - T&M es el más compatible con ágil, pero tiene una **trampa**: el cliente explora libre y al final espera un producto completo. Se mitiga mostrando **a qué distancia están los hitos**;
  - precio fijo choca con ágil: se mitiga con estimaciones **no negociables**, **partiendo** el contrato, **aislando al equipo** y avisando desvíos temprano;
  - **T&M con tope y alcance comprometido = la peor opción para el proveedor**;
  - las penalidades del contrato **no se trasladan al equipo**.

---

# Bloque Proceso

## 7. Kanban

- **Kniberg: Kanban prescribe solo tres cosas:** **visualizar** el flujo, **limitar el WIP por estado** y **medir el lead time**. (Scrum prescribe 9, XP 13, RUP más de 120.)
- **Tablero:** columnas = **estados del trabajo**, **nunca personas o roles** ("En pruebas", no "Tester"). **Políticas explícitas:** cuándo algo está listo para pasar, quién mueve, qué es urgente.
- **Límite de WIP:** fuerza a **terminar antes de empezar**, a **ayudar** donde se traba y **deja ver el cuello de botella**. **Cada límite se justifica**: ligalo a cuánta gente trabaja en esa etapa y a qué querés forzar (por ejemplo, el límite bajo en pruebas hace que los desarrolladores ayuden a probar).
- **Pull:** "¿puedo empezar algo nuevo?" → **solo si la columna destino tiene lugar**. Si no, ayudo a destrabar.
- **Clases de servicio (son 4):** **urgente** (carril propio, WIP 1, **regla acordada de antemano**), **fecha fija**, **estándar**, **intangible** (deuda técnica).
- **Bug urgente con la columna llena:** **no** "lo meto igual" (si lo urgente saltea el límite, el límite deja de existir). **Sí** carril urgente con su regla, **pausar visiblemente** un ítem o **swarming**. Si los urgentes son frecuentes, es tema para la **retro**.
- **Método Kanban completo:**
  - **3 principios:** empezar con lo que se hace hoy, cambios evolutivos, liderazgo en todos los niveles;
  - **6 prácticas:** visualizar, limitar el WIP, gestionar el flujo, políticas explícitas, bucles de retroalimentación, mejorar experimentando;
  - **STATIK** (para diseñar el tablero): insatisfacción → demanda → capacidad → flujo → clases de servicio → diseño.

## 8. Métricas de flujo, CFD y gráfico de control

| Métrica | Qué mide |
| --- | --- |
| **Lead time** | Desde que **entra** el pedido hasta producción (lo que ve el cliente) |
| **Cycle time** | Desde que **se empieza** hasta que se termina |
| **Throughput** | Ítems terminados por semana |
| **WIP** | Ítems empezados |

- **Ley de Little:** lead time ≈ WIP / throughput. **Para bajar el lead time sin trabajar más rápido, bajá el WIP.**
- **CFD:**
  - distancia **vertical** = WIP;
  - distancia **horizontal** = lead time;
  - **pendiente** de "terminado" = throughput;
  - **banda que se ensancha = cuello de botella**;
  - "terminado" plana = no sale nada;
  - bandas paralelas = flujo sano.
- **Gráfico de control** (un punto por ítem, cuánto tardó):
  - **dentro** de los límites → variación **común**: **no** se persigue cada caso, se **cambia el sistema**;
  - **fuera** → **causa especial**: se investiga **ese** caso;
  - límites que se angostan → proceso más predecible.

## 9. Kanban vs. Scrum (Kniberg)

**Similitudes:** los dos son Lean y ágiles, usan **pull**, **limitan el WIP**, usan la transparencia para mejorar, entregan temprano y seguido, tienen equipos autoorganizados, parten el trabajo y ajustan el plan con datos.

| | **Scrum** | **Kanban** |
| --- | --- | --- |
| Iteraciones | **Sprints** prescriptos | Opcionales |
| Límite de WIP | **Indirecto** (por sprint) | **Directo** (por estado) |
| Métrica para planificar | **Velocidad** | **Lead time** |
| Cambios durante el trabajo | No se agrega nada al sprint en curso | Entra cuando hay lugar |
| Roles | **Tres** | Ninguno prescripto |
| Equipos | Multifuncionales | Pueden ser especialistas |
| Tablero | Se **reinicia** cada sprint | **Persistente** |
| Estimación y burndown | Prescriptos | Opcionales |

> 🗣️ **No compiten.** Scrum da estructura (equipo que arranca), Kanban da flexibilidad (mantenimiento, soporte, trabajo impredecible). Se pueden combinar.

## 10. Métricas

- **De gestión / flujo:** **cuánto y qué tan rápido** (lead time, throughput, frecuencia de despliegue).
- **De calidad:** **qué tan bien** (tasa de fallos, bugs reabiertos).
- **Métrica** = definición formal; **medición** = tomar el valor; **indicador** = su representación visual. Una métrica tiene **nombre, escala, valor más positivo, forma de medición y estadístico de agregación**.
- **Buena métrica:** atada a un **objetivo** (GQM: objetivo → pregunta → métrica), **difícil de gamear**, **invita a conversar y no a castigar**, **mide la realidad y no el éxito o el fracaso** (Tobias Mayer), **con otra en tensión**.
- **"Tickets cerrados por persona por semana, mínimo 8" → mala.** Incentiva partir tickets, elegir los fáciles, cerrar sin probar y **no colaborar**. Alternativa con GQM: **lead time del equipo** + **bugs reabiertos o change fail rate** + throughput como contexto.
- **DORA son CINCO:**
  - **throughput:** change lead time (commit → producción), deployment frequency, failed deployment recovery time;
  - **inestabilidad:** change fail rate, **deployment rework rate** (la nueva).

  Velocidad y estabilidad **van juntas**: los mejores equipos andan bien en las cinco.
- **Frecuencia alta + fallos altos:** despliegan rápido pero rompiendo (pruebas que no alcanzan). **No frenar los despliegues** (lotes más grandes = peor): mejorar las pruebas, la Definition of Done y achicar los cambios.
- **Indicadores que anticipan:** tiempo de revisión de código, tamaño de los cambios, estabilidad de los requisitos, retrabajo.

## 11. Estimación adaptativa y #NoEstimates

| Enfoque | Cuándo |
| --- | --- |
| **Predictivo** | Baja incertidumbre, **cambiar es caro** |
| **Adaptativo** | Incertidumbre media o alta, se replanifica con datos reales |
| **#NoEstimates** | Trabajo continuo, ítems chicos y **de tamaño parecido** |

- 🔑 **A menor costo de cambio y mayor incertidumbre, menos sentido tiene estimar en detalle por adelantado.**
- **Equipo de mantenimiento al que le piden "estimen las horas de cada pedido y comprométanse":** no conviene. La incertidumbre es alta (un bug), estimar cuesta casi lo mismo que hacer, cambiar es barato y el compromiso por ítem genera **sesgo**.
- **Previsibilidad sin estimar:**
  - con el **lead time**: *"el 85% de los pedidos chicos sale en 4 días o menos"*;
  - con el **throughput**: *"8 a 12 por semana → estos 20, en 2 o 3 semanas"*;
  - hace falta: ítems parecidos, flujo estable (WIP limitado) y datos.
- **Cuándo no alcanza:** un ítem **mucho más grande o nuevo** (la teleconsulta), un **compromiso contractual** de plata o fecha, cuando **el equipo o el proceso cambiaron**, o **al arrancar** sin datos.
- **Monte Carlo:** sortear miles de veces con datos históricos (**bootstrapping**) → histograma → **P50** (moneda al aire) y **P85** (6 de cada 7: **lo que se compromete**). **Nunca se compromete el promedio.**
- **Takt time** (en la materia): tiempo promedio **entre dos entregas**.

## 12. Mejora continua

- **El ciclo:** observar (tablero, CFD, lead time) → **hipótesis** → probar **un** cambio chico → **evaluar contra una línea de base** → adoptar (queda como política explícita), ajustar o descartar.
- **Hipótesis bien escrita:** *"Si [cambio], entonces [métrica] [se mueve cuánto] en [plazo]"*. Ejemplo: *"Si refinamos cada pedido con recepción antes de empezarlo, los retrocesos desde 'En pruebas' bajan a la mitad en 3 semanas"*.
- **Refinamiento:** los ítems entran **entendidos** (criterios de aceptación con ejemplos), **divididos** y **listos**. Sin refinar: tarjetas que **vuelven para atrás**, retrabajo y más lead time para todos.
- **Retrospectiva:** se llevan **datos** (no sensaciones), se busca la causa (**5 porqués**) y se sale con **una o dos acciones**: **pocas** (la capacidad de cambio también tiene WIP), **accionables** ("escribir las pruebas de aceptación antes de desarrollar", no "mejorar la calidad") y **revisables** (lo primero de la próxima retro).
- **Kaizen** (pasos chicos) vs. **kaikaku** (cambio radical).
- **7 desperdicios:** trabajo a medio hacer, funcionalidades extra, reaprendizaje, traspasos, cambio de contexto, demoras, defectos.

## 13. Toyota Kata

- **Qué es:** práctica (Mike Rother) para volver la mejora un **hábito**, con **pensamiento científico**. Dos patrones: **Improvement Kata** y **Coaching Kata**.
- **Improvement Kata, 4 pasos:**
  1. **Desafío:** la dirección a largo plazo;
  2. **Condición actual:** con datos, mirada donde ocurre;
  3. **Siguiente condición objetivo:** el **próximo escalón** alcanzable pronto, un **estado** del proceso, **no** el desafío entero;
  4. **Experimentar** de a un cambio, con una **predicción**.
- **Coaching Kata, 5 preguntas** (siempre en orden, frente al learning board):
  1. ¿Cuál es la **condición objetivo**?
  2. ¿Cuál es la **condición actual**? Acá va la reflexión sobre el último paso: ¿cuál fue?, ¿qué esperabas?, ¿qué pasó?, ¿qué aprendiste?
  3. ¿Qué **obstáculos** te impiden llegar? ¿**Cuál** abordás ahora?
  4. ¿Cuál es tu **próximo paso**? ¿Qué **esperás** que pase?
  5. ¿Cuándo vemos **qué aprendimos**? (**No** "¿para cuándo lo tenés?".)
- **El coach** pregunta para que el aprendiz incorpore el patrón. **No le da la solución.**
- **Learning board** (tablero del aprendiz): **desafío | condición objetivo (con fecha) | condición actual | obstáculos | registro de experimentos** (paso, qué esperaba, qué pasó, qué aprendí). El aprendiz lo actualiza **antes** de cada sesión.

## 14. Lo complementario (🟢, una línea cada uno)

- **Indicadores y sistemas de gestión:** pocos indicadores conectados a objetivos, con una **cadencia** para mirarlos y **decisiones** que salen de ellos. Combinar de resultado con anticipatorios.
- **Flujo de fondos:** un proyecto rentable puede quedarse **sin caja en el medio** (sueldos todos los meses, cobro por hitos o al final). Con precio fijo, un hito atrasado **atrasa el cobro**.
- **Auditoría vs. retro:** la **auditoría** la hace alguien **independiente**, para **verificar el cumplimiento** de un criterio. La **retro** la hace el **equipo** para **aprender**.
- **Riesgos DVF:** **D**eseabilidad, **F**actibilidad, **V**iabilidad. Importa **cómo tratás el riesgo** (mitigar, contingencia, transferir, aceptar), no acertar la categoría.

---

## ❌ Las 12 trampas más probables

1. Charter con tareas u horas.
2. WBS con verbos, ordenada por fecha o sin la gestión del proyecto.
3. "Esta técnica de estimación es la mejor". **Depende del momento y de la información.**
4. Confundir esfuerzo con duración.
5. Bajar la **estimación** para ganar el contrato, en lugar del **margen**.
6. Columnas del tablero con nombres de personas o roles.
7. Límites de WIP sin justificar.
8. "Es urgente, lo meto igual".
9. Mirar una sola métrica o criticarla sin proponer otra.
10. "DORA tiene 4 métricas". **Son 5.**
11. Comprometer el promedio o el P50. **Se compromete el P85.**
12. Condición objetivo = desafío; coach que da la solución; retro con diez acciones.

---

## 🧭 Si en el caso aparece… usá…

| Si aparece… | Usá… |
| --- | --- |
| Alcance conocido, fecha y presupuesto fijos, regulación | **Enfoque predictivo**: charter, WBS, cronograma, control de cambios |
| "No sabemos qué van a usar los pacientes" | **Enfoque de producto**: releases cortos, experimentos |
| Precio fijo con necesidades sin definir | Alcance variable con **MoSCoW**, o **partir el contrato** |
| Un pedido nuevo grande a mitad del proyecto | **Control integrado de cambios** → línea base |
| "Estamos al 90%" hace meses | **Seguimiento por producto**, burn-up |
| Una columna siempre llena | **Cuello de botella**: límite de WIP, ayudar ahí, CFD |
| Un urgente con el WIP lleno | **Clase de servicio urgente** con regla acordada |
| Tarjetas que vuelven para atrás | **Refinamiento** (con ejemplos) + hipótesis de mejora |
| Métrica individual con meta ("8 tickets") | **Efectos perversos** + alternativa con **GQM**, del equipo y en tensión |
| Despliegan mucho y rompen mucho | **DORA**: no frenar, mejorar la estabilidad |
| "¿Cuándo está?" sin estimar cada ítem | **Lead time / throughput**, **Monte Carlo**, **P85** |
| Un ítem lento | **Gráfico de control**: ¿adentro (sistema) o afuera (causa especial)? |
| Problemas que se repiten | **Retro** con datos, **5 porqués**, una o dos acciones revisables, **Toyota Kata** |

<sub>⚙️ Destilado del [Resumen para la Evaluación 2](Resumen%20para%20la%20Evaluaci%C3%B3n%202.md), que cita las fuentes (material del campus del 24/11, Kniberg y Skarin, *Construcción de software: una mirada ágil*, cuadernillo de Toyota Kata de Kleer, guía DORA de enero de 2026). Respuestas modelo propias: no hay resolución oficial.</sub>
