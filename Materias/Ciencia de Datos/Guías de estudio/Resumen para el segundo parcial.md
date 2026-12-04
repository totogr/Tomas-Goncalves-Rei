# 📗 Resumen para el segundo parcial — Ciencia de Datos

> **Qué cubre:** todo lo que se vio **después del primer parcial**, que llegó hasta redes neuronales. Es decir: **lenguaje natural** (PLN), **embeddings**, **redes profundas**, **recurrentes**, **GAN** y **Transformers**, más lo que se pueda preguntar de **LLMs y RAG**.
> 📅 **Parcial: jueves 10/12/2026.** El día anterior (miércoles 9/12) es el de Redes: el plan de abajo reparte los dos. Puede caer alguna pregunta de la primera parte: está en la [sección 12](#12-lo-de-la-primera-parte-que-puede-volver).
>
> **De dónde salen las prioridades:**
> - los **exámenes de diciembre de 2022** de la cátedra Rodríguez (13/12 y 22/12), que tomaron justamente esta segunda parte;
> - un **banco de preguntas de examen** de la cátedra Rodríguez armado en 1C 2026 (repo público de una alumna);
> - lo que el profe marcó como "pregunta de examen" en las teóricas ([Remarcado en clase](Remarcado%20en%20clase.md)).
>
> **Se complementa con** las guías [11](11%20-%20Procesamiento%20de%20lenguaje%20natural.md), [12](12%20-%20Introducci%C3%B3n%20al%20aprendizaje%20profundo.md), [14](14%20-%20Embeddings%20%28Word2Vec%29.md), [15](15%20-%20Redes%20recurrentes%20%28RNN%2C%20LSTM%2C%20GRU%29.md) y [16](16%20-%20IA%20generativa%20-%20GAN%2C%20Deep%20Fakes%20y%20Transformers.md), que tienen el desarrollo completo.

> 🟢 **¿Te perdés con las definiciones?** Leé primero el [Resumen simple para el segundo parcial](Resumen%20simple%20para%20el%20segundo%20parcial.md): los mismos temas contados como una historia, con analogías y sin tecnicismos.

**Leyenda:** 🔴 = salió en exámenes o el profe dijo "esto es pregunta de examen" · 🟠 = muy probable · ✍️ = ejercicio con cuentas, resuelto.

---

## 🗓️ Qué entra y cómo estudiarlo

| Clase | Tema | Sección | Guía |
| --- | --- | --- | --- |
| 13/10 (teórica) | PLN: Bag of Words, Naive Bayes con Laplace, análisis de sentimientos, extracción de información | [1](#1-del-texto-a-los-números) · [2](#2-naive-bayes-con-laplace-) · [3](#3-análisis-de-sentimientos-y-lexicones-) · [4](#4-extracción-de-información) | [11](11%20-%20Procesamiento%20de%20lenguaje%20natural.md) |
| 22/10 (práctica) | PLN en la práctica: limpieza, tokenización, stemming, stop words, TF-IDF | [1](#1-del-texto-a-los-números) | [11](11%20-%20Procesamiento%20de%20lenguaje%20natural.md) |
| 03/11 (teórica) | Redes profundas: RBM, DBN, autoencoders, CNN; recurrentes | [6](#6-redes-profundas-rbm-dbn-autoencoders-y-cnn-) · [7](#7-redes-recurrentes-) | [12](12%20-%20Introducci%C3%B3n%20al%20aprendizaje%20profundo.md) · [15](15%20-%20Redes%20recurrentes%20%28RNN%2C%20LSTM%2C%20GRU%29.md) |
| 05/11 (práctica) | Embeddings: Word2Vec con *El Quijote* y preentrenados | [5](#5-embeddings-) | [14](14%20-%20Embeddings%20%28Word2Vec%29.md) |
| 10/11 y 12/11 | Recurrentes, GAN, deep fakes, Transformers (atención, Q/K/V) | [7](#7-redes-recurrentes-) · [8](#8-gan-y-deep-fakes-) · [9](#9-transformers-) | [15](15%20-%20Redes%20recurrentes%20%28RNN%2C%20LSTM%2C%20GRU%29.md) · [16](16%20-%20IA%20generativa%20-%20GAN%2C%20Deep%20Fakes%20y%20Transformers.md) |
| 19/11 (práctica) | Por qué perdió la recurrencia, attention desde cero, Hugging Face | [7](#7-redes-recurrentes-) · [9](#9-transformers-) | [15](15%20-%20Redes%20recurrentes%20%28RNN%2C%20LSTM%2C%20GRU%29.md) · [16](16%20-%20IA%20generativa%20-%20GAN%2C%20Deep%20Fakes%20y%20Transformers.md) |
| 24/11 y 01/12 | ML + LLMs · LLMs + RAG | [10](#10-llms-y-rag-) | ⚠️ Sin slides todavía |
| — | Preguntas sobre el **TP2** | [11](#11-preguntas-sobre-el-tp2-) | Notas del TP2, solo en local |

### Plan de estudio (del jueves 3/12 al jueves 10/12)

| Día | 🌐 Redes (**mié 9/12**) | 📊 Ciencia de Datos (**jue 10/12**) |
| --- | --- | --- |
| **jue 3/12** | Sección 1 y el ✍️ de las 3 sucursales | Secciones **1 y 2**: los **cuatro ✍️ de Naive Bayes** a mano, sin mirar la resolución |
| **vie 4/12** | Criterios y cuentas + tu TP + sección 7 | Secciones **3 a 5**: el ✍️ del **lexicón** y las analogías de embeddings |
| **sáb 5/12** | MPLS y WiFi | Secciones **6 y 7**: dibujá de memoria la **CNN** y escribí las **tres estructuras de una RNN** con un ejemplo cada una |
| **dom 6/12** | RAN, NFV e IoT | Secciones **8 a 10**: el esquema de una **GAN**; Q/K/V, por qué √d<sub>k</sub> y la máscara en voz alta |
| **lun 7/12** | Simulacro con reloj | La [sección 11](#11-preguntas-sobre-el-tp2-) con las **notas de tu TP2** |
| **mar 8/12** | No confundir, Ojo con esto y preguntas del TP | Un ✍️ de Naive Bayes, para no perder la mano (30 min) |
| **mié 9/12** | 📝 **Parcial de Redes** | A la tarde: [preguntas para practicar](#15-preguntas-para-practicar-sin-mirar) con reloj, [No confundir](#13-no-confundir) y [Ojo con esto](#14-ojo-con-esto-errores-típicos) |
| **jue 10/12** | — | 📝 **Parcial de Ciencia de Datos** |

> Los dos parciales son **seguidos**: hasta el lunes, unas **dos terceras partes del día para Redes** y el resto para Ciencia de Datos; el miércoles a la tarde, todo Ciencia de Datos. Las preguntas sobre cada TP están en notas aparte, **solo en local** (tienen datos del grupo).

---

## 🔴 Lo que más se toma

| # | Pregunta | Dónde salió | Sección |
| --- | --- | --- | --- |
| 1 | **Naive Bayes con Laplace**: vocabulario, P(clase), P(palabra \| clase), a qué clase pertenece | Examen 13/12/2022 (dos temas), banco 1C 2026 (tres ejercicios). El profe la marcó como **"pregunta de examen final"** (13/10) | [2](#2-naive-bayes-con-laplace-) |
| 2 | **Lexicón de sentimientos**: qué es, cómo se usa, ventajas y desventajas; puntuar documentos y **aspectos** | Examen 13/12/2022, examen 22/12/2022, banco 1C 2026 | [3](#3-análisis-de-sentimientos-y-lexicones-) |
| 3 | **Esquema de una CNN**: capas, orden y funciones de activación | Examen 13/12/2022 (dos temas), banco | [6](#6-redes-profundas-rbm-dbn-autoencoders-y-cnn-) |
| 4 | **Las 3 estructuras de una RNN** con ejemplos y su principal problema · **qué define a una red recurrente** | Examen 22/12/2022, banco. El profe: "esto lo tienen que saber" (03/11) | [7](#7-redes-recurrentes-) |
| 5 | **Cómo se entrena una Deep Belief Network** (con V/F) | Examen 22/12/2022, banco | [6](#6-redes-profundas-rbm-dbn-autoencoders-y-cnn-) |
| 6 | **GAN**: esquema y uso · **GRU y LSTM** · **embeddings** · **autoencoder** | Banco 1C 2026 | [5](#5-embeddings-) · [6](#6-redes-profundas-rbm-dbn-autoencoders-y-cnn-) · [7](#7-redes-recurrentes-) · [8](#8-gan-y-deep-fakes-) |
| 7 | **Bag of Words** (con un choice de representaciones), **stop words**, **TF-IDF** | Banco 1C 2026 | [1](#1-del-texto-a-los-números) |
| 8 | **Preguntas sobre los TPs** (qué técnica usaron y qué impacto tuvo) | En **todos** los exámenes | [11](#11-preguntas-sobre-el-tp2-) |

> 🆕 **Transformers y LLMs** no aparecen en los exámenes viejos porque no estaban en el programa. Este cuatrimestre se dieron **tres clases** con ese tema, así que es muy probable que entren: la [sección 9](#9-transformers-) tiene lo esencial.

---

## 1. Del texto a los números

**La idea:** ningún modelo trabaja con palabras. Antes hay que **vectorizar** el texto.

### Preprocesamiento

| Paso | Qué hace | Ejemplo |
| --- | --- | --- |
| **Tokenizar** | Partir el texto en **tokens** (palabras, signos) | "No me gustó." → [No, me, gustó, .] |
| **Normalizar** | Minúsculas, sin tildes, sin espacios de más | "Fàntástiço" → "fantastico" |
| **Stop words** 🔴 | Sacar palabras **muy frecuentes que no distinguen clases** | "el", "de", "que", "y", "a" |
| **Stemming** | Cortar sufijos y quedarse con la **raíz**. Es bruto | "corriendo", "corrió" → "corr" |
| **Lematización** | Llevar a la **forma de diccionario** (el lema). Más fina | "corrían" → "correr" · "maravillosa" → "maravilloso" |
| **N-gramas** | Tomar grupos de N palabras para no perder expresiones | "no me gustó", "Buenos Aires" |
| **Subpalabras** | Partir en **fragmentos frecuentes** (lo que hacen los LLM) | "desfibrilador" → "des", "fibril", "ador" |

> ⚠️ **Sacar stop words no siempre conviene.** En sentimientos, "no" es una stop word típica y **da vuelta** el significado.

### Bag of Words (bolsa de palabras) 🔴

- **Qué es:** cada documento es un vector con **cuántas veces aparece cada palabra del vocabulario**.
- **Por qué "bolsa":** **no importa el orden** (no es una lista) y **las palabras se repiten** (no es un conjunto).
- **Cómo queda:** una **matriz documento-término** (una fila por documento, una columna por palabra), **enorme y dispersa** (casi todo ceros).
- **No es exclusiva de Naive Bayes:** sirve para Random Forest, regresión logística o cualquier modelo.

> ✍️ **Choice del banco 1C 2026.** Documentos:
> 1. "El mejor clima, fue el mejor clima"
> 2. "El clima no fue lo que esperábamos."
> 3. "Esperábamos el mejor clima, y no fue."
>
> Vocabulario en orden: el, mejor, clima, fue, no, lo, que, esperábamos. ¿Qué representación del **documento 1** es correcta?
>
> | | el | mejor | clima | fue | no | lo | que | esperábamos |
> | --- | --- | --- | --- | --- | --- | --- | --- | --- |
> | a | 1 | 1 | 1 | 1 | 0 | 0 | 0 | 0 |
> | b | 2 | 2 | 2 | 1 | 0 | 0 | 0 | 0 |
> | c | 0,28 | 0,28 | 0,28 | 0,14 | 0 | 0 | 0 | 0 |
>
> **Respuesta:** **b** es el Bag of Words de conteos ("el" aparece 2 veces, contando "El" en minúscula). **c** también es correcta: es la misma bolsa **dividida por las 7 palabras** del documento (2/7 ≈ 0,28 y 1/7 ≈ 0,14), es decir, la **frecuencia de término (TF)**. La **a** es la versión **binaria** (solo presencia): si la marcás, aclará que es BoW **binarizado**, no el de conteos.

### TF-IDF 🔴

- **El problema que resuelve:** las palabras que aparecen en **todos** los documentos tienen conteos altos pero **no distinguen** nada.
- **TF** (*term frequency*): qué tan frecuente es la palabra **en este documento**.
- **IDF** (*inverse document frequency*) = **log(N / df)**: qué tan **rara** es en el corpus (N = documentos, df = documentos donde aparece).
- **TF-IDF = TF × IDF.** Alto = la palabra aparece mucho **en este** documento y en **pocos** de los demás.
- **Ejemplo:** si "película" está en los 4 documentos, idf = log(4/4) = **0**: no pesa en ninguno.
- **Para qué se usa:** representar documentos para clasificarlos o buscarlos, y encontrar las **palabras clave** de cada uno.

### Similitud coseno

- **cos(v, w) = (v · w) / (|v| · |w|)**: mide el **ángulo**, no el largo.
- **Por qué no el producto punto:** favorece a los documentos **largos**.
- 1 = misma dirección, 0 = nada en común.

### Los límites de la bolsa

1. **Pierde el orden:** "el perro mordió al hombre" = "el hombre mordió al perro".
2. **Pierde el contexto:** "banco" de plaza = "banco" de plata.
3. **No sabe que dos palabras se parecen:** "auto" y "vehículo" son columnas sin relación.

→ Los resuelven los **embeddings** (el 3) y los **Transformers** (el 1 y el 2).

> 🔑 **Conexión con la fuga de datos** (que se tomó en el primer parcial): el **vocabulario** y el **IDF** se calculan **solo con el entrenamiento** (`fit` en train, `transform` en test). Si se calculan con todo el dataset, el test se filtra en el modelo.

---

## 2. Naive Bayes con Laplace 🔴

**La idea:** elegir la clase más probable dado el documento, **contando palabras**.

> **c = argmax<sub>c</sub> P(c) · ∏ P(palabra<sub>i</sub> | c)**

| Qué se calcula | Fórmula |
| --- | --- |
| **P(c)** | documentos de la clase c / documentos totales (de **entrenamiento**) |
| **P(w \| c) con Laplace** | **(veces que aparece w en la clase c + 1) / (total de palabras de la clase c + \|V\|)** |

- **Por qué se saca P(d):** es igual para todas las clases, no cambia cuál gana.
- **Los dos supuestos "ingenuos"** (los dos son falsos, pero igual funciona muy bien):
  1. **el orden no importa**;
  2. **las palabras son independientes** dada la clase (después de "Buenos" casi siempre viene "Aires").
- **Por qué Laplace (*add-one*):** si una palabra nunca apareció en una clase, su probabilidad da **0** y **anula toda la multiplicación**. Se suma 1 a cada conteo y |V| al denominador para que siga sumando 1.
- **Variante binarizada:** se cuenta si la palabra **aparece o no** en cada documento, no cuántas veces. En sentimientos suele andar **mejor**.
- El profe aclaró que en el examen se puede decir "probabilidad" aunque en rigor son **estimaciones**.
- **En scikit-learn** (`MultinomialNB`), el suavizado es el parámetro **`alpha`**: **`alpha = 1` es Laplace** (*add-one*); con `alpha < 1` se suma menos que 1 (suavizado de **Lidstone**). `fit_prior = False` usa priors **uniformes** en vez de P(c) contada.

> ⚠️ **Qué es |V| si el documento de prueba trae una palabra nueva.** La cátedra **suma la palabra nueva al vocabulario** (en la slide escribe el denominador como "|V| + 1"). Lo confirma el ejercicio del desfibrilador: con esa convención da exactamente una de las opciones del choice. **En el examen, escribí qué palabras contás en el vocabulario.**

### ✍️ Ejercicio 1 · Chile y Uruguay (examen 13/12/2022)

| Doc | Palabras | Clase |
| --- | --- | --- |
| 1 | Chileno Santiago Chileno | C |
| 2 | Chileno Chileno Valparaíso | C |
| 3 | Chileno Allende | C |
| 4 | Montevideo Uruguay Chileno | U |
| 5 (prueba) | Chileno Chileno Chileno Montevideo Uruguay | ? |

- **Vocabulario:** {Chileno, Santiago, Valparaíso, Allende, Montevideo, Uruguay} → **|V| = 6**.
- **P(C) = 3/4 · P(U) = 1/4.**
- **Palabras por clase:** C tiene **8**, U tiene **3**.
- **P(Chileno | C) = (5 + 1) / (8 + 6) = 3/7** · P(Chileno | U) = (1 + 1) / (3 + 6) = 2/9.
- P(Montevideo | C) = P(Uruguay | C) = 1/14 · P(Montevideo | U) = P(Uruguay | U) = 2/9.
- **P(C | d5) ∝ 3/4 · (3/7)³ · (1/14)² ≈ 0,0003** · **P(U | d5) ∝ 1/4 · (2/9)⁵ ≈ 0,0001** → **gana C**.

### ✍️ Ejercicio 2 · Star Wars (examen 13/12/2022 y banco)

| Doc | Palabras | Clase |
| --- | --- | --- |
| 1 | Star Wars | A |
| 2 | Star Wars Game | A |
| 3 | Star Trek | B |
| 4 (prueba) | Star estrella | ? |

- **a) Vocabulario:** {Star, Wars, Game, Trek, **estrella**} → **|V| = 5** (con la convención de la cátedra; si no contás "estrella", |V| = 4: aclaralo).
- **b) P(A) = 2/3** · **c) P(B) = 1/3**.
- **d) P(estrella | A) = (0 + 1) / (5 + 5) = 1/10.** La clase A tiene 5 palabras.
- *(No lo piden, pero:)* P(A | d4) ∝ 2/3 · 3/10 · 1/10 = **0,02** y P(B | d4) ∝ 1/3 · 2/7 · 1/7 ≈ **0,014** → **gana A**.

### ✍️ Ejercicio 3 · El desfibrilador (banco 1C 2026, choice)

| Doc | Palabras | Clase |
| --- | --- | --- |
| 1 | Hola Chau | A |
| 2 | Chau Chau Chau | B |
| 3 (prueba) | desfibrilador | ? |

**¿P(desfibrilador | A)?** → |V| = {Hola, Chau, desfibrilador} = 3; la clase A tiene 2 palabras.
- **P = (0 + 1) / (2 + 3) = 1/5 = 0,2.** ✅
- **0 es la trampa:** es lo que da **sin** Laplace.

### ✍️ Ejercicio 4 · Críticas (banco 1C 2026)

| Doc | Palabras | Clase |
| --- | --- | --- |
| 1 | gran obra | POS |
| 2 | muy divertida | POS |
| 3 | horrible obra | NEG |
| 4 | obra terriblemente mala | NEG |
| 5 (prueba) | obra terriblemente divertida | ? |

- **a) Vocabulario:** {gran, obra, muy, divertida, horrible, terriblemente, mala} → **|V| = 7** (la prueba no trae palabras nuevas).
- **b) P(POS) = 2/4 = 1/2 · P(NEG) = 1/2.**
- **Palabras por clase:** POS tiene **4**, NEG tiene **5** → denominadores 4 + 7 = **11** y 5 + 7 = **12**.

| Palabra | P(· \| POS) | P(· \| NEG) |
| --- | --- | --- |
| obra | (1+1)/11 = **2/11** | (2+1)/12 = **1/4** |
| terriblemente | (0+1)/11 = **1/11** | (1+1)/12 = **1/6** |
| divertida | (1+1)/11 = **2/11** | (0+1)/12 = **1/12** |

- **c) P(POS | d5) ∝ 1/2 · 2/11 · 1/11 · 2/11 = 2/1331 ≈ 0,00150**
- **P(NEG | d5) ∝ 1/2 · 1/4 · 1/6 · 1/12 = 1/576 ≈ 0,00174**
- Normalizando: **POS ≈ 46 %, NEG ≈ 54 %**.
- **d) Gana NEG.** Es el ejemplo perfecto de la limitación: "terriblemente divertida" es un elogio, pero el modelo no ve el **orden** ni el **contexto**, y "terriblemente" solo apareció en una crítica negativa.

---

## 3. Análisis de sentimientos y lexicones 🔴

### Qué detecta

- **Es clasificar texto** según la **actitud** de quien escribe. También se llama minería de opiniones o análisis de subjetividad.
- **Tipología de Scherer:** emoción (corta e intensa), estado de ánimo (suave y largo), postura interpersonal, **actitud** (preferencia hacia algo o alguien) y rasgo de personalidad. **El análisis de sentimientos detecta actitudes.**
- **¿Se pueden detectar otras emociones además de positivo/negativo?** 🔴 **Sí.** Se puede puntuar **de 1 a 5**, o detectar emociones y actitudes concretas: **simpatía, amor, odio, deseo, enojo, tristeza, miedo**. Hay lexicones con esas categorías (**LIWC**, con más de 70 clases).
- **Tres niveles:** ¿positivo o negativo? → puntaje de 1 a 5 → **quién** opina, **sobre qué** y **qué tipo** de actitud.

### El algoritmo de Pang y Lee (clasificar críticas)

1. **Tokenizar** cuidando HTML, @usuarios, #hashtags, **mayúsculas** y **emoticones** (muy útiles).
2. **Extraer características:**
   - usar **todas las palabras**, no solo adjetivos (funcionó mejor);
   - **negación:** marcar con `NO_` lo que hay entre la negación y el próximo signo de puntuación: "no me gustó esta película, pero…" → "no **NO_me NO_gustó NO_esta NO_película** pero…".
3. **Clasificar** con Naive Bayes (mejor **binarizado**), MaxEnt o SVM.

**Lo que le cuesta:** las sutilezas ("úsela con las ventanas cerradas") y las **expectativas frustradas** ("tiene grandes actores… sin embargo es terriblemente aburrida"). **El "pero" suele invalidar lo anterior.**

### Lexicones 🔴

**Qué es un lexicón:** una **lista de palabras ya clasificadas** por polaridad (positiva o negativa), a veces con **intensidad** o con categorías de emoción.

| Lexicón | Qué tiene |
| --- | --- |
| **General Inquirer** | Positivas, negativas y categorías como fuerte/débil |
| **LIWC** | Más de 70 clases, **en español**, pago |
| **MPQA** | Polaridad con **intensidad** |
| **Bing Liu** | Solo positiva/negativa |
| **SentiWordNet** | Basado en WordNet: puntaje **positivo, negativo y objetivo** por palabra |

**Cómo se usa:** se **preprocesa** el texto, se busca cada palabra en el lexicón, se **suman** los puntajes (positivos − negativos) y, si supera un umbral, el texto es positivo.

| | **Lexicón** | **Entrenar un clasificador desde cero** |
| --- | --- | --- |
| Datos etiquetados | **No necesita** (es no supervisado) | **Necesita** muchos ejemplos etiquetados |
| Velocidad para arrancar | **Inmediato** | Hay que entrenar y validar |
| Interpretable | **Sí**: se ve qué palabra sumó o restó | Menos |
| Dominio | **Genérico**: "impredecible" es bueno en una película y malo en un auto | **Aprende el vocabulario del dominio** |
| Contexto, negación, ironía | **No los ve** si no se agregan reglas | Los aprende en parte (con n-gramas o redes) |
| Idioma y cobertura | La mayoría son **en inglés**; palabras que no están **no suman** | Cubre lo que haya en los datos |
| Precisión | Menor | **Mayor**, si hay buenos datos |

> 🔑 **Respuesta corta:** el lexicón es **rápido, barato y no necesita etiquetas**, pero es **genérico** y no entiende el contexto. El clasificador **aprende el dominio** y es más preciso, pero necesita **datos etiquetados**.

### ✍️ Puntuar documentos con un lexicón (examen 22/12/2022)

**Lexicón:** maravilloso (+), aburrido (−), ansiedad (−), iluminado (+), terrible (−), divertido (+), apesta (−).

**¿Qué hay que hacer antes de usar el lexicón?**
1. **Tokenizar** y pasar a **minúsculas** (y sacar tildes si el lexicón no las tiene).
2. **Lematizar** (o hacer *stemming*) para que "maravillosa" coincida con "**maravilloso**" del lexicón.
3. **Tratar la negación:** "no es divertido" tiene que restar, no sumar.
4. Opcional: sacar stop words (pero **no** "no").

**Documento 1:** "A pesar de que Marcos fue un poco aburrido, la cita fue maravillosa. El lugar donde comimos estaba muy bien iluminado, y se veía un ambiente divertido."
- aburrido (−1) + maravillosa (+1) + iluminado (+1) + divertido (+1) = **+2 → positivo**.

**Documento 2:** "El examen de Orga es mañana. Esto me da mucha ansiedad."
- ansiedad (−1) = **−1 → negativo**.

**Aspectos del documento 1** (de qué se opina y con qué polaridad):

| Aspecto | Palabra | Polaridad |
| --- | --- | --- |
| Marcos | aburrido | − |
| La cita | maravillosa | + |
| El lugar | iluminado | + |
| El ambiente | divertido | + |

> 💡 "**A pesar de que**" introduce lo secundario: lo que manda es la oración principal ("la cita fue maravillosa").

> ⚠️ **No uses PMI para esto.** La fórmula de Turney (PMI con "excelente" y "pobre") sirve para **calcular la polaridad de frases que no están** en el lexicón. Si el lexicón ya te dan, **alcanza con buscar y sumar**. La resolución que circula en un Notion lo resuelve con PMI.

### Aspectos 🔴

- **Qué son:** las **partes o características** del objeto sobre las que se opina, cada una con **su propia polaridad**.
- **Ejemplos:** en un restaurante, **comida, servicio, precio, decoración** ("la comida excelente **pero** el servicio pésimo"). En una impresora, **velocidad, precio, soporte**.
- **Cómo se detectan (Hu y Liu):**
  - **frecuencia:** las frases que más se repiten en las críticas ("tacos de pescado");
  - **reglas:** quedarse con las que aparecen después de una palabra de sentimiento ("¡geniales tacos de pescado!").
- **Con pocos datos:** etiquetar a mano los aspectos conocidos y entrenar un clasificador.

### Ampliar un lexicón

- **Hatzivassiloglou y McKeown:** dos adjetivos unidos por "**y**" tienen la **misma** polaridad ("justo y legítimo"); por "**pero**", **opuesta** ("justo pero brutal"). Mete errores: hay que revisar a mano.
- **Turney:** la polaridad de una frase es cuánto más aparece **cerca de "excelente"** que **cerca de "pobre"**:
  - **PMI(x, y) = log₂ [ P(x, y) / (P(x) · P(y)) ]**;
  - **Polaridad(frase) = PMI(frase, "excelente") − PMI(frase, "pobre")**.

### Clases desbalanceadas 🟠

- **No uses accuracy:** usá **F1** (o F1 *macro* si hay varias clases).
- **Soluciones:** **muestrear parejo** (*oversampling* o *undersampling*) o **penalizar más** los errores de la clase rara (pesos por clase).

---

## 4. Extracción de información

**El objetivo:** sacar de un texto **datos estructurados**, como filas de una base de datos. "La empresa abrió su filial en **2008** en **Puerto Madero**" → `SEDE(empresa, Puerto Madero)`, `APERTURA(empresa, 2008)`.

### NER (reconocimiento de entidades) 🟠

- **Qué hace:** encuentra y clasifica **personas, lugares, organizaciones, fechas**.
- **Para qué:** índices, el **destinatario** de una opinión, *question answering*.
- **Cómo se entrena:** se etiqueta **cada token** y se entrena un **clasificador secuencial** (inferencia con Viterbi o **CRF**).
- **IO vs. IOB:** con **IO**, "Sue Mengqiu Huang" son tres PER seguidos y no se sabe dónde empieza cada nombre. **IOB** marca el **comienzo** (B-PER) y la **continuación** (I-PER).
- **Error doble:** si de "First Bank of Chicago" se reconoce solo "Bank of Chicago", **falta** una entidad **y sobra** otra.

### Extracción de relaciones

| Método | Cómo | Ventaja / desventaja |
| --- | --- | --- |
| **Reglas a mano** (patrones de Hearst) | "Y como X", "X y otros Y" | **Precisión alta**, **recall bajo** |
| **Supervisado** | Etiquetar relaciones y entrenar un clasificador | Preciso, **caro de etiquetar** |
| **Bootstrap** | Pares **semilla** → buscar oraciones → armar patrones → nuevos pares (DIPRE) | Escala |
| **Distant supervision** | Una **base de datos grande** de pares conocidos + un clasificador | Muchos datos sin etiquetar |
| **Open IE** | Sin relaciones definidas de antemano (TextRunner) | Independiente del dominio |

---

## 5. Embeddings 🔴

### Por qué el one-hot no sirve

1. **Ineficiente:** un vector del tamaño del vocabulario (decenas o cientos de miles), casi todo ceros.
2. **Ortogonal:** **todas las palabras están a la misma distancia**. "Rey" está tan lejos de "reina" como de "burlete".

### Qué es un embedding

- **Un vector corto y denso** (por ejemplo, de **300** números) que representa una palabra.
- **Palabras que se usan parecido quedan cerca** (se mide con el **coseno**).
- **Captura relaciones:** **rey − hombre + mujer ≈ reina** · Madrid − España + Francia ≈ París.
- **Nadie sabe qué significa cada dimensión:** la red elige la codificación.
- Es una **reducción de dimensionalidad con significado** (de 10.000 a 300).

### De dónde sale el significado

- **Hipótesis distribucional:** palabras que aparecen en **contextos parecidos** tienen **significados parecidos** ("dime con quién andas…").
- Por eso se entrena con **texto corriente, sin etiquetas**: la etiqueta es la propia palabra vecina (**auto-supervisado**).

### Word2Vec 🟠

| | **Skip-gram** | **CBOW** |
| --- | --- | --- |
| Qué predice | El **contexto** a partir de la palabra **central** | La palabra **central** a partir del **contexto** |
| Anda mejor con | Palabras **raras**, relaciones **semánticas** | Palabras **frecuentes**, relaciones **sintácticas** |
| Velocidad | Más lento | **Más rápido** |

- **Muestreo negativo:** en vez de un softmax sobre todo el vocabulario (carísimo), se pregunta "**¿estas dos palabras son vecinas, sí o no?**" (regresión **logística**). Se agregan **K = 5 negativas** por par, porque si todos los ejemplos fueran vecinos el modelo diría siempre "sí".
- **Subsampling:** descartar al azar las palabras **hiperfrecuentes** ("que", "de").
- **El embedding son los pesos:** al final se usa la **matriz de embedding** y se descarta la de contexto.

### El límite de Word2Vec

Cada palabra tiene **un solo vector**, sin importar la oración: "banco" de plaza y de plata es el mismo. Los **Transformers** lo resuelven: el vector **se actualiza con el contexto**.

---

## 6. Redes profundas: RBM, DBN, autoencoders y CNN 🔴

### Por qué tardaron casi 50 años

| Problema | Qué pasa | Solución |
| --- | --- | --- |
| **Tiempo de entrenamiento** | Meses | **GPU** |
| **Desvanecimiento del gradiente** | Con backpropagation, el gradiente se **achica capa a capa** hacia atrás y las **primeras capas no aprenden** | 2006–2007 (Hinton, LeCun, Bengio): preentrenar **capa por capa** (DBN), ReLU, mejores optimizadores (Adam, RMSProp) |

**La idea de lo profundo:** cada capa ataca una parte del problema, **de lo simple a lo complejo**: bordes → ojos y narices → caras.

### RBM y Deep Belief Network 🔴

- **RBM** (*Restricted Boltzmann Machine*): **dos capas** (visible y oculta). Pasa la entrada **hacia adelante**, la **reconstruye hacia atrás** y ajusta pesos y bias para que la reconstrucción se parezca a la entrada. Se entrena con **Contrastive Divergence**. **No usa etiquetas.**
- **DBN** (*Deep Belief Network*): **una pila de RBM**. Su estructura es la de un MLP; lo que cambia es **cómo se entrena**.

**¿Cómo se entrena una DBN?** (pregunta del 22/12/2022)
1. **Preentrenamiento no supervisado, capa por capa:** cada par de capas es una RBM que aprende a **reconstruir la entrada entera**. Cuando termina, su capa oculta es la entrada de la siguiente RBM.
2. **Ajuste fino supervisado** con **pocos datos etiquetados**: la red ya aprendió a detectar patrones; ahora se le enseña qué significan.

> 🔑 **Por qué fue clave:** como cada capa se entrena por separado, **esquiva el desvanecimiento del gradiente**. Y alcanza con **pocos datos etiquetados**.

**V/F para practicar** (los del examen no quedaron registrados; estos tienen el mismo estilo):

| Afirmación | V/F |
| --- | --- |
| Una DBN es una pila de RBM | **V** |
| Una DBN se entrena desde el principio con backpropagation, como un MLP | **F**: primero capa por capa, sin etiquetas |
| Una DBN necesita muchos datos etiquetados | **F**: pocos, solo para el ajuste final |
| En una DBN, cada capa aprende la entrada entera | **V** (en una CNN, cada filtro mira un pedacito) |
| Las RBM se entrenan de forma supervisada | **F**: no usan etiquetas |
| La DBN es una alternativa al backpropagation llamada "desvanecimiento del gradiente" | **F**: el desvanecimiento es el **problema**, no un algoritmo |

### Autoencoder 🔴

- **Qué es:** una red que aprende a **reproducir a la salida lo mismo que recibe**, pasando por una **capa angosta en el medio** (el código).
- **Estructura:** **codificador → código → decodificador**. Igual cantidad de neuronas de entrada y de salida.
- **Ejemplo:** una imagen de 28 × 28 = **784** píxeles comprimida a **30** números.
- **Para qué:** **comprimir**, **reducir dimensionalidad**, **sacar ruido** y los **deep fakes**.
- **No necesita etiquetas:** la "etiqueta" es la misma entrada.

### CNN: el esquema 🔴

```mermaid
flowchart LR
    I["Imagen"] --> C1["Convolución<br/>(filtros)"]
    C1 --> R1["ReLU"]
    R1 --> P1["Pooling"]
    P1 --> C2["Convolución"]
    C2 --> R2["ReLU"]
    R2 --> P2["Pooling"]
    P2 --> F["Aplanar"]
    F --> FC["Fully connected<br/>(ReLU)"]
    FC --> S["Salida<br/>softmax"]
```

| Capa | Qué hace | ¿Tiene pesos? |
| --- | --- | --- |
| **Convolucional** | Pasa **filtros** (kernels) que detectan patrones locales (bordes, texturas) y arma **mapas de características** | **Sí**: los filtros se aprenden con backpropagation |
| **ReLU** | **max(0, x)**: deja los positivos y pone en 0 los negativos. Evita el desvanecimiento y es rápida | **No**: es una función fija |
| **Pooling** | **Reduce el tamaño** del mapa: *max pooling* se queda con el máximo de cada ventana | **No** |
| **Fully connected** | Capa densa que **clasifica** con lo que extrajeron las anteriores | **Sí** |
| **Softmax** (salida) | Una **probabilidad por clase**, que **suman 1** | — |

> 🔑 **Para dibujar en el examen:** varias rondas de **convolución → ReLU → pooling**, y al final **fully connected → softmax**. **Activaciones:** ReLU en las capas ocultas, softmax en la salida (sigmoide si la clase es binaria).

### Qué red para qué

| Tarea | Red |
| --- | --- |
| Imágenes, objetos | **CNN** (y DBN) |
| Voz, series de tiempo, texto secuencial | **Recurrentes** (hoy, Transformers) |
| Extraer patrones sin etiquetas | **RBM, autoencoders** |
| Análisis de sentimiento con estructura sintáctica | **RNTN** (árbol) o CNN |
| Generar imágenes | **GAN** |

---

## 7. Redes recurrentes 🔴

### Qué define a una red recurrente 🔴

**Un bucle de retroalimentación:** la **salida vuelve a entrar** en el paso siguiente.
- En cada paso recibe **dos entradas**: el dato nuevo **x(t)** y **su propia salida anterior y(t−1)**.
- **y(t) = φ(Wₓ · x(t) + W<sub>y</sub> · y(t−1) + b)**.
- Se **despliega en el tiempo**: es la **misma neurona** (los mismos pesos) dibujada una vez por paso.
- Se la llama **celda de memoria**, aunque no guarda nada como una RAM: solo recibe la salida anterior.
- Se entrena con **BPTT** (*backpropagation through time*): backpropagation sobre la red desplegada.

### Las tres estructuras 🔴

| Estructura | Ejemplo |
| --- | --- |
| **Secuencia → secuencia** | Predecir el precio de una acción en los próximos días · clasificar un video **cuadro a cuadro** · traducir |
| **Secuencia → un valor** | **Análisis de sentimiento**: entra la crítica palabra por palabra y sale un único puntaje |
| **Un valor → secuencia** | **Describir una imagen**: entra la imagen (pasada antes por una CNN) y sale la frase |

### Sus problemas 🔴

1. **Desvanecimiento del gradiente**, **peor** que en otras redes: una capa con 100 pasos es como una red de **100 capas**.
2. **Gradientes inestables:** le cuesta converger.
3. **Memoria a corto plazo** (es **propio** de las RNN): no recuerdan secuencias largas. En una reseña larga pesa más lo último.
4. **Lentitud:** no se puede paralelizar (ver abajo).

**Soluciones:** **LSTM**, **GRU**, *gradient clipping* y mejores optimizadores.

### LSTM y GRU 🔴

**LSTM** (*Long Short-Term Memory*): una celda con **dos estados** y **tres puertas**.
- **h(t):** estado de **corto** plazo (la salida).
- **c(t):** estado de **largo** plazo (la memoria).

| Puerta | Qué decide |
| --- | --- |
| **Olvido (f)** | Qué parte de la memoria **se borra** |
| **Entrada (i)** | Qué parte de lo nuevo **se escribe** |
| **Salida (o)** | Qué parte de la memoria **se muestra** como salida |

> 🔑 **Por qué recuerda más:** la memoria avanza por **sumas** (C<sub>t</sub> = F ⊙ C<sub>t−1</sub> + I ⊙ C̃<sub>t</sub>), no por multiplicaciones encadenadas. El gradiente tiene una **autopista** hacia el pasado.

**GRU** (*Gated Recurrent Unit*): una **LSTM simplificada**. **Un solo estado** y **dos puertas** (actualización y reinicio). Menos parámetros, entrena más rápido y rinde parecido.

### Por qué perdió la recurrencia (práctica 19/11)

| Limitación | ¿La arreglan LSTM y GRU? |
| --- | --- |
| **Gradiente que se desvanece** | **Sí**, en buena parte |
| **Serialidad:** el paso *t* tiene que esperar al *t*−1, **no se paraleliza** | **No** |
| **Cuello de botella:** todo el pasado se comprime en **un vector de tamaño fijo** (en seq2seq, el vector de contexto) | **No** |

→ La **atención** (2014) y después el **Transformer** (2017) resolvieron las dos últimas. En la práctica, un mini-GPT ya les gana a la RNN, la LSTM y la GRU (**perplejidad 5,1** contra ~7,2).

---

## 8. GAN y deep fakes 🔴

### GAN (*Generative Adversarial Network*)

**Qué son:** redes **no supervisadas** que **generan datos nuevos** parecidos a los reales. No clasifican, no arman clusters, no hacen regresión.

```mermaid
flowchart LR
    Z["Ruido aleatorio z<br/>(código latente)"] --> G["Generador"]
    G --> FK["Imagen falsa"]
    RE["Imagen real"] --> D["Discriminador<br/>(CNN)"]
    FK --> D
    D --> O["¿Real o falsa?"]
    O -. "pérdida" .-> G
    O -. "pérdida" .-> D
```

| Componente | Qué hace |
| --- | --- |
| **Generador** | Recibe **ruido aleatorio** y lo transforma en una imagen, con capas **convolucionales transpuestas** (agrandan en vez de achicar) |
| **Discriminador** | Una **CNN** que recibe imágenes **reales y falsas** y dice cuál es cuál |
| **Entrenamiento** | **Juego adversario:** el discriminador aprende a **no dejarse engañar** y el generador, a **engañarlo**. Se alternan |

- **Analogía:** un **falsificador** de billetes contra un **perito**.
- **Usos:** caras que no existen, imágenes a partir de bocetos, **mejorar la resolución**, cambiar el estilo de una foto.
- **ProGAN:** **crece progresivamente** de 4×4 a 1024×1024. Límite: las características están **enredadas** (tocar la entrada cambia varias cosas a la vez). **StyleGAN** lo mejora.

### Deep fakes con autoencoders

1. Una **CNN detecta la cara** en cada cuadro.
2. Se entrena un autoencoder con la **cara A** y otro con la **cara B**, que **comparten el codificador**.
3. **El truco:** la cara de A pasa por el **codificador** (que guarda **pose y gesto**) y se reconstruye con el **decodificador de B** → sale la cara de B con el gesto de A.

| Modelo **discriminativo** | Modelo **generativo** |
| --- | --- |
| **Clasifica o predice** | **Genera** datos nuevos |
| Aprende la frontera entre clases | Aprende **la distribución** de los datos |
| Ej.: CNN que clasifica, Naive Bayes, árboles | Ej.: **GAN**, autoencoders, **GPT** |

---

## 9. Transformers 🔴

### La idea básica

- **GPT = *Generative Pre-trained Transformer*.** El Transformer es de **2017** (*Attention Is All You Need*, Google), creado para **traducir**.
- **Lo que hace un LLM:** dado un texto, devuelve una **distribución de probabilidad del próximo token**. Elige uno, lo agrega y repite.
- **Un chatbot** es eso mismo con un **texto inicial del sistema** que el usuario no ve, más el *prompt*.

### Los pasos

```mermaid
flowchart LR
    A["Texto"] --> B["Tokens"]
    B --> C["Embeddings"]
    C --> D["+ positional<br/>encoding"]
    D --> E["Bloques de<br/>atención + MLP<br/>(N veces)"]
    E --> F["Último vector →<br/>softmax"]
    F --> G["Próximo token"]
```

1. **Tokens:** pedazos de palabras (subpalabras). Una imagen se parte en parches; un audio, en fragmentos.
2. **Embeddings:** cada token es un vector. **Solos no alcanzan:** no saben el **orden** ni el **contexto**.
3. **Positional encoding:** se **suma** a cada embedding un vector con **senos y cosenos de distintas frecuencias**. No se usa 1, 2, 3… porque números grandes y discretos arruinan el entrenamiento; con el seno solo, posiciones lejanas se repetirían.
4. **Atención:** cada token **actualiza su vector mirando a los demás** ("criatura" se convierte en "criatura-peluda-azul").
5. **Predicción:** el **último vector**, que ya tiene todo el contexto, pasa a **logits** y **softmax**.

### Q, K y V 🔴

| Vector | Qué representa | Analogía del diccionario |
| --- | --- | --- |
| **Query (Q)** | Lo que **busca** cada token ("¿hay un adjetivo que me modifique?") | Lo que busco |
| **Key (K)** | Lo que cada token **ofrece** para ser encontrado | La etiqueta del registro |
| **Value (V)** | Lo que cada token **entrega** si lo eligen | El contenido |

> **Atención(Q, K, V) = softmax( Q·Kᵀ / √d<sub>k</sub> ) · V**

- **Q·Kᵀ:** el **parecido** de cada consulta con cada clave (producto punto).
- **¿Por qué dividir por √d<sub>k</sub>?** Sin dividir, los productos punto crecen con la dimensión (varianza d<sub>k</sub>), el softmax **se satura** (uno solo se lleva todo el peso) y **no hay gradiente**. Dividiendo, la varianza vuelve a ~1.
- **Softmax:** convierte los parecidos en **pesos que suman 1**.
- **· V:** cada token recibe una **mezcla ponderada** de los values de los demás. A diferencia de un diccionario, **no hace falta coincidencia exacta**.
- **W<sub>Q</sub>, W<sub>K</sub> y W<sub>V</sub> se aprenden** en el entrenamiento.

### Máscara, multi-head y temperatura

- **Máscara causal:** al entrenar, cada token solo puede mirar **los anteriores**. Las posiciones futuras se ponen en **−∞** antes del softmax para que queden en **0** (con 0 el softmax les daría peso).
- **Multi-head:** varias atenciones en paralelo, cada una con sus W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub>, para captar **distintos tipos de relación** (GPT-3 tiene 96 cabezas).
- **Self-attention vs. cross-attention:** en la self, Q, K y V salen del **mismo** texto. En la cross, Q sale del texto que se genera y K y V del **otro** (traducción).
- **Ventana de contexto:** cuántos tokens puede mirar. Lo que queda afuera **se olvida**, y las charlas largas **cuestan más**.
- **Temperatura:** **alta** → más variado y menos coherente; **baja** → elige casi siempre el más probable.

### Los tres sabores 🔴

| Sabor | Máscara | Se preentrena | Ejemplos | Sirve para |
| --- | --- | --- | --- | --- |
| **Encoder-only** | Solo padding (**bidireccional**) | **MLM:** tapar palabras y adivinarlas | **BERT** | **Entender:** clasificar, sentimiento, NER |
| **Decoder-only** | **Causal** | **CLM:** predecir la próxima palabra | **GPT**, Llama | **Generar:** texto, chat, código |
| **Encoder-decoder** | Padding + **cross-attention** | Variado | **T5**, BART | **Transformar:** traducir, resumir |

### Por qué le ganó a la RNN

| | **RNN / LSTM** | **Transformer** |
| --- | --- | --- |
| Cómo procesa | **Un paso por vez** (serial) | **Todos los tokens a la vez** (paralelo) |
| Memoria | Todo comprimido en **un vector** | Cada token **mira directamente** a todos |
| Dependencias largas | Se pierden | Las ve si entran en la ventana |
| Entrenamiento | Lento, no aprovecha GPUs | **Rápido** en GPU |

---

## 10. LLMs y RAG 🟠

> ⚠️ **Las slides del 24/11 (*ML + LLMs*) y del 01/12 (*LLMs + RAG*) no están en el Drive.** Esta sección tiene **solo lo básico y general** del tema, para no llegar en blanco. Cuando tengas las slides o la grabación, contrastá.

### Cómo se arma un LLM

1. **Preentrenamiento auto-supervisado:** un Transformer **decoder-only** aprende a **predecir el próximo token** con muchísimo texto. **No hace falta etiquetar.**
2. **Ajuste con instrucciones** (*instruction tuning*): se entrena con ejemplos de pedido → respuesta para que **siga instrucciones**.
3. **Ajuste con preferencias humanas** (RLHF): personas comparan respuestas y el modelo aprende a dar las preferidas.

### Sus límites

- **Alucina:** genera texto **plausible pero falso**, porque predice lo probable, no lo verdadero.
- **Fecha de corte:** no sabe lo que pasó después del entrenamiento.
- **No conoce datos privados** (los documentos de una empresa).
- **Ventana de contexto** limitada y **costo por token**.

### ML + LLMs: cómo se combinan

| Uso | Cómo |
| --- | --- |
| **Clasificar sin entrenar** (*zero-shot*) | Pedirle al LLM la clase directamente |
| **Con pocos ejemplos** (*few-shot*) | Poner algunos ejemplos resueltos en el *prompt* |
| **Embeddings como features** | Pasar cada texto por un modelo de embeddings y usar el vector en un modelo clásico (regresión logística, Random Forest) |
| ***Fine-tuning*** | Reentrenar un modelo preentrenado chico (BERT) con los datos propios |
| **Antes de usarlo** | **Estimar el costo por tokens** (lo dijo el profe el 22/10) |

### RAG (*Retrieval-Augmented Generation*)

**La idea:** en vez de reentrenar el modelo, **buscarle la información** y pasársela en el *prompt*.

```mermaid
flowchart LR
    subgraph IDX["1 · Indexar (una vez)"]
        DOC["Documentos"] --> CH["Partir en<br/>fragmentos"]
        CH --> EM["Embedding<br/>de cada uno"]
        EM --> VDB["Base<br/>vectorial"]
    end
    subgraph Q["2 · Responder"]
        P["Pregunta"] --> EP["Embedding<br/>de la pregunta"]
        EP --> K["Buscar los k más<br/>parecidos (coseno)"]
        VDB --> K
        K --> PR["Prompt =<br/>pregunta + fragmentos"]
        PR --> LLM["LLM"]
        LLM --> R["Respuesta<br/>con fuentes"]
    end
```

- **Usa todo lo de la materia:** **embeddings**, **similitud coseno** y **K-NN**.
- **Ventajas:** información **actualizada o privada** sin reentrenar, **menos alucinaciones**, se pueden **citar las fuentes**.
- **Límite:** si la búsqueda trae fragmentos malos, la respuesta es mala. Importa cómo se parten los documentos.

| | **RAG** | ***Fine-tuning*** |
| --- | --- | --- |
| Qué cambia | El **prompt** (se le agrega información) | Los **pesos** del modelo |
| Para qué | **Conocimiento** nuevo o que cambia seguido | **Estilo**, formato o una tarea específica |
| Actualizar | Agregar documentos a la base | Reentrenar |

---

## 11. Preguntas sobre el TP2 🔴

En **todos** los exámenes de la cátedra hubo preguntas sobre los TPs:
- "¿Qué técnica usaste para…? Comentá los features nuevos y qué impacto tuvieron en la performance" (13/12/2022, sobre el TP2 de PLN);
- "¿Por qué partir en train y test? ¿Qué cuidados hay en el preprocesamiento? Dá un ejemplo de los TPs" (13/12/2022 y banco 1C 2026).

El TP2 de esta cursada fue **clasificar reseñas de Amazon en español** en **negativa, neutra o positiva**, en una competencia de Kaggle con **F1 macro**. La consigna pedía:
- **al menos dos representaciones**: Bag of Words y una alternativa (TF-IDF, Word2Vec, FastText…), **comparando** su impacto;
- **cinco modelos**, cada uno con **búsqueda de hiperparámetros** en una porción de train: **Naive Bayes**, **Random Forest**, **XGBoost**, una **red neuronal** (se recomendaba un Transformer en español, **BETO**) y un **ensamble de al menos 3 modelos**;
- en el reporte, los hiperparámetros elegidos y, para la red, **la arquitectura y por qué**.

Tené escrito, en 5 líneas cada uno:

| Tema | Qué preparar |
| --- | --- |
| **Preprocesamiento** | Qué limpiaron (minúsculas, URLs, signos, stop words sí o no) y **por qué** |
| **Representación** | BoW, TF-IDF (¿con bigramas?) o embeddings, y **cuál rindió mejor** |
| **Modelos** | Cuáles probaron (Naive Bayes, regresión logística, Random Forest, XGBoost, una red o un Transformer) y el **baseline** |
| **Métrica** | Cuál y **por qué** (F1 *macro* si las clases están desbalanceadas) |
| **Desbalance** | Si lo hubo, qué hicieron (pesos por clase, muestreo) |
| **Fuga de datos** | Que el vectorizador se ajustó **solo con train** |
| **Hiperparámetros** | Qué buscaron y con qué (GridSearch o RandomizedSearch con validación cruzada) |
| **Resultado** | El número final y **qué cambio aportó más** |

**Lecciones de un TP2 de la misma cátedra (1C 2026, clasificación de reseñas en 3 clases)**, por si sirven para comparar:
- **Naive Bayes multinomial rindió mejor con BoW que con TF-IDF**, porque el modelo supone **conteos**.
- En cambio, a los modelos lineales les sirvió **TF-IDF con bigramas**.
- **Embeddings y TF-IDF rindieron parecido solos, pero se equivocaban en cosas distintas**, así que combinarlos en un **stacking** mejoró el resultado. El mejor modelo individual fue un **Transformer en español ajustado** (*fine-tuning*).
- Cortar el texto después del "pero" **no funcionó**: a veces lo importante está antes.

**Lo que deja un TP así, en general** (sirve para cualquier pregunta del tipo "¿qué impacto tuvo…?"):
- **Las stop words estándar borran "no", "pero", "sin"**, y "no funciona" pasa a "funciona": en sentimientos conviene una **lista propia**.
- **Con F1 macro, la clase chica pesa lo mismo que las grandes.** Por eso se usan **pesos balanceados** (o priors uniformes en Naive Bayes): suben el **recall** de esa clase a costa de su **precisión**.
- **La clase "del medio" (neutra) es la difícil:** son reseñas mixtas ("bien, pero…"). Ahí la Bag of Words y los embeddings **promediados** se quedan cortos (pierden el **orden** y las **negaciones**); un **Transformer** las interpreta en **contexto**.
- **Naive Bayes es el baseline:** segundos en CPU y unos puntos debajo del Transformer. Su techo es el **supuesto de independencia**.
- **Un ensamble suma si los modelos se equivocan en cosas distintas** (familias y representaciones distintas). Si todos ven la misma Bag of Words, votan igual.
- **Elegir por el test local, no por el tablero público:** el público usa la mitad del test y se mira toda la competencia; se puede sobreajustar a él.

---

## 12. Lo de la primera parte que puede volver

El banco de preguntas de 1C 2026 mezcla las dos partes. De la primera, lo que más aparece (todo resuelto en los materiales del primer parcial):

| Tema | Dónde |
| --- | --- |
| Overfitting, underfitting, sesgo y varianza (con un V/F de F1 en train y test) | [Resumen para el parcial §3](Resumen%20para%20el%20parcial.md#3-cómo-se-evalúa-un-modelo) |
| Precision, recall, F1 y accuracy con una matriz de confusión | [Parciales anteriores §3](Parciales%20anteriores%20resueltos.md#3-ejercicios-con-cuentas) |
| Por qué partir en train y test, y la fuga de datos | [Resumen para el parcial](Resumen%20para%20el%20parcial.md#fuga-de-datos-data-leakage-) |
| K-fold con 300 filas y k = 5 (V/F) | [Parciales anteriores](Parciales%20anteriores%20resueltos.md#k-fold-cross-validation-27102022) |
| Bagging vs. boosting, stacking vs. voting, XGBoost contra el sobreajuste | [Resumen para el parcial §8](Resumen%20para%20el%20parcial.md#8-ensambles) |
| Árboles (V/F de ID3, C4.5, Gini y poda) | [Resumen para el parcial §7](Resumen%20para%20el%20parcial.md#7-árboles-de-decisión) |
| Reducción de dimensionalidad: qué técnica para qué | [Resumen para el parcial §11](Resumen%20para%20el%20parcial.md#11-reducción-de-la-dimensionalidad) |
| Backpropagation (qué herramienta matemática usa) y perceptrón (XOR) | [Resumen para el parcial §10](Resumen%20para%20el%20parcial.md#10-redes-neuronales) |
| K-Means: codo, Silhouette y Hopkins | [Resumen para el parcial §6](Resumen%20para%20el%20parcial.md#6-clustering-k-means) |

> 💡 **V/F de F1 en train 0,25 y en test 0,40:** a) "generaliza muy bien" **F** (0,40 es bajo) · b) "overfitting" **F** (sería train alto y test bajo) · c) "hay un problema con el test" **V** (es sospechoso que test supere a train: puede ser chico o poco representativo) · d) "underfitting" **V** (rinde mal incluso en train).

---

## 13. No confundir

| Esto | No es esto |
| --- | --- |
| **Bag of Words**: conteos por palabra | **TF-IDF**: conteos **pesados por rareza** |
| **Stemming**: corta (corr-) | **Lematización**: forma de diccionario (correr) |
| **Laplace**: suma 1 para no multiplicar por 0 | La **variante binarizada**: contar presencia, no repeticiones |
| **Lexicón**: lista de palabras con polaridad, **sin entrenar** | **Clasificador**: aprende de **datos etiquetados** |
| **Aspecto**: de **qué** se opina (comida, servicio) | **Polaridad**: **cómo** se opina (+/−) |
| **Skip-gram**: central → contexto | **CBOW**: contexto → central |
| **One-hot**: largo, disperso, todo a la misma distancia | **Embedding**: corto, denso, con significado |
| **RBM**: 2 capas, reconstruye la entrada | **DBN**: **pila** de RBM entrenadas de a una |
| **Autoencoder**: reproduce la entrada (comprime) | **GAN**: genera datos nuevos desde **ruido** |
| **Convolución**: tiene pesos (filtros) | **ReLU y pooling**: **no** tienen pesos |
| **LSTM**: 2 estados, 3 puertas | **GRU**: 1 estado, 2 puertas |
| **Recurrencia**: la salida vuelve a entrar | **Atención**: cada token mira a **todos** a la vez |
| **Encoder-only (BERT)**: entender | **Decoder-only (GPT)**: generar |
| **RAG**: le **agrega información** al prompt | ***Fine-tuning***: **cambia los pesos** |

---

## 14. Ojo con esto (errores típicos)

| Error común | Lo correcto |
| --- | --- |
| P(palabra nueva \| clase) = 0 | Con Laplace **nunca es 0**: (0 + 1) / (palabras de la clase + \|V\|) |
| P(clase) = palabras de la clase / palabras totales | P(clase) = **documentos** de la clase / documentos totales |
| Contar el documento de prueba en P(clase) | Solo los de **entrenamiento** |
| Naive Bayes tiene en cuenta el orden | **No**: es una bolsa. "Terriblemente divertida" le da negativa |
| Las stop words siempre se sacan | En sentimientos, "**no**" cambia el significado |
| El lexicón se entrena | El lexicón **ya viene armado**: se usa sin etiquetas |
| La ReLU o el pooling se entrenan | **No tienen pesos**. Se entrenan los **filtros** y las capas densas |
| El desvanecimiento del gradiente es un método de entrenamiento | Es un **problema**: el gradiente se achica hacia las primeras capas |
| La DBN necesita muchos datos etiquetados | **Pocos**: lo pesado se hace sin etiquetas |
| Una RNN guarda todo el texto en memoria | Solo recibe **su salida anterior**: memoria **corta** |
| LSTM y GRU resolvieron todos los problemas de las RNN | Solo el **gradiente**. Siguen siendo **seriales** y comprimen en un vector |
| El positional encoding se **concatena** al embedding | **Se suma** (misma dimensión) |
| La máscara pone **0** en el futuro | Pone **−∞** antes del softmax, que queda en 0 **después** |
| GPT es encoder-only | GPT es **decoder-only**; BERT es **encoder-only** |
| Un LLM "sabe" lo que dice | Predice el **token más probable**: puede **alucinar** |

**Errores en el material que circula:**

| Dónde | Qué dice | Lo correcto |
| --- | --- | --- |
| Notion (2C 2025), examen 13/12/2022 resuelto | En el ejemplo de Chile cuenta el documento de prueba como si fuera de C: P(C) = **4/5** y P(Chileno \| C) = (8 + 1) / (13 + 6) | El documento 5 es de **prueba** y no cuenta: P(C) = **3/4**, P(U) = **1/4** y P(Chileno \| C) = (5 + 1) / (8 + 6) = **3/7** |
| Notion, examen 22/12/2022 | La DBN es "una alternativa al backpropagation (también conocida como desvanecimiento del gradiente)" | El desvanecimiento es el **problema** que la DBN esquiva. Y la DBN **sí** usa backpropagation en el ajuste final |
| Notion, esquema de CNN | Capas: input → **pooling** → fully connected → output; "el pooling hace uso de la función de activación" | **Falta la capa convolucional**, que es la principal. La activación (ReLU) va **después de la convolución**; el pooling solo reduce el tamaño |
| Notion, lexicón del 22/12/2022 | Puntúa los documentos con **PMI** | Con el lexicón dado alcanza con **buscar y sumar**. PMI (Turney) es para frases que **no están** en el lexicón |
| Teórica del 03/11 (grabación) | La RBM se entrena "con un **algoritmo** que se llama KL Divergence" | El algoritmo es **Contrastive Divergence** (Hinton). La divergencia KL es la **medida** con la que se compara la reconstrucción con la entrada, que es lo que dice la slide |

---

## 15. Preguntas para practicar (sin mirar)

**Lenguaje natural**
1. ✍️ Resolvé los cuatro ejercicios de Naive Bayes de la [sección 2](#2-naive-bayes-con-laplace-) sin mirar.
2. ¿Qué es un **lexicón** y cómo lo usarías? Ventajas y desventajas frente a entrenar un clasificador.
3. Con el lexicón de la sección 3, puntuá: "La película fue aburrida, pero el final fue maravilloso".
4. ¿Qué son los **aspectos**? Dá dos ejemplos.
5. ¿Se pueden detectar otras emociones además de positivo y negativo?
6. ¿Qué es **Bag of Words**? ¿Por qué "bolsa"?
7. ¿Qué son las **stop words**? Dá ejemplos. ¿Cuándo no conviene sacarlas?
8. ¿Qué es **TF-IDF** y para qué sirve?
9. ¿Qué es **NER**? ¿Para qué sirve la codificación **IOB**?

**Redes profundas**
10. ¿Por qué las redes profundas tardaron tanto? Explicá el **desvanecimiento del gradiente**.
11. ¿Cómo se entrena una **Deep Belief Network**?
12. Dibujá el esquema de una **CNN** con capas, orden y activaciones. Explicá cada capa.
13. ¿Qué es un **autoencoder**? Dá tres usos.
14. ¿Qué son los **embeddings**? ¿Qué ventaja tienen sobre el one-hot?
15. Diferenciá **skip-gram** y **CBOW**.

**Recurrentes, generativas y Transformers**
16. ¿Qué define a una **red recurrente**?
17. Explicá las **3 estructuras** de una RNN con un ejemplo cada una. ¿Cuál es su principal problema?
18. ¿Qué son las celdas **LSTM** y **GRU**? ¿En qué se diferencian?
19. Dibujá el esquema de una **GAN** con el nombre de cada componente. ¿Para qué se usan?
20. ¿Cómo se arma un **deep fake** con autoencoders?
21. ¿Cómo genera texto un **Transformer**?
22. Explicá **Q, K y V**. ¿Por qué se divide por √d<sub>k</sub>? ¿Para qué es la **máscara**?
23. Compará **encoder-only, decoder-only y encoder-decoder**.
24. ¿Por qué el Transformer reemplazó a las RNN?
25. ¿Qué es **RAG** y qué problema de los LLMs resuelve?

**TP2**
26. ¿Qué representación del texto usaron y por qué? ¿Qué impacto tuvo?
27. ¿Por qué partir en train y test? ¿Qué cuidado tuvieron con el vectorizador?

---

<sub>⚙️ Armado con las guías 11, 12, 14, 15 y 16 (slides de la cátedra Rodríguez y notebooks de las prácticas 12, 13 y 14), lo marcado en las teóricas del 13/10, 22/10, 03/11 y 12/11, los exámenes del 13/12/2022 y del 22/12/2022 (Notion público de un alumno de la cátedra, en `Material extra/`) y el banco de preguntas de examen de la cátedra Rodríguez de 1C 2026 (repo público de una alumna, también en `Material extra/`). Las cuentas de los ejercicios están verificadas. La sección de LLMs y RAG es conocimiento general, a contrastar con las slides del 24/11 y el 01/12.</sub>
