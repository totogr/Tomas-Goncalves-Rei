# 🟢 Resumen simple para el segundo parcial — Ciencia de Datos

> **Para qué es este archivo:** si leíste el [Resumen para el segundo parcial](Resumen%20para%20el%20segundo%20parcial.md) y te perdiste entre tantos nombres, **empezá por acá**. Leelo de corrido, como un cuento: cada tema arranca con **el problema que resuelve**, sigue con **la idea en criollo** y una **analogía**, y termina con un recuadro **"Si te lo preguntan"** con lo mínimo que tenés que poder decir en el examen.
>
> Casi no hay fórmulas. La única cuenta que vale la pena entender acá es la de **Naive Bayes**, porque es la pregunta que más se toma.
>
> Cuando las ideas te cierren, volvé al resumen completo: cada sección de acá tiene el link a la suya. 📅 **Parcial: jueves 10/12.**

---

## 🧵 La historia en un minuto

Toda la segunda parte de la materia responde **una sola pregunta**:

> **¿Cómo hacemos para que una computadora trabaje con texto (y con imágenes), lo entienda y hasta invente cosas nuevas?**

Cada tema **arregla un problema que dejó el anterior**. Si te acordás de esta cadena, ya sabés para qué está cada cosa:

```mermaid
flowchart TD
    A["1 · La compu solo entiende números<br/>→ Bolsa de palabras: contar palabras"] --> B["2 · Con esos conteos, clasificar textos<br/>→ Naive Bayes y lexicones"]
    B --> C["3 · La bolsa no sabe que 'auto' y 'coche' se parecen<br/>→ Embeddings"]
    C --> D["4 · Para imágenes y voz, una red chica no alcanza<br/>→ Redes profundas (CNN, autoencoders)"]
    D --> E["5 · En un texto el orden importa<br/>→ Redes recurrentes: leen palabra por palabra"]
    E --> F["6 · Las recurrentes se olvidan y son lentas<br/>→ Transformers: cada palabra mira a todas"]
    F --> G["7 · Un Transformer gigante entrenado con medio internet<br/>→ LLM (ChatGPT)"]
    G --> H["8 · El LLM inventa y no conoce tus documentos<br/>→ RAG: buscarle la info antes de responder"]
    D -.-> X["Rama aparte: crear imágenes nuevas<br/>→ GAN y deep fakes"]
```

---

## 🧰 Antes de arrancar: cinco ideas que aparecen en todos lados

Si alguna de estas no te cierra, **todo lo demás se vuelve confuso**. Vale la pena leerlas despacio.

**1. Un vector es una lista de números que describe algo.**
- Una persona: (edad, altura, peso) = (25, 1,75, 70).
- Una casa: (metros, ambientes, antigüedad).
- Un texto o una palabra: también se puede describir con una lista de números. **Casi toda la segunda parte es buscar buenas formas de convertir texto en vectores.**

**2. Si dos vectores se parecen, las cosas que describen se parecen.**
- Dos personas con (25, 1,75, 70) y (26, 1,74, 71) son físicamente parecidas.
- La **similitud coseno** mide si dos vectores **apuntan para el mismo lado**, sin importar si uno es más largo. Sirve para textos: un texto largo y uno corto sobre fútbol apuntan para el mismo lado.

**3. Una red neuronal es una máquina con muchas perillas (los pesos).**
- Recibe números, hace cuentas simples encadenadas y da un resultado.
- **Entrenar** es mostrarle ejemplos, ver cuánto se equivocó y **girar un poquito cada perilla** para equivocarse menos. Eso se repite miles de veces.
- El **gradiente** es lo que le dice a cada perilla **para qué lado girar y cuánto**. *Backpropagation* es el mecanismo que lleva ese aviso **desde el error, hacia atrás**, capa por capa.

**4. Supervisado, no supervisado y auto-supervisado.**
- **Supervisado:** los ejemplos vienen con la respuesta (alguien etiquetó "esta reseña es positiva").
- **No supervisado:** no hay respuesta; el modelo busca estructura solo.
- **Auto-supervisado:** la respuesta **sale del mismo texto**. Por ejemplo: tapás una palabra y le pedís que la adivine. Así se puede entrenar con todo internet **sin que nadie etiquete nada**. Es el truco detrás de los embeddings, BERT y ChatGPT.

**5. Softmax: convertir puntajes en porcentajes.**
- Muchas redes terminan con unos puntajes por clase (por ejemplo: positiva 3, neutra 1, negativa −2).
- El **softmax** los convierte en probabilidades que **suman 100 %** (≈ 88 %, 12 % y menos de 1 %). El que más tiene, gana.

---

## 1. Pasar texto a números

