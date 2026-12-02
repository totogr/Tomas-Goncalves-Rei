# Material extra — Ciencia de Datos

Material **de terceros**, ya publicado por sus autores, que se guarda acá para tenerlo a mano y usarlo como fuente al armar las guías y el [Resumen para el parcial](../Gu%C3%ADas%20de%20estudio/Resumen%20para%20el%20parcial.md). **No es material propio**: los créditos son de quienes lo armaron.

> ⚠️ Las resoluciones y apuntes de otros alumnos **pueden tener errores**. Lo que se pasa a nuestras guías se revisa antes; si algo de acá contradice al resumen, vale el resumen (y si no, avisame y lo corregimos).

## Contenido

| Carpeta | Qué hay | Fuente |
| --- | --- | --- |
| `Parciales anteriores/` | Parciales de la **cátedra Rodríguez** (2022-06, 2022-10, 2023-10, recuperatorio 2023-11, 2025-10-16, recuperatorio 2025-11-20 y el de esta cursada, **2026-10-29, con la resolución de la cátedra**), un enunciado sin fecha y ejemplos de preguntas tipo parcial. Algunos con respuestas o resolución | Notion público de un alumno de la cátedra Rodríguez (2C 2025): [apuntes de Ciencia de Datos](https://scratched-lantern-d4a.notion.site/apuntes-de-Ciencia-de-Datos-257716c1daf48005b682f0ec543b4129) |
| `Finales anteriores/` | Final del 13-12-2022 | Mismo Notion |
| `Parciales anteriores/Banco de preguntas de examen (Rodríguez, 1C 2026).pdf` | **Banco de preguntas de examen** de la cátedra Rodríguez ordenado por tema (7 páginas, sin resolver): Naive Bayes con Laplace, lexicones, Bag of Words, CNN, RNN, Deep Belief, GAN y todo lo de la primera parte. Se resolvió en el [Resumen para el segundo parcial](../Gu%C3%ADas%20de%20estudio/Resumen%20para%20el%20segundo%20parcial.md) | Repo público de GitHub de una alumna de la cátedra Rodríguez (1C 2026), listado en FIUBA-Repos (TA047) |
| `Resúmenes de otros/` | `ResumenCiencia.pdf`: resumen de toda la materia | Mismo Notion |
| `Apuntes Notion (Rodríguez 2C 2025)/` | El texto completo del Notion: apuntes por clase, 60 preguntas tipo parcial con respuestas, material para el integrador y resúmenes por unidad | Mismo Notion |
| `Apuntes GitHub (Martinelli 1C 2026)/` | Apuntes por clase de **otra cátedra** (Martinelli): Pandas, Spark, ML, clustering, reducción de dimensiones, NLP, IA | [pedrociliberto/CienciaDeDatos-2026C1](https://github.com/pedrociliberto/CienciaDeDatos-2026C1/tree/main/cdd-apuntes) |

## Errores conocidos en este material

| Dónde | Qué dice | Lo correcto |
| --- | --- | --- |
| Notion — funciones de activación | Sigmoide para regresión | En regresión la salida es **lineal** |
| Notion — funciones de activación | Softmax para "N clases simultáneas" | Softmax = **multiclase excluyente**; para multi-label, **sigmoide por neurona** |
| Notion — regularización | El dropout "hace que la red dependa de unas pocas neuronas" | Es al revés: **evita** que dependa de pocas neuronas |
| Notion — examen 13/12/2022 resuelto (Chile/Uruguay) | Cuenta el documento de prueba como de la clase C: P(C) = 4/5 y P(Chileno \| C) = (8 + 1) / (13 + 6) | El de prueba no cuenta: P(C) = **3/4** y P(Chileno \| C) = (5 + 1) / (8 + 6) = **3/7** |
| Notion — examen 22/12/2022 (Deep Belief) | Es "una alternativa al backpropagation (también conocida como desvanecimiento del gradiente)" | El desvanecimiento del gradiente es el **problema** que la DBN esquiva preentrenando capa por capa; el ajuste final **sí** usa backpropagation |
| Notion — esquema de CNN | input → pooling → fully connected → output; "el pooling hace uso de la función de activación" | Falta la capa **convolucional**. La ReLU va después de la convolución; el pooling solo reduce el tamaño |
| Notion — lexicón (examen 22/12/2022) | Puntúa los documentos con PMI | Con un lexicón dado alcanza con **buscar y sumar** puntajes. PMI (Turney) es para frases que **no están** en el lexicón |

## No se guardó (revisado en FIUBA-Repos, TA047)

- **Los TPs de otros grupos** (cátedra Rodríguez 1C 2025 y 1C 2026, y de la cátedra Martinelli): tienen **nombres y padrones**. Del TP2 de 1C 2026 (clasificación de reseñas) se tomaron solo **las conclusiones del método**, con palabras propias, en el [Resumen para el segundo parcial](../Gu%C3%ADas%20de%20estudio/Resumen%20para%20el%20segundo%20parcial.md#11-preguntas-sobre-el-tp2-).
- **Los apuntes de ese mismo repo** (unidades 1 a 8): cubren solo la primera parte, que ya está en las guías.
- **Un apunte web de la cátedra Martinelli**: es otra cátedra, con otro programa.
- **Otro repo de un alumno de la cátedra Rodríguez (2C 2025):** solo enlaza al mismo Notion que ya está guardado.
