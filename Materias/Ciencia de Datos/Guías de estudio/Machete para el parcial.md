# Machete de Ciencia de Datos

> **Para qué es:** para repasar a último momento o buscar una definición rápida. Cada bloque responde a **lo que te pueden preguntar**, con la respuesta corta. El desarrollo completo está en el [Resumen para el parcial](Resumen%20para%20el%20parcial.md).
>
> **Entra:** semanas 1 a 8 (visualización → reducción de dimensionalidad). **PLN, a confirmar**: tiene un recuadro corto al final por las dudas.
> **Lo que más toman** (9 parciales): métricas (8/9) · TP1 (7/9) · redes (7/9) · ensambles (6/9) · overfitting (5/9) · reducción, tipos de problema, outliers, árboles y feature engineering (4/9). En 2026 entró además **fuga de datos**.
>
> 🔴 = el profe dijo "pregunta de examen" o ya lo tomaron. Las preguntas del TP1 están en un archivo aparte, solo en local (`TP1 (privado)/Machete - TP1.md`).

**Índice:** [Cómo responder](#0-cómo-responder) · [1. Tipos de problema](#1-tipos-de-problema-y-de-variables) · [2. Visualización](#2-visualización-y-falacias) · [3. Evaluar un modelo](#3-evaluar-un-modelo) · [4. Métricas](#4-métricas) · [5. Preparar datos](#5-preparar-los-datos) · [6. Regresión y gradiente](#6-regresión-lineal-descenso-por-gradiente-y-logística) · [7. Clustering](#7-clustering-k-means) · [8. Árboles](#8-árboles-de-decisión) · [9. Ensambles](#9-ensambles) · [10. KNN y SVM](#10-knn-y-svm) · [11. Redes](#11-redes-neuronales) · [12. Reducción](#12-reducción-de-la-dimensionalidad) · [13. PLN](#13-pln-por-si-entra) · [14. Tablas de cierre](#14-tablas-de-cierre) · [15. Trampas](#15-trampas-de-verdadero-o-falso)

---

## 0. Cómo responder

- **Estructura que suma puntos:** definición en una línea → **por qué** (o para qué) → **ejemplo concreto**. Si piden comparar, hacelo en tabla.
- **"¿Cuál elegís?"** → siempre justificá con la **validación** (nunca con train ni con test) y con el **objetivo** del problema (¿qué error cuesta más?).
- **Cuentas:** dejá el resultado en **fracción** si no hay calculadora. Escribí la fórmula antes de reemplazar.
- **Multiple choice sin justificar vale menos:** agregá una línea de por qué.

---

## 1. Tipos de problema y de variables

| Si te preguntan… | Respondé |
| --- | --- |
| ¿Clasificación o regresión? | Lo define la **variable a predecir**: **cualitativa → clasificación** (spam sí/no), **cuantitativa → regresión** (precio) |
| ¿Supervisado o no supervisado? | **Supervisado:** hay etiqueta (clasificación, regresión). **No supervisado:** no hay (clustering, SOM, reducción de dimensionalidad) |
| Tipos de variables | **Cualitativas:** nominales (sin orden: país) y ordinales (con orden: poco/mucho). **Cuantitativas:** discretas (hijos) y continuas (altura). Codificar país como 1, 2, 3 **no la vuelve cuantitativa** |
| ¿Qué es ML? (Mitchell) | Un programa aprende de la experiencia **E** en una tarea **T** con una medida **R** si su desempeño en T, medido con R, mejora con E |
| Parámetro vs. hiperparámetro | **Parámetro:** lo aprende el modelo (pesos, coeficientes). **Hiperparámetro:** lo elegís vos antes de entrenar (K, profundidad, learning rate) |
| Correlación vs. causalidad | Correlación **no implica** causalidad: puede ser azar o una **tercera variable** que mueve a las dos. Pearson solo mide relación **lineal** (−1 a 1) |

---

## 2. Visualización y falacias

- 🔴 **¿Para qué graficamos?** Para **entender** los datos, **encontrar patrones o relaciones** y **comunicar**. Datasaurus: misma media y desvío, gráficos totalmente distintos.
- **Qué gráfico:** continua → histograma, box plot, density · categorías → barras · dos continuas → scatter · tiempo → líneas · dos ejes discretos + valor → heatmap.
- **Box plot:** Q1, **Q2 = mediana**, Q3 · IQR = Q3 − Q1 · bigotes hasta Q1 − 1,5·IQR y Q3 + 1,5·IQR.

| Falacia | Qué pasa | Cómo se evita |
| --- | --- | --- |
| **Paradoja de Simpson** | La tendencia **se invierte** al separar por grupos | Segmentar · asignación aleatoria |
| **Sesgo de supervivencia** | Solo ves lo que "sobrevivió" (aviones que volvieron) | Preguntarte **de dónde vienen** los datos |
| **A/B test mal hecho** | Atribuís al cambio algo que causó otra cosa | 50/50 **al mismo tiempo** |

---

## 3. Evaluar un modelo

| Si te preguntan… | Respondé |
| --- | --- |
| ¿Dónde se miden las métricas? | En datos que el modelo **no vio**: validación o test. Train solo sirve para ver la **brecha** |
| ¿Qué es cross-validation? | Partir train en **k folds**; en cada ronda se entrena con k − 1 y se valida con 1, rotando; se promedia. Con 250 filas, 80/20 y k = 5 → 5 entrenamientos de **160** filas y validación de **40**. Cuántas veces se entrena **depende de k**, no del split |
| ¿Estratificado? | Mantiene la **proporción de cada clase** en cada partición (clasificación) |
| Grid vs. Random Search | **Grid:** prueba **todas** las combinaciones (exhaustivo, caro). **Random:** una cantidad **fija** al azar (controlás el costo, explora más valores). Grilla 2 × 4 × 3 con cv = 10 → **24 combinaciones × 10** entrenamientos |

### Fuga de datos (*data leakage*) 🔴

**Qué es:** información del **test** (o del futuro) que se cuela en el **entrenamiento**. La métrica sale **optimista**.

| Error | Lo correcto |
| --- | --- |
| Imputar o escalar con **todo** el dataset y después partir | Partir **primero**; imputación y escalado se ajustan **solo con train** (en un **pipeline**) |
| Elegir hiperparámetros **mirando el test** | Elegir con **CV dentro de train**; el test se usa **una sola vez** |
| Variable que se conoce **después** del resultado | Usar solo lo que se sabe **al momento de predecir** |
| Filas duplicadas en train y test | Sacar duplicados antes de partir |

**Procedimiento correcto (5 pasos):** (1) partir train/test, estratificado · (2) pipeline de preprocesamiento + modelo ajustado solo con train · (3) hiperparámetros con CV dentro de train (`GridSearchCV` sobre el pipeline: se reajusta en cada fold) · (4) reentrenar la mejor con todo train · (5) medir **una vez** en test.

### Overfitting y underfitting 🔴

| | Train | Validación | Causa | Se arregla con |
| --- | --- | --- | --- | --- |
| **Underfitting** | Bajo | Bajo | Modelo **muy simple** → **sesgo alto** | Más complejidad, más features |
| **Overfitting** | Muy alto | Mucho más bajo | **Memoriza ruido** → **varianza alta** | Simplificar, regularizar, más datos |
| **Buen ajuste** | Alto | Alto, un poco menos | — | — |

> **Cómo leer una tabla train vs. validación** 🔴 *(2026)*: profundidad 2 → 0,61/0,59 (underfitting) · 8 → 0,88/0,83 (bien) · sin límite → 1,00/0,72 (overfitting). Se elige **8**: el **mayor valor en validación**.

---

## 4. Métricas

### Matriz de confusión 🔴

```
                 REAL +    REAL −
PREDICHO +   │   TP     │   FP    │  ← falsa alarma
PREDICHO −   │   FN     │   TN    │  ← "se me escapó"
```

> ⚠️ Fijate cómo está rotulada: en **sklearn las filas son la clase real**. Lo que no cambia: **la diagonal son los aciertos**. Modelo bueno = diagonal alta y fuera de la diagonal baja.

| Métrica | Fórmula | Responde |
| --- | --- | --- |
| **Accuracy** | (TP + TN) / total | ¿Cuánto acertó en total? |
| **Precisión** | TP / (TP + FP) | De lo que dije positivo, ¿cuánto lo era? |
| **Recall** | TP / (TP + FN) | De lo positivo, ¿cuánto detecté? |
| **F1** | 2·P·R / (P + R) = **2TP / (2TP + FP + FN)** | Balance (media armónica) |
| **F-beta** | (1 + β²)·P·R / (β²·P + R) | β > 1 → más peso al recall |
| **FPR** | FP / (FP + TN) | Eje X de la ROC |

| Si te preguntan… | Respondé |
| --- | --- |
| ¿Cuándo priorizo **recall**? | Cuando **se te escapa un positivo cuesta caro**: tumores, fraude, "detectar la mayor cantidad de cancelaciones" |
| ¿Cuándo priorizo **precisión**? | Cuando una **falsa alarma** cuesta caro: etiquetar caras en un álbum, bloquear una tarjeta |
| Si **subo el umbral**… | **Más precisión, menos recall** (y al revés) |
| ROC y AUC | ROC = recall vs. FPR para todos los umbrales. **AUC = 1** perfecto, **0,5** azar |
| Clases desbalanceadas | Accuracy engaña (99,9% diciendo siempre "genuina", con recall 0). Mirar **precisión, recall, F1, AUC**; entrenar con **under/oversampling** |
| F1 macro | **Promedio del F1 de cada clase** (cada clase pesa igual) |

✍️ **Parcial 2026:** A (TP 40, FN 10, FP 60) → P = 0,40, R = 0,80 · B (TP 30, FN 20, FP 10) → P = 0,75, R = 0,60. "Detectar la mayor cantidad" = **recall** → **A**, a costa de más falsas alarmas.

### Regresión

| Métrica | Fórmula | Ojo |
| --- | --- | --- |
| **MSE** | (1/m) Σ (y − ŷ)² | Castiga mucho los errores grandes |
| **RMSE** | √MSE | En las **unidades** de la variable |
| **MAE** | (1/m) Σ \|y − ŷ\| | **Robusto a outliers** |
| **R²** | 1 − SSres / SStot | Cuánta variabilidad explica vs. predecir siempre la media (puede ser negativo) |

---

## 5. Preparar los datos

### Faltantes

| Tipo | Qué es | Qué hacer |
| --- | --- | --- |
| **MCAR** | Falta **al azar** | Se puede eliminar |
| **MAR** | Se explica por **otras columnas** | Imputar (regresión, MICE, hot-deck) |
| **MNAR** | Depende **del propio valor** (los que más ganan no declaran) | Investigar la causa: eliminar sesga |

**Imputar con media/mediana** es rápido pero **achica la varianza**. **Hot-deck** = de registros parecidos del dataset · **cold-deck** = de una fuente externa · **MICE** = iterativo, cada variable predicha con las otras. A veces el nulo **tiene significado** (no hubo agencia → 0).

### Outliers 🔴

| | Métodos | Detecta |
| --- | --- | --- |
| **Univariados** | **IQR** (fuera de Q1 − 1,5·IQR / Q3 + 1,5·IQR; ±3·IQR = severo) · **z-score** (\|z\| > 3) · **z modificado** con MAD (\|z\| > 3,5) | Un valor raro en **una** variable |
| **Multivariados** | **Mahalanobis** (distancia corregida por covarianza) · **LOF** (densidad local) · **Isolation Forest** (se aíslan con pocos cortes) | Una **combinación** rara (un nene de 4 años que mide 1,90 m) |

- **Antes de sacar uno:** ¿es real o error de carga? ¿me interesa (fraude)? ¿mi modelo lo tolera (árboles sí, KNN no)?
- **Tipos:** global · contextual (bajo cero **en verano**) · colectivo.
- ✍️ Q1 = 20, Q3 = 40 → IQR 20 → límites **−10 y 70**; un 75 es outlier moderado.

### Escalado y encoding

| Técnica | Fórmula | Cuándo |
| --- | --- | --- |
| **Min-Max** | (x − min) / (max − min) → [0, 1] | Sensible a outliers |
| **Z-score** | (x − μ) / σ → media 0, desvío 1 | El más común |
| **Log / Box-Cox** | — | Variable con **sesgo positivo** (precios) 🔴 |

- **Escalar sí:** modelos de **distancia** (KNN, SVM, K-Means) y de **gradiente** (redes, regresión con GD). **No hace falta:** árboles y sus ensambles (cortan por umbrales).
- **One-hot:** una columna binaria por categoría (k − 1 en modelos lineales). 🔴 **Con 200 categorías:** 200 columnas casi vacías → memoria, **maldición de la dimensionalidad**, overfitting. Alternativas: agrupar las raras en "Otros", ordinal, target/frecuencia encoding, embeddings.

---

## 6. Regresión lineal, descenso por gradiente y logística

| Si te preguntan… | Respondé |
| --- | --- |
| Regresión lineal | Recta ŷ = b + m·x que **minimiza la suma de residuos al cuadrado** |
| ¿Por qué gradiente si hay fórmula cerrada? | La fórmula (XᵀX)⁻¹Xᵀy exige **invertir una matriz**, carísimo con muchas variables. El gradiente **escala** y sirve donde no hay fórmula (redes) |
| Pasos del gradiente | Parámetros al azar → pérdida → **derivada** → **nuevo = actual − lr × derivada** → repetir hasta que la derivada ≈ 0 |
| Learning rate | **Grande:** oscila, no converge. **Chico:** tarda muchísimo |
| SGD | Usa un ejemplo o mini-batch al azar por paso → mucho más rápido |
| 🔴 ¿La logística es de regresión o clasificación? | **De clasificación**: ajusta una **sigmoide** 1/(1 + e⁻ᶻ) que da una **probabilidad** entre 0 y 1, y con un **umbral** (0,5) decide la clase |
| Multicolinealidad | Variables muy correlacionadas → la regresión puede **predecir bien** pero con **coeficientes absurdos** que se compensan. Solución: sacar variables o PCA |

✍️ b = 0, derivada −5,7, lr = 0,1 → nuevo b = 0 − 0,1·(−5,7) = **0,57**.

---

## 7. Clustering (K-Means)

**K-Means:** elegir K → K centroides iniciales (al azar o `k-means++`) → **asignar** cada punto al centroide más cercano → **recalcular** centroides como la media → repetir hasta que no cambie.

**Limitaciones:** depende de la inicialización (`n_init`) · K se elige a mano · solo grupos **redondeados** (con medias lunas: DBSCAN) · hay que **escalar** · solo numéricas · sensible a outliers · los grupos **no traen significado**: interpretarlos es tu trabajo.

### Hopkins, codo y Silhouette 🔴

| | Responde | Cómo | Lectura |
| --- | --- | --- | --- |
| **Hopkins** | ¿**Hay** clusters? (tendencia al clustering) | Compara distancias al vecino más cercano de los datos reales vs. de puntos **uniformes al azar**: H = Σy / (Σx + Σy) | **> 0,75** hay tendencia · **≈ 0,5** azar |
| **Codo** | ¿**Cuántos**? | Inercia (WCSS) para K = 1..10; elegir donde la caída **deja de ser abrupta** | Rápido, a ojo |
| **Silhouette** | ¿Cuántos? y ¿quién está **mal asignado**? | s = (b − a) / max(a, b); a = distancia media a su cluster, b = al vecino más cercano | [−1, 1]; **negativo = mal asignado**. Más costoso y preciso |

> **Orden:** Hopkins primero (¿vale la pena?) → codo o Silhouette (¿cuántos?). K-Means **siempre** devuelve K grupos, aunque los datos sean una nube uniforme: por eso existe Hopkins.

✍️ a = 2, b = 5 → s = **0,6** · a = 4, b = 3 → s = **−0,25** (mal asignado) · Σx = 2, Σy = 8 → H = **0,8**.

---

## 8. Árboles de decisión

| Medida | Fórmula | Lectura |
| --- | --- | --- |
| **Entropía** | −Σ pᵢ log₂ pᵢ | 0 = puro; 2 clases 50/50 = 1 |
| **Ganancia** | H(S) − Σ (\|Sᵥ\|/\|S\|)·H(Sᵥ) | Se elige el atributo de **mayor** ganancia |
| **Gini** | 1 − Σ pᵢ² | 0 = puro; 2 clases, máximo 0,5. Se elige la **menor** ponderada |

| Si te preguntan… | Respondé |
| --- | --- |
| ID3 vs. C4.5 vs. CART | **ID3:** ganancia, solo categóricos. **C4.5:** + atributos **numéricos** (ordena y prueba umbrales donde cambia la clase), **faltantes** y **poda**. **CART** (sklearn): árboles **binarios**, Gini |
| ¿Por qué sklearn usa Gini? | Da árboles parecidos y es **más barato** (no calcula logaritmos) |
| Poda | Desde las hojas hacia arriba, sacar un nodo si el error en validación **no empeora** → menos overfitting |
| 🔴 ¿Qué limita el overfitting? *(2026)* | **`max_depth`** (profundidad) · **`min_samples_leaf`** (mínimo de ejemplos por hoja: no arma hojas para casos puntuales) · **`ccp_alpha`** (poda costo-complejidad: más alto, más ramas cortadas) · `max_leaf_nodes` |
| ¿Hay que escalar? | **No**: corta por umbrales |

✍️ 9 sí / 5 no → H = **0,940** · Gini = **0,459**.

---

## 9. Ensambles

**Idea:** combinar modelos que **se equivocan en cosas distintas** (Galton y el peso de la vaca).

| | **Bagging** | **Boosting** |
| --- | --- | --- |
| Entrena | **En paralelo**, cada uno con una muestra bootstrap | **En secuencia**, cada uno corrige los errores del anterior |
| Combina | Voto / promedio (todos pesan igual) | Voto **ponderado** / suma |
| Reduce | **Varianza** (overfitting) | **Sesgo** (underfitting) |
| Outliers | Robusto | Más sensible |
| Ejemplo | **Random Forest** | **AdaBoost, Gradient Boosting, XGBoost** |

| Modelo | Lo que tenés que saber |
| --- | --- |
| **Random Forest** | Bootstrap de filas (≈ 2/3) + **√(atributos)** columnas al azar por corte → árboles distintos → voto. **No aporta** si hay un predictor muy fuerte (todos los árboles iguales). Más árboles no sobreajusta, solo estabiliza |
| **AdaBoost** | **Tocones** (1 corte). Pesos iniciales 1/N; los mal clasificados **suben de peso**. **Amount of Say** = ½·ln((1 − TE)/TE): TE 0,2 → 0,69; TE 0,5 → 0 |
| **Gradient Boosting** | Arranca con el **promedio** → árbol sobre los **residuos** → suma **lr × predicción**. lr bajo (0,1) generaliza mejor. ✍️ y = (10, 20, 30): inicial 20, residuo −10, lr 0,1 → **19** |
| **XGBoost** | GB **regularizado y optimizado** (paralelo, faltantes, GPU). **Similarity** = (Σ residuos)² / (n + **λ**); **Gain** = Sim izq + Sim der − Sim padre; poda si Gain − **γ** < 0. λ alto → árboles más simples |

**Híbridos (modelos de distinto tipo)** 🔴 *(2026)*:

| Tipo | Cómo decide |
| --- | --- |
| **Voting hard** | Mayoría de las **etiquetas** |
| **Voting soft** | Promedio de **probabilidades** (gana el modelo más seguro) |
| **Stacking** | Un **meta-modelo** aprende a combinar las predicciones de los base (entrenado con predicciones **fuera de fold**) |
| **Cascading** | Cada modelo procesa solo lo que el anterior **no resolvió con certeza** |

**Homogéneo** = mismo tipo (RF, boosting). **Heterogéneo/híbrido** = distintos (voting, stacking, cascading).

---

## 10. KNN y SVM

| | **KNN** | **SVM** |
| --- | --- | --- |
| Idea | Mira los **K vecinos más cercanos**: clase mayoritaria (o promedio) | Frontera con el **mayor margen**; la definen los **vectores de soporte** |
| Hiperparámetros | **K**, distancia (Minkowski: p = 2 euclídea, p = 1 Manhattan), weights | **Kernel**, **C**, **gamma**, grado |
| Overfitting | **K chico** (sensible al ruido) | **C grande** (margen angosto) · **gamma grande** (frontera irregular) |
| Underfitting | **K grande** | C chico · gamma chico |
| Escalar | **Obligatorio** | **Obligatorio** |
| Costo | Entrena instantáneo, **predice lento** | Entrena caro, predice rápido |

**SVM en tres niveles:** margen máximo (solo separable, muy sensible a outliers) → **margen blando** (tolera errores) → **kernel** (lleva a más dimensiones donde se separa). **Kernel trick:** calcula las relaciones **par a par** como si estuviera en el espacio mayor, sin transformar los datos → barato. Kernels: lineal, polinómico, **RBF** (dimensión infinita, se parece a un KNN ponderado).

✍️ K = 3, vecinos A, A, B → **A**. K = 1 con un outlier B al lado → **B**.

---

## 11. Redes neuronales

| Si te preguntan… | Respondé |
| --- | --- |
| Perceptrón | y = activación(Σ wᵢxᵢ + b). Regla: **w ← w + α·(esperado − predicho)·x**. El modelo entrenado **es el vector de pesos** |
| 🔴 ¿Puede con AND, OR, XOR? | **AND, OR (y NAND) sí**: son **linealmente separables**, alcanza una recta. **XOR no** → hace falta un **MLP** (capas ocultas) |
| 🔴 ¿Para qué las activaciones no lineales? *(2026)* | Para representar relaciones **no lineales**. Sin ellas, muchas capas equivalen a **una sola capa lineal**. Ejemplos: **ReLU**, **sigmoide** |
| 🔴 Backpropagation vs. optimizador *(2026)* | **Backprop calcula** los gradientes (regla de la cadena, **de la salida hacia atrás**, porque solo conocemos el valor esperado de la salida). El **optimizador** (SGD, Adam) **decide cómo mover** los pesos con esos gradientes |
| ¿Por qué no se usa el escalón para entrenar? | **No es derivable** → no hay gradiente |
| Tamaño de la red | Entrada = **features** (MNIST 784, Iris 4) · salida = **clases** (MNIST 10, Iris 3). Parámetros de 4 → 5 → 3: (4·5 + 5) + (5·3 + 3) = **43** |
| Época / batch | **Época:** una pasada por todo el dataset. **Batch:** ejemplos por actualización de pesos |
| SOM (Kohonen) | **No supervisada**, parecida a K-Means: mapa 2D; gana la neurona más cercana y se acercan ella y sus **vecinas** (el radio se achica). Sin backprop |
| Optimizadores | SGD → Momentum → Nesterov · AdaGrad → RMSProp · **Adam = Momentum + RMSProp** |

**Activación de salida:** regresión → **lineal** · binaria → **sigmoide** · multiclase excluyente → **softmax** · multi-label → **sigmoide por neurona**. Ocultas → **ReLU**.

**🔴 Regularización (5):** **L1** (λΣ\|w\|, lleva pesos a 0) · **L2** (λΣw², achica todos) · **Dropout** (apaga neuronas al azar al entrenar) · **Early stopping** (corta cuando sube el error de validación) · **Data augmentation** (más datos: rotar, ruido).

---

## 12. Reducción de la dimensionalidad

- 🔴 **¿Para qué?** Los dos principales: **visualizar** y **acelerar el entrenamiento**. Además: reducir **ruido** y colinealidad, comprender, comprimir, presentar resultados, combatir la **maldición de la dimensionalidad**. Se pierde algo de información e interpretabilidad. Son **no supervisadas**.
- 🔴 **¿Cuándo PCA?** Para ver **agrupamientos** y **cuán dispersos** están los datos y **sobre qué variables**. Tiene sentido si las variables están **correlacionadas**.

| Si el enunciado dice… | Técnica | Conserva |
| --- | --- | --- |
| "cuán dispersos y sobre qué ejes/variables" | **PCA** | La **varianza** (lineal, rápido, proyecta puntos nuevos) |
| "preservar **distancias**, incluso no euclídeas" | **MDS** (clásico = PCoA) | Las distancias (minimiza el **stress**, iterativo) |
| "los datos están sobre una **variedad**" (rollo suizo) | **ISOMAP** | Distancias **geodésicas** (grafo de k vecinos + Dijkstra + MDS) |
| "proyectar a 2D **manteniendo los clusters**" | **t-SNE** | Vecindarios locales (estocástico, **no proyecta nuevos**, perplejidad) |

**PCA:** centrar/estandarizar → PC1 = dirección de **máxima varianza** → PC2 perpendicular… Se calcula **analíticamente** (autovectores de la covarianza o SVD). **Autovector** = la dirección (largo 1) · **autovalor** = la varianza que captura · **loadings** = cuánto pesa cada variable. **% de variación** de una PC = su autovalor / la suma (15 y 3 → **83%** y 17%). 🔴 **Scree plot:** barras con el % de cada PC → ver si PC1 + PC2 alcanzan y **cuántas conservar** (codo o 90% acumulado).

---

## 13. PLN (por si entra)

| Si te preguntan… | Respondé |
| --- | --- |
| Del texto a números | Tokenizar, minúsculas, sacar **stopwords**, stemming/lematización → **bolsa de palabras** (cuenta palabras, pierde el orden) o **TF-IDF** (pesa más las palabras raras en el corpus) |
| 🔴 Naive Bayes | Clase = **argmax P(c)·∏ P(palabra \| c)**. "Ingenuo" porque supone que **el orden no importa** y que las palabras son **independientes** dada la clase (las dos cosas son falsas, pero anda bien) |
| 🔴 Laplace smoothing | Una palabra nunca vista en una clase da probabilidad **0** y anula todo el producto → sumar **1** a cada conteo y **\|V\|** al denominador |
| 🔴 Análisis de sentimientos | Detecta **actitudes**: portador, destinatario, tipo (polaridad) y texto. Variante **binarizada** (presencia, no conteo) suele andar mejor |
| 🔴 NER | Reconocer y clasificar **entidades** (persona, lugar, fecha…); se entrena etiquetando **cada token** con un clasificador secuencial |

---

## 14. Tablas de cierre

### Qué pasa si subo un hiperparámetro

| Subo… | Pasa | Riesgo |
| --- | --- | --- |
| K (KNN) | Frontera más suave | Underfitting |
| C / gamma (SVM) | Margen angosto / frontera irregular | **Overfitting** |
| Profundidad del árbol | Más complejo | **Overfitting** |
| `min_samples_leaf`, `ccp_alpha` | Árbol más simple | Underfitting si te pasás |
| Árboles en RF | Más estable | Solo costo |
| Learning rate | Pasos grandes | Oscila / boosting sobreajusta |
| λ (L1, L2, XGBoost), dropout | Más regularización | Underfitting si te pasás |
| Épocas | Más entrenamiento | Overfitting (→ early stopping) |
| Umbral | Más precisión | Menos recall |

### Cada modelo en una línea

| Modelo | Tipo | ¿Escalar? | Sensible a outliers |
| --- | --- | --- | --- |
| Regresión lineal | Supervisado, regresión | Si usa GD | Sí (MSE) |
| Logística | Supervisado, **clasificación** | Sí | Algo |
| KNN | Supervisado, ambos | **Sí** | **Sí** |
| SVM | Supervisado, clasificación | **Sí** | Margen máximo sí; blando tolera |
| Árbol | Supervisado, ambos | No | Poco |
| Random Forest | Bagging | No | **Robusto** |
| AdaBoost / GB / XGBoost | Boosting | No | AdaBoost sí |
| MLP | Supervisado, ambos | **Sí** | — |
| K-Means | **No** supervisado | **Sí** | **Sí** (usa la media) |
| SOM | **No** supervisado | Sí | — |
| PCA / MDS / ISOMAP / t-SNE | **No** supervisado | Sí | ISOMAP sensible al ruido |

### Fórmulas

| | |
| --- | --- |
| Varianza muestral | Σ(x − x̄)² / (n − 1) |
| Pearson | cov(X, Y) / (σx·σy) |
| Accuracy · P · R | (TP + TN)/total · TP/(TP + FP) · TP/(TP + FN) |
| F1 | 2PR/(P + R) = 2TP/(2TP + FP + FN) |
| MSE · RMSE · MAE | (1/m)Σ(y − ŷ)² · √MSE · (1/m)Σ\|y − ŷ\| |
| Paso de gradiente | θ ← θ − lr · ∂L/∂θ |
| Sigmoide | 1 / (1 + e⁻ˣ) |
| Perceptrón | w ← w + α·(esperado − predicho)·x |
| Entropía · Gini | −Σ p log₂ p · 1 − Σ p² |
| Amount of Say | ½·ln((1 − TE)/TE) |
| Similarity (XGB) | (Σ residuos)² / (n + λ) |
| Silhouette · Hopkins | (b − a)/max(a, b) · Σy/(Σx + Σy) |
| IQR | Q3 − Q1; límites Q1 − 1,5·IQR y Q3 + 1,5·IQR |
| Min-Max · z-score | (x − min)/(max − min) · (x − μ)/σ |

---

## 15. Trampas de verdadero o falso

| Falso | Verdadero |
| --- | --- |
| La logística es de regresión | Es de **clasificación** |
| Accuracy alta = buen modelo | Con desbalance puede ser inútil |
| Hay que escalar para árboles y RF | **No**: cortan por umbrales |
| Bagging reduce el sesgo | **Bagging → varianza · boosting → sesgo** |
| En RF cada árbol vota con su peso | En RF todos pesan **igual**; ponderado es **AdaBoost** |
| RF siempre mejora a un árbol | No si hay **un predictor muy fuerte** |
| Los árboles de sklearn son ID3/C4.5 | Son **CART** (binarios, Gini) |
| El perceptrón no puede con OR (o NAND) | Puede; **no** puede con **XOR** |
| Backpropagation es una alternativa al gradiente | **Usa** descenso por gradiente |
| Las activaciones no lineales son para entrenar más rápido | Son para modelar relaciones **no lineales** |
| Softmax para multi-label | Softmax = multiclase **excluyente**; multi-label = sigmoide por neurona |
| La salida de una regresión lleva sigmoide | Lleva activación **lineal** |
| Q2 del box plot = media | **Q2 = mediana** |
| Hopkins = meterle ruido a los datos | Es comparar con un conjunto **uniforme generado aparte** |
| Isolation Forest se basa en densidad | Se basa en **aislamiento con árboles**; el de densidad es **LOF** |
| Las SOM necesitan etiquetas | Son **no supervisadas** |
| Con k-fold, cambiar 80/20 a 70/30 cambia cuántas veces se entrena | Se entrena **k veces** igual |
| PCA se entrena con gradiente | Es **analítico** (autovectores / SVD) |
| t-SNE sirve para un pipeline | **No proyecta puntos nuevos**: es para visualizar; en pipelines, **PCA** |
| El autovector es la suma de distancias al cuadrado | Esa suma es el **autovalor** |
| r = 0,35 es ausencia de correlación | Es positiva **débil** |
| Si predice bien, los coeficientes son confiables | Con **multicolinealidad**, no |
| Imputar y escalar con todo y después partir está bien | Es **fuga de datos** |
| Elegir la configuración con mejor test está bien | El test queda "usado": la métrica sale **optimista** |
| Se elige el árbol con mejor F1 en train | Se elige por **validación** |
| MNIST: 0 = blanco | **0 = negro** (fondo), 255 = blanco |