> 📖 Versión completa: [sección 1 del resumen](Resumen%20para%20el%20segundo%20parcial.md#1-del-texto-a-los-números).

**El problema:** los modelos solo hacen cuentas. "¡No me gustó NADA la película!" no se puede multiplicar.

**Primero se limpia el texto.** Con la reseña de arriba:

| Paso | Qué hace | Cómo queda |
| --- | --- | --- |
| **Tokenizar** | Cortar en pedacitos (**tokens**) | ¡ · No · me · gustó · NADA · la · película · ! |
| **Normalizar** | Minúsculas, sin tildes, sin signos | no · me · gusto · nada · la · pelicula |
| **Sacar stop words** | Borrar palabras que están en todos lados y no aportan | ~~la~~ … ⚠️ pero **"no" no se saca**: da vuelta el sentido |
| **Stemming o lematizar** | Juntar las variantes de una misma palabra | "gustó", "gustaba", "gustaron" → una sola |

- **Stemming** es **cortar con hacha** el final de la palabra ("corriendo" → "corr"). Rápido y bruto.
- **Lematizar** es **buscarla en el diccionario** ("corrían" → "correr"). Más fino y más lento.

**Después se cuenta: la bolsa de palabras (*Bag of Words*).**
- Imaginá que **tirás todas las palabras de la reseña en una bolsa** y después contás cuántas hay de cada una.
- Cada reseña queda como una fila de una tabla: una columna por palabra del vocabulario, con cuántas veces aparece.
- Se llama "bolsa" porque **se pierde el orden** (en una bolsa todo se mezcla) y **se cuentan las repeticiones**.

| | no | me | gusto | nada | pelicula | excelente |
| --- | --- | --- | --- | --- | --- | --- |
| "No me gustó nada la película" | 1 | 1 | 1 | 1 | 1 | 0 |
| "Excelente película, excelente" | 0 | 0 | 0 | 0 | 1 | 2 |

**TF-IDF: no todas las palabras valen lo mismo.**
- Pensá en un libro de recetas. **"Sal"** aparece en todas: no te dice qué receta es. **"Azafrán"** aparece en pocas: si la ves, seguro es una paella.
- **TF-IDF** le da **mucho peso** a las palabras **frecuentes en este texto pero raras en el resto** (el azafrán) y **peso cero** a las que están en todos los textos (la sal).

**Lo que la bolsa no puede hacer** (y por eso existen los temas que siguen):
1. **No ve el orden:** "el perro mordió al hombre" y "el hombre mordió al perro" dan la misma bolsa.
2. **No ve el contexto:** "banco" de plaza y "banco" de plata son la misma columna.
3. **No sabe que dos palabras se parecen:** "auto" y "coche" son columnas sin ninguna relación.

> 🎯 **Si te lo preguntan:** "La bolsa de palabras representa cada documento con **cuántas veces aparece cada palabra del vocabulario**, sin importar el orden. Las **stop words** son palabras muy comunes que no distinguen clases y se suelen sacar, salvo las que cambian el sentido, como 'no'. **TF-IDF** pesa más las palabras frecuentes en el documento y raras en el resto."

---

## 2. Naive Bayes: clasificar contando palabras 🔴

> 📖 Versión completa con cuatro ejercicios de examen: [sección 2 del resumen](Resumen%20para%20el%20segundo%20parcial.md#2-naive-bayes-con-laplace-).

**El problema:** ya tenemos los textos convertidos en conteos. ¿Cómo decidimos si una reseña nueva es positiva o negativa?

**La idea, como un detective:**
- **Aprender** es solo **contar**: en las reseñas positivas, ¿qué palabras aparecen mucho? ¿Y en las negativas? Si "excelente" apareció 50 veces en las positivas y 1 en las negativas, es una pista fuerte de "positiva".
- **Clasificar** una reseña nueva es juntar las pistas: para cada clase, se arranca de **qué tan común es esa clase** y se multiplica por **qué tan típica es cada palabra** de la reseña en esa clase. **La clase que da el número más alto, gana.**

**Por qué se llama "ingenuo" (*naive*):** supone dos cosas que **son falsas**, pero igual anda muy bien:
1. que **el orden no importa**;
2. que **cada palabra aparece independiente de las otras** (y en realidad, después de "Buenos" casi siempre viene "Aires").

**El problema del cero y el arreglo de Laplace:**
- Si una palabra **nunca apareció** en una clase, su probabilidad da **0**.
- Como todo se **multiplica**, ese único 0 **anula todo**, aunque el resto de la reseña grite "positiva". Es como sacarse un 0 en una materia que se promedia multiplicando.
- **Laplace** lo arregla **sumándole 1 a todos los conteos**: es como darle a cada palabra **un voto de cortesía** en cada clase. Para que las probabilidades sigan sumando 1, en el denominador se suma el tamaño del vocabulario (|V|).

**La receta para el examen** (siempre los mismos 6 pasos):
1. Armá el **vocabulario**: todas las palabras distintas (**incluí las palabras nuevas del documento de prueba**, como hace la cátedra, y aclaralo).
2. **P(clase)** = documentos de esa clase / documentos totales.
3. Contá **cuántas palabras en total** tiene cada clase (con repeticiones).
4. Para cada palabra del documento de prueba: **(veces que aparece en la clase + 1) / (palabras de la clase + |V|)**.
5. Multiplicá P(clase) por todas esas probabilidades.
6. **La clase con el número más alto, gana.**

**Ejemplo contado (Star Wars, examen 13/12/2022):**

| Doc | Palabras | Clase |
| --- | --- | --- |
| 1 | Star Wars | A |
| 2 | Star Wars Game | A |
| 3 | Star Trek | B |
| prueba | Star estrella | ? |

1. **Vocabulario:** Star, Wars, Game, Trek, estrella → **5 palabras**.
2. **P(A) = 2/3** (2 de 3 documentos) y **P(B) = 1/3**.
3. **Palabras por clase:** A tiene 5 (Star, Wars, Star, Wars, Game). B tiene 2 (Star, Trek).
4. **Probabilidades con Laplace:**
   - En A: "Star" aparece 2 veces → (2 + 1) / (5 + 5) = **3/10**. "estrella" nunca → (0 + 1) / (5 + 5) = **1/10**.
   - En B: "Star" aparece 1 vez → (1 + 1) / (2 + 5) = **2/7**. "estrella" nunca → (0 + 1) / (2 + 5) = **1/7**.
5. **Multiplicar:**
   - A: 2/3 × 3/10 × 1/10 = **0,020**.
   - B: 1/3 × 2/7 × 1/7 ≈ **0,014**.
6. **Gana A.**

> 💡 Fijate que "estrella" nunca apareció en ninguna clase. **Sin Laplace**, las dos cuentas darían 0 y no se podría decidir nada.

> 🎯 **Si te lo preguntan:** "Naive Bayes elige la clase más probable multiplicando la probabilidad de la clase por la de cada palabra dada la clase. Es 'ingenuo' porque supone que **el orden no importa** y que **las palabras son independientes**. **Laplace** suma 1 a cada conteo para que una palabra nunca vista **no anule todo el producto con un cero**."

---

## 3. Análisis de sentimientos y lexicones 🔴

> 📖 Versión completa: [sección 3 del resumen](Resumen%20para%20el%20segundo%20parcial.md#3-análisis-de-sentimientos-y-lexicones-).

**Qué es:** detectar **qué actitud tiene quien escribe** hacia algo: si le gusta o no, y a veces **cuánto** (de 1 a 5) o **qué emoción** (enojo, miedo, alegría…).

**Hay dos caminos:**

| | 📒 **Lexicón** | 🤖 **Entrenar un clasificador** (Naive Bayes, etc.) |
| --- | --- | --- |
| Qué es | Una **lista de palabras con su puntaje**: "maravilloso" +, "aburrido" − | Un modelo que **aprende** de reseñas ya etiquetadas |
| Cómo se usa | Buscás cada palabra del texto en la lista y **sumás** | Le pasás el texto y te da la clase |
| Necesita datos etiquetados | **No** | **Sí, muchos** |
| Arrancar | Inmediato | Hay que entrenar |
| Se entiende por qué decidió | **Sí**: ves qué palabra sumó o restó | Menos |
| Problema | Es **genérico**: "impredecible" es bueno en una película y malo en un auto | Necesita datos, pero **aprende el vocabulario de tu tema** |

**Ejemplo con lexicón (examen 22/12/2022):** con un lexicón donde maravilloso, iluminado y divertido valen +1 y aburrido, −1:
> "Marcos fue un poco **aburrido**, pero la cita fue **maravillosa**. El lugar estaba bien **iluminado** y el ambiente era **divertido**."
- −1 + 1 + 1 + 1 = **+2 → positivo**.
- **Antes** de buscar en el lexicón hay que **limpiar**: minúsculas y **lematizar** ("maravillosa" tiene que encontrar "maravilloso").

**Aspectos:** una misma reseña puede opinar de **varias cosas** con **distinta polaridad**.
- "La comida, excelente; **el servicio**, un desastre": comida +, servicio −.
- En el ejemplo de arriba: Marcos −, la cita +, el lugar +, el ambiente +.

**Trucos y dificultades:**
- **Negación:** "no me gustó" no puede sumar como "me gustó". El truco clásico es **marcar** lo que viene después del "no": "no NO_me NO_gustó".
- **El "pero" manda:** "tiene grandes actores, **pero** es aburridísima" es negativa. Lo que viene después del "pero" suele pesar más.
- **Ironía:** "úsela con las ventanas cerradas" (de un perfume) no tiene ninguna palabra negativa y es una crítica.

> 🎯 **Si te lo preguntan:** "Un lexicón es una lista de palabras ya clasificadas como positivas o negativas. Se preprocesa el texto, se buscan las palabras y se suman los puntajes. **Ventajas:** no necesita datos etiquetados, es rápido e interpretable. **Desventajas:** es genérico, no entiende contexto, negación ni ironía, y la mayoría está en inglés."

---

## 4. Extracción de información (tema chico)

> 📖 Versión completa: [sección 4 del resumen](Resumen%20para%20el%20segundo%20parcial.md#4-extracción-de-información).

**La idea:** leer un texto libre y **llenar una planilla** con los datos.

- **NER (reconocer entidades):** como pasar **resaltadores de colores**: amarillo para personas, verde para lugares, azul para fechas, rosa para empresas.
  - "**Borges** nació en **Buenos Aires** en **1899**" → persona, lugar, fecha.
- **Relaciones:** además de encontrar las entidades, ver **cómo se conectan**: (Borges, nació en, Buenos Aires).
  - Se buscan con **reglas** escritas a mano ("X nació en Y"), con **ejemplos etiquetados**, o arrancando de **unos pocos pares conocidos** y dejando que el sistema descubra solo más patrones.

---

## 5. Embeddings: palabras con significado 🔴

> 📖 Versión completa: [sección 5 del resumen](Resumen%20para%20el%20segundo%20parcial.md#5-embeddings-).

**El problema:** en la bolsa de palabras, "auto" y "coche" son **dos columnas sin relación**. Para el modelo, "rey" está tan lejos de "reina" como de "burlete".

**La idea:** describir cada palabra con una **lista corta de números** (por ejemplo, 300) de forma que **las palabras parecidas tengan números parecidos**.
- Es como describir personas con un **test de personalidad** (qué tan extrovertida, qué tan ordenada…): para encontrar a alguien parecido a vos, buscás a quien tenga **puntajes parecidos**.
- La diferencia es que **nadie elige qué mide cada número**: lo descubre la red sola. Por eso no se puede decir "el número 17 es *realeza*".

**¿De dónde sale el significado?** De **"decime con quién andás y te diré quién sos"**: las palabras que aparecen **rodeadas de las mismas palabras** significan cosas parecidas. "Perro" y "gato" aparecen cerca de "mascota", "comida", "veterinario"; por eso quedan cerca.

**Word2Vec: cómo se consiguen esos números.**
- Se juega millones de veces a **"adiviná la palabra que falta"** con texto común:
  - **CBOW:** te doy las vecinas y adivinás la del medio ("el ___ ladra" → perro).
  - **Skip-gram:** te doy la del medio y adivinás las vecinas.
- Para jugar bien, la red tiene que ajustar sus pesos. **Esos pesos, al final, son los embeddings.** El juego era una excusa.
- **No hace falta etiquetar nada:** la respuesta está en el mismo texto (auto-supervisado).

**Lo sorprendente:** se puede hacer **álgebra con palabras**: **rey − hombre + mujer ≈ reina**. Madrid − España + Francia ≈ París.

**Su límite:** cada palabra tiene **un solo vector**, siempre el mismo. "Banco" de plaza y "banco" de plata comparten vector. Eso lo arreglan los **Transformers** (sección 9).

> 🎯 **Si te lo preguntan:** "Un embedding es un **vector denso y corto** que representa una palabra, donde **palabras de significado parecido quedan cerca**. Se aprende con mucho texto sin etiquetar, a partir de los **contextos** en que aparece cada palabra (Word2Vec). Resuelve que el one-hot es enorme y deja **todas las palabras a la misma distancia**."

---

## 6. Redes profundas: muchas capas 🔴

> 📖 Versión completa: [sección 6 del resumen](Resumen%20para%20el%20segundo%20parcial.md#6-redes-profundas-rbm-dbn-autoencoders-y-cnn-).

**La idea:** una red con **muchas capas**, donde cada capa aprende algo **un poco más complejo** que la anterior. Con una foto:
- las primeras capas detectan **bordes y manchas**;
- las del medio, **ojos, narices, orejas**;
- las últimas, **caras enteras**.

**¿Por qué tardaron casi 50 años en funcionar?**
1. **Eran lentísimas** de entrenar (meses). Lo resolvieron las **GPU** (las placas de video).
2. **El desvanecimiento del gradiente.** Acordate de que entrenar es mandar el aviso del error **hacia atrás**, capa por capa. Es como el **teléfono descompuesto**: en cada capa el mensaje se achica un poco, y cuando llega a las primeras capas **ya no dice nada**. Esas capas **no aprenden**.

Ahora, cada tipo de red de esta parte:

### CNN (redes convolucionales): para imágenes 🔴

Pensalo como una **cadena de pasos**:

```mermaid
flowchart LR
    I["Imagen"] --> C["Convolución<br/>(linternas que<br/>buscan patrones)"]
    C --> R["ReLU<br/>(apaga lo negativo)"]
    R --> P["Pooling<br/>(achica)"]
    P --> M["... se repite<br/>varias veces ..."]
    M --> FC["Fully connected<br/>(decide)"]
    FC --> S["Softmax<br/>(porcentajes)"]
```

| Paso | En criollo |
| --- | --- |
| **Convolución** | Pasa una **linterna chiquita** (el **filtro**) por toda la imagen buscando **un patrón**: un borde, una curva. Donde lo encuentra, marca fuerte. Hay muchas linternas, cada una busca algo distinto, y **lo que busca cada una lo aprende la red** |
| **ReLU** | Deja pasar los valores positivos y **pone en cero los negativos**. Simple y rápida |
| **Pooling** | **Achica** la imagen quedándose con lo más fuerte de cada zona (como bajar la resolución sin perder lo importante) |
| **Fully connected** | Una red común que mira todo lo que encontraron las linternas y **decide** |
| **Softmax** | Da el **porcentaje de cada clase** (perro 90 %, gato 10 %) |

> 🎯 **Para dibujar en el examen:** varias rondas de **convolución → ReLU → pooling**, y al final **fully connected → softmax**. ReLU en las capas del medio, softmax en la salida.

### Autoencoder: comprimir y descomprimir 🔴

- Es una red que aprende a **devolver lo mismo que recibe**, pero pasando por un **embudo** en el medio.
- **Analogía:** resumir un libro en una página y después **reescribir el libro a partir del resumen**. Si te sale parecido, el resumen capturó lo importante.
- Tiene dos mitades: **codificador** (comprime) → **código** (el embudo) → **decodificador** (descomprime).
- **No necesita etiquetas:** la respuesta correcta es la misma entrada.
- **Sirve para:** comprimir, **sacar ruido** de imágenes y los **deep fakes** (sección 8).

### RBM y DBN: aprender por pisos 🔴

- Una **RBM** es una red de **dos capas** que aprende a **reconstruir lo que recibe**, **sin etiquetas**. Se parece a un autoencoder chiquito.
- Una **DBN** (*Deep Belief Network*) es **una pila de RBM**, y se entrena **como se construye un edificio: piso por piso**.
  1. **Primero, sin etiquetas:** la primera RBM aprende a reconstruir la entrada. Lo que aprendió se lo pasa a la segunda, que aprende sobre eso, y así.
  2. **Al final, con pocas etiquetas:** un ajuste corto para enseñarle qué significa cada cosa.
- **Por qué fue importante:** como cada piso se entrena por separado, **esquiva el teléfono descompuesto** (el desvanecimiento del gradiente). Y necesita **pocos datos etiquetados**.

> 🎯 **Si te lo preguntan:** "Una DBN se entrena en dos etapas: un **preentrenamiento no supervisado capa por capa**, donde cada RBM aprende a reconstruir su entrada, y un **ajuste fino supervisado** con pocos datos etiquetados. Así se evita el desvanecimiento del gradiente."

---

## 7. Redes recurrentes: redes con memoria 🔴

> 📖 Versión completa: [sección 7 del resumen](Resumen%20para%20el%20segundo%20parcial.md#7-redes-recurrentes-).

**El problema:** en un texto **el orden importa**, y la bolsa de palabras lo pierde. Lo mismo pasa con la voz o con una serie de precios día a día: son **secuencias**.

**La idea:** leer **de a un elemento por vez** (palabra por palabra), llevando **un resumen de lo que se leyó hasta ahora** que se pasa al paso siguiente.
- Es como **leer una novela**: entendés cada oración gracias a lo que ya leíste antes.

**Qué define a una red recurrente** (pregunta que el profe marcó): **la salida vuelve a entrar**. En cada paso, la neurona recibe **dos cosas**: el dato nuevo **y lo que ella misma dijo en el paso anterior**. Es la **misma neurona** usada una y otra vez, una vez por paso.

**Las tres formas de usarla** 🔴 (entra/sale una secuencia o un solo valor):

| Forma | Ejemplo |
| --- | --- |
| **Secuencia → secuencia** | Traducir una frase · predecir el precio de los próximos días |
| **Secuencia → un valor** | **Análisis de sentimiento**: entra la reseña palabra por palabra, sale "positiva" |
| **Un valor → secuencia** | **Describir una foto**: entra la imagen, sale la frase "un perro corriendo en la playa" |

**Sus problemas:**
1. **Memoria corta:** en una reseña larga, **se olvida del principio**. Como leer un párrafo eterno y no acordarte de cómo arrancaba.
2. **Teléfono descompuesto, peor:** una secuencia de 100 palabras es como una red de **100 capas**. El aviso del error casi no llega al principio.
3. **Lenta:** para leer la palabra 10 tiene que haber terminado la 9. **No se puede repartir el trabajo** entre muchos procesadores (como una cola con **una sola caja** en el súper).

**LSTM y GRU: la recurrente con libreta.**
- La **LSTM** agrega una **libreta de notas** (la memoria de largo plazo) y **tres "puertas"** que deciden en cada paso:
  - **olvido:** qué **borrar** de la libreta;
  - **entrada:** qué **anotar** de lo nuevo;
  - **salida:** qué parte de la libreta **mostrar** ahora.
- Como la libreta se va **actualizando de a poco** (se le suma y se le borra, no se reescribe entera), **recuerda mucho más**.
- La **GRU** es una **LSTM simplificada**: **dos puertas** en vez de tres y una sola memoria. Rinde parecido y es más rápida.
- **Lo que NO arreglan:** siguen siendo **lentas** (una palabra por vez) y siguen metiendo todo el pasado en **un solo resumen** de tamaño fijo. Eso lo resuelve el Transformer.

> 🎯 **Si te lo preguntan:** "Una red recurrente tiene un **bucle de retroalimentación**: en cada paso recibe el dato nuevo y **su propia salida anterior**. Tiene tres estructuras (secuencia→secuencia, secuencia→valor, valor→secuencia). Su principal problema es la **memoria corta**, por el **desvanecimiento del gradiente**; LSTM y GRU lo mejoran con puertas que deciden qué olvidar y qué recordar."

---

## 8. GAN y deep fakes: redes que inventan 🔴

> 📖 Versión completa: [sección 8 del resumen](Resumen%20para%20el%20segundo%20parcial.md#8-gan-y-deep-fakes-).

**Un cambio de objetivo.** Hasta acá, todos los modelos **reconocían**: "¿esta reseña es positiva?", "¿esta foto es un perro?". Esos son **discriminativos**. Los **generativos** hacen otra cosa: **crean datos nuevos** que parecen reales.

**GAN: el falsificador contra el perito.**

```mermaid
flowchart LR
    Z["Ruido al azar"] --> G["🎨 Generador<br/>(falsificador)"]
    G --> F["Imagen falsa"]
    R["Imagen real"] --> D["🔍 Discriminador<br/>(perito)"]
    F --> D
    D --> O["¿Real o falsa?"]
```

- El **generador** es un **falsificador de billetes**: recibe **ruido al azar** (para que cada billete salga distinto) y lo convierte en una imagen.
- El **discriminador** es el **perito**: recibe billetes reales y falsos y trata de decir cuál es cuál.
- Se entrenan **turnándose**: el perito aprende a no dejarse engañar y el falsificador aprende a engañarlo mejor. **Compitiendo, los dos mejoran**, hasta que las falsificaciones parecen reales.
- **Sirven para:** caras de gente que no existe, mejorar la resolución de una foto, cambiar el estilo de una imagen.

**Deep fakes con autoencoders:**
- Se entrenan **dos autoencoders**, uno con la cara de **Ana** y otro con la de **Beto**, que **comparten el codificador** (la mitad que comprime).
- Ese codificador compartido aprende a guardar lo que tienen en común: **la pose y el gesto**. Cada decodificador aprende a **dibujar su cara**.
- **El truco:** se comprime un video de Ana y se descomprime **con el decodificador de Beto** → sale **la cara de Beto con los gestos de Ana**.

> 🎯 **Si te lo preguntan:** "Una GAN tiene dos redes que compiten: un **generador**, que crea datos falsos a partir de ruido, y un **discriminador** (una CNN), que intenta distinguir los reales de los falsos. Se entrenan alternadamente. Es **no supervisada** y sirve para **generar** imágenes nuevas."

---

## 9. Transformers: cada palabra mira a todas 🔴

> 📖 Versión completa: [sección 9 del resumen](Resumen%20para%20el%20segundo%20parcial.md#9-transformers-).

**El problema:** las recurrentes leen **de a una palabra**, son **lentas** y **se olvidan** del principio.

**La idea:** leer **todas las palabras a la vez** y dejar que **cada palabra mire a todas las demás** para decidir cuáles le importan. Eso se llama **atención**.
- En "el **banco** de la plaza estaba recién pintado", la palabra "banco" mira a las demás, ve **"plaza"** y **"pintado"**, y se da cuenta de que es un **asiento**. En "fui al banco a sacar plata", ve **"plata"** y entiende otra cosa.
- **Así se arregla el límite de Word2Vec:** el vector de cada palabra **cambia según la oración**.

**Cómo "mira" una palabra a las otras: Query, Key y Value.** Pensalo como **buscar en una biblioteca**:

| | En la biblioteca | En la oración |
| --- | --- | --- |
| **Query (Q)** | **Lo que vos buscás** | Lo que la palabra necesita saber ("banco": ¿hay algo que me diga qué tipo de banco soy?) |
| **Key (K)** | **La etiqueta del lomo** de cada libro | Lo que cada palabra ofrece ("plaza": soy un lugar al aire libre) |
| **Value (V)** | **El contenido** del libro | La información que la palabra entrega si la eligen |

Los pasos:
1. Cada palabra **compara su pregunta (Q) con la etiqueta (K) de todas las demás** → un puntaje de "qué tanto me sirve".
2. El **softmax** convierte esos puntajes en **porcentajes** ("plaza" 60 %, "pintado" 30 %, el resto 10 %).
3. La palabra se queda con **una mezcla del contenido (V)** de las demás, según esos porcentajes. Así "banco" se vuelve "banco-de-plaza".

> 💡 **¿Y la división por √d<sub>k</sub> de la fórmula?** Es solo para que los puntajes **no se disparen**. Si son muy grandes, el softmax le da el 100 % a una sola palabra y **la red deja de aprender**.

**Tres detalles más, en una línea cada uno:**
- **Posición:** como lee todo a la vez, **no sabe el orden**. Por eso a cada palabra se le **suma una "marca de posición"** (hecha con ondas, senos y cosenos). Si no, "el gato comió al ratón" sería igual que "el ratón comió al gato".
- **Máscara:** cuando aprende a **predecir la próxima palabra**, se le **tapan las palabras de adelante** para que no se copie. Como tapar con la mano las respuestas de un ejercicio.
- **Multi-head (varias cabezas):** varias atenciones a la vez, cada una mirando **un tipo distinto de relación** (una la gramática, otra quién hizo qué, otra el tono).

**Los tres sabores de Transformer** 🔴:

| Sabor | Cómo lee | Se entrena… | Sirve para | Ejemplo |
| --- | --- | --- | --- | --- |
| **Solo encoder** | **Toda la oración**, para los dos lados | **Tapando palabras** y adivinándolas (como un ejercicio de completar) | **Entender**: clasificar, sentimiento | **BERT** (y BETO, su versión en español) |
| **Solo decoder** | **De izquierda a derecha**, sin mirar adelante | **Prediciendo la próxima palabra** | **Escribir**: chat, texto, código | **GPT** |
| **Encoder + decoder** | Lee todo y escribe otra cosa | Variado | **Transformar**: traducir, resumir | T5 |

> 💡 **Conexión con el TP2:** en una tarea como clasificar reseñas en positivas, neutras y negativas, la bolsa de palabras **se traba con las neutras**, que son las de matices ("bueno, pero llegó tarde"; "no está mal"). Un BERT en español entiende el contexto y el orden, y por eso **suele ganarle**.

**Temperatura:** la perilla de **creatividad** al generar. **Baja** → elige casi siempre la palabra más probable (predecible). **Alta** → se arriesga con palabras menos probables (más variado, pero puede delirar).

> 🎯 **Si te lo preguntan:** "El Transformer procesa **todos los tokens en paralelo** y usa **atención**: cada token compara su **query** con las **keys** de los demás, convierte los parecidos en pesos con softmax y toma una mezcla de sus **values**. Así cada palabra se actualiza según su contexto. Le ganó a la RNN porque es **paralelo** (rápido en GPU) y cada palabra **ve directamente** a todas las demás, sin perder el principio."

---

## 10. LLMs y RAG: ChatGPT y cómo darle información 🟠

> 📖 Versión completa: [sección 10 del resumen](Resumen%20para%20el%20segundo%20parcial.md#10-llms-y-rag-). ⚠️ Faltan las slides del 24/11 y 01/12: esto es lo general del tema.

**Qué es un LLM:** un **GPT gigante** (Transformer de solo decoder) que leyó **muchísimo texto** y aprendió a **predecir la próxima palabra**. Es el **autocompletado del celular**, pero entrenado con medio internet.
- Para escribir una respuesta: predice una palabra, la agrega, predice la siguiente, y así.
- Se arma en **tres etapas**:
  1. **Preentrenamiento:** leer muchísimo texto y predecir la próxima palabra (sin etiquetas).
  2. **Instrucciones:** entrenarlo con ejemplos de pedido → respuesta, para que **haga caso**.
  3. **Preferencias humanas:** personas eligen entre dos respuestas cuál es mejor, y el modelo aprende a dar las preferidas.

**Sus límites:**
- **Alucina:** como predice **lo más probable** y no **lo verdadero**, a veces inventa con total seguridad.
- **Fecha de corte:** no sabe lo que pasó después de entrenarse.
- **No conoce tus documentos** (los de una empresa, tus apuntes).

**RAG: examen a libro abierto.**
- En vez de reentrenar el modelo, **antes de responder se le busca la información** y se le pega en la pregunta.
- **Cómo funciona:**
  1. Una vez: se cortan los documentos en **pedacitos** y se calcula el **embedding** de cada uno (sección 5).
  2. Cuando llega una pregunta: se calcula **su** embedding y se buscan los **pedacitos más parecidos** (con similitud coseno: es un **K vecinos más cercanos**).
  3. Se le pasa al LLM: "con esta información, respondé esta pregunta".
- **Ventajas:** información **actualizada o privada** sin reentrenar, **inventa menos** y puede **citar de dónde sacó** la respuesta.
- **RAG vs. *fine-tuning*:** RAG es **darle los apuntes** para el examen; *fine-tuning* es **mandarlo a cursar de nuevo** (cambiar sus pesos). RAG sirve para **conocimiento** que cambia; *fine-tuning*, para **estilo o una tarea** específica.

> 🎯 **Si te lo preguntan:** "RAG combina un buscador con un LLM: se indexan los documentos con **embeddings**, ante una pregunta se recuperan los **fragmentos más parecidos** y se le pasan al LLM en el prompt. Permite usar información **privada o actualizada** sin reentrenar y **reduce las alucinaciones**."

---

## 🧠 Todo junto, en una tabla

| Tema | Qué problema resuelve | La idea en una frase | Analogía |
| --- | --- | --- | --- |
| **Bolsa de palabras** | La compu no entiende palabras | Contar cuántas veces aparece cada palabra | Tirar las palabras en una bolsa y contarlas |
| **TF-IDF** | Las palabras de siempre no dicen nada | Pesar más las palabras raras en el resto | La sal vs. el azafrán |
| **Naive Bayes** | Clasificar textos | Multiplicar qué tan típica es cada palabra en cada clase | Un detective juntando pistas |
| **Laplace** | Una palabra nunca vista da 0 y anula todo | Sumar 1 a cada conteo | Un voto de cortesía para cada palabra |
| **Lexicón** | Sentimiento sin datos etiquetados | Buscar las palabras en una lista con puntaje y sumar | Un diccionario de palabras buenas y malas |
| **Embeddings** | La bolsa no sabe qué palabras se parecen | Vectores donde lo parecido queda cerca | Un test de personalidad para palabras |
| **CNN** | Reconocer imágenes | Filtros que buscan patrones, de lo simple a lo complejo | Linternas que barren la foto |
| **Autoencoder** | Comprimir sin etiquetas | Reproducir la entrada pasando por un embudo | Resumir un libro y reescribirlo |
| **DBN** | Redes profundas que no aprendían | Entrenar piso por piso, sin etiquetas | Construir un edificio |
| **Recurrentes** | El orden importa | Leer de a uno pasando un resumen | Leer una novela |
| **LSTM / GRU** | Las recurrentes se olvidan | Puertas que deciden qué borrar y qué anotar | Una libreta de notas |
| **GAN** | Crear imágenes nuevas | Dos redes compitiendo | Falsificador contra perito |
| **Transformer** | Las recurrentes son lentas y olvidan | Cada palabra mira a todas a la vez | Buscar en una biblioteca (Q, K, V) |
| **LLM** | Generar texto | Predecir la próxima palabra, muchas veces | Un autocompletado gigante |
| **RAG** | El LLM inventa o no sabe tus cosas | Buscarle la información antes de responder | Examen a libro abierto |

---

## 📚 Diccionario de palabras raras

| Palabra | Qué quiere decir |
| --- | --- |
| **Token** | Un pedacito de texto: una palabra, un signo o un pedazo de palabra |
| **Vocabulario** | Todas las palabras distintas que conoce el modelo |
| **Corpus** | El conjunto de textos con el que se trabaja |
| **Vector** | Una lista de números que describe algo |
| **One-hot** | Un vector del tamaño del vocabulario con un 1 en la palabra y ceros en el resto |
| **Denso / disperso** | Denso: casi todos los números son distintos de cero (embeddings). Disperso: casi todo ceros (bolsa de palabras) |
| **Feature** | Una característica que se le da al modelo (una columna) |
| **Pesos** | Las perillas que la red ajusta al entrenar |
| **Gradiente** | Para qué lado y cuánto girar cada perilla para equivocarse menos |
| **Backpropagation** | Llevar el aviso del error hacia atrás, capa por capa |
| **Desvanecimiento del gradiente** | El aviso se achica en cada capa y las primeras no aprenden (teléfono descompuesto) |
| **Capa** | Un "piso" de neuronas de la red |
| **Filtro (kernel)** | En una CNN, la linterna que busca un patrón |
| **ReLU** | Deja pasar lo positivo y pone en cero lo negativo |
| **Pooling** | Achicar una imagen quedándose con lo más fuerte |
| **Softmax** | Convierte puntajes en porcentajes que suman 100 % |
| **Codificador / decodificador** | La mitad que comprime (o entiende) y la mitad que descomprime (o genera) |
| **Preentrenar** | Entrenar primero con muchísimos datos generales |
| **Fine-tuning** | Ajustar un modelo ya entrenado con tus datos, para tu tarea |
| **Auto-supervisado** | La respuesta sale del mismo dato (tapar una palabra y adivinarla) |
| **Atención** | Que cada palabra decida a qué otras palabras prestarles atención |
| **Ventana de contexto** | Cuántos tokens puede mirar el modelo a la vez; lo que queda afuera, lo olvida |
| **Prompt** | El texto que se le da al modelo para que responda |
| **Alucinación** | Cuando el modelo inventa algo falso con total seguridad |
| **Perplejidad** | Qué tan "sorprendido" queda un modelo con el texto real; más baja = predice mejor |

---

## ✅ Cómo seguir

1. **Probá explicar cada tema en voz alta en tres oraciones:** qué problema resuelve, cómo funciona y para qué sirve. Si podés, ya lo entendiste.
2. **Hacé los cuatro ejercicios de Naive Bayes** del [resumen completo](Resumen%20para%20el%20segundo%20parcial.md#2-naive-bayes-con-laplace-) siguiendo la receta de 6 pasos de acá. Es lo que más se toma.
3. **Dibujá de memoria** la CNN y la GAN, y escribí las tres estructuras de una recurrente con un ejemplo cada una.
4. Después pasá al [resumen completo](Resumen%20para%20el%20segundo%20parcial.md): ahora los nombres técnicos van a tener de dónde agarrarse.

---

<sub>⚙️ Versión simplificada del [Resumen para el segundo parcial](Resumen%20para%20el%20segundo%20parcial.md) y de las guías [11](11%20-%20Procesamiento%20de%20lenguaje%20natural.md), [12](12%20-%20Introducci%C3%B3n%20al%20aprendizaje%20profundo.md), [14](14%20-%20Embeddings%20%28Word2Vec%29.md), [15](15%20-%20Redes%20recurrentes%20%28RNN%2C%20LSTM%2C%20GRU%29.md) y [16](16%20-%20IA%20generativa%20-%20GAN%2C%20Deep%20Fakes%20y%20Transformers.md). Si algo de acá no alcanza para responder una pregunta, la versión completa está ahí.</sub>
