# Código compartido del TP2

Funciones que se repiten entre notebooks. **Todo el análisis vive en las
notebooks**; acá sólo lo reutilizable y mecánico.

Esa división no es estética: la cátedra pide toda decisión justificada en celdas
markdown. Si el razonamiento se esconde en un `.py`, no lo ven.

| Módulo | Para qué |
|---|---|
| [`tp2.py`](tp2.py) | Rutas, split del test local, representaciones base, métricas, formato de submission y registro |

## Cómo importarlo

Desde cualquier notebook de `tp2/`, sin importar en qué carpeta esté:

```python
import sys
from pathlib import Path

RAIZ = next(p for p in [Path.cwd(), *Path.cwd().parents] if (p / "src" / "tp2.py").exists())
sys.path.insert(0, str(RAIZ))

from src import tp2
```

La notebook de entrega lo importa así.

## `tp2.py`

| Función | Qué hace |
|---|---|
| `cargar_datos()` | Lee `train.csv` y `test.csv` de `data/raw/` |
| `split_local(df_train)` | Separa el 20 % de train como test local (estratificado, semilla 13); devuelve un `Split` con `X_train`, `y_train`, `X_test_local` y `y_test_local` |
| `cv()` | Los folds de la búsqueda de hiperparámetros (3, estratificados, semilla 13) |
| `vectorizador("bow" \| "tfidf", **kwargs)` | `CountVectorizer` o `TfidfVectorizer` con la configuración base común |
| `EmbeddingsPromedio(tipo="word2vec" \| "fasttext", ...)` | Transformer de sklearn: entrena Word2Vec o FastText y representa cada reseña como el promedio de sus vectores |
| `RedMLP(ocultas=(256,), dropout=0.3, epocas=5, ...)` | Clasificador de sklearn con una red densa (MLP) de PyTorch adentro: va en el `Pipeline` después de `vectorizador`, con pérdida pesada por clase |
| `Apilado(bases, meta=None, balancear=())` | Ensamble por stacking: un meta-modelo combina las probabilidades out-of-fold de las bases; a las de `balancear` les pasa pesos balanceados |
| `LexicalAndOOFTransformer(include_oof=True)` | Variables léxicas (negaciones, contrastes, intensificadores, puntuación, etc.) y log-verosimilitudes *out-of-fold* de Bayes Naïve sobre palabras y caracteres; se suma a la representación de los árboles y la MLP ("v2") |
| `MultiPoolEmbeddings(tipo="word2vec" \| "fasttext", ...)` | Como `EmbeddingsPromedio`, pero combina el promedio con el máximo y el mínimo de los vectores, más variables léxicas (la variante v2 de embeddings) |
| `tokenizar(texto)` | Las palabras de una reseña con el mismo criterio que `vectorizador` (lo usa `EmbeddingsPromedio`) |
| `evaluar(y_true, y_pred)` | F1, precisión y recall macro, F1 por clase, reporte y matriz de confusión |
| `f1_macro(y_true, y_pred)` | La métrica oficial, con el `average` correcto |
| `guardar_submission(y_pred, ...)` | Valida, escribe el CSV en `submissions/` y suma la fila al registro |
| `guardar_modelo(pipeline, ...)` | `joblib.dump` en `models/`, avisa si pesa demasiado para GitHub |
| `cargar_modelo(ruta)` | `joblib.load` que también abre en Windows los XGBoost guardados en macOS o Linux |
| `leer_registro()` | El registro de submissions como DataFrame, para el cuadro del reporte |

Constantes: `SEMILLA` (13), `METRICA` (`"f1_macro"`), `CLASES`, `MODELOS`,
`STOPWORDS_ES`.

### El test local

`split_local` es la misma partición que usó Rodrigo en su Random Forest de la
semana 4 (`train_test_split` 80/20 estratificado, semilla 13), así que esos
números siguen siendo comparables.

### La configuración base de las representaciones

`vectorizador` arranca siempre de lo mismo: minúsculas, sin tildes,
`STOPWORDS_ES`, unigramas y bigramas, `min_df=3` y hasta 25.000 términos
(TF-IDF agrega `sublinear_tf=True`). Así, comparar bag of words contra TF-IDF
mide la representación y no otras diferencias.

`STOPWORDS_ES` saca artículos, preposiciones y pronombres, pero **no** las
palabras que cargan o invierten el sentimiento (`no`, `nunca`, `nada`, `pero`,
`muy`, `bien`, `mal`). Las listas de nltk o spaCy sí las sacan, y sin el "no",
"no funciona" queda igual que "funciona".

Cualquier parámetro se pisa en la notebook, por ejemplo
`tp2.vectorizador("bow", ngram_range=(1, 1))`. Si un cambio mejora para todos,
se cambia la base y se avisa en el PR: cambia los números de todo el grupo.

### Embeddings: `EmbeddingsPromedio`

Va en el `Pipeline` en lugar de `vectorizador`, y sus parámetros se buscan con el
prefijo del paso:

```python
pipeline = Pipeline([
    ("emb", tp2.EmbeddingsPromedio()),
    ("modelo", XGBClassifier()),
])
grilla = {"emb__tipo": ["word2vec", "fasttext"], "emb__dimension": [50, 100]}
```

- Los vectores se entrenan sobre las reseñas que recibe en `fit`, así que dentro
  de la búsqueda se entrenan por fold, sin ver los textos de validación.
- `word2vec` ignora las palabras que no vio; `fasttext` les arma un vector a
  partir de pedazos de la palabra, y sirve para errores de tipeo.
- Es reproducible: un solo hilo y un hash fijo, en vez del `hash()` de Python,
  que cambia en cada proceso.
- FastText usa 50.000 buckets en vez de 2 millones para que el modelo guardado
  entre en GitHub.
- Necesita `gensim` (está en `requirements.txt`).

Un `.joblib` que tenga `EmbeddingsPromedio` adentro se carga con `src` importable,
igual que en las notebooks: `from src import tp2` antes de `joblib.load`.

### Red neuronal: `RedMLP`

Va en el `Pipeline` en lugar del modelo, y se busca con el prefijo `modelo__`
(`ocultas`, `dropout`, `tasa`, `peso_l2`, `epocas`, `lote`). Recibe la matriz
dispersa del vectorizador y la densifica de a un lote. La pérdida es entropía
cruzada con pesos `balanced` por clase. Es reproducible con la misma semilla.

Necesita `torch`. En la búsqueda usá `n_jobs=1`: PyTorch ya usa todos los hilos
en cada ajuste, y con varios procesos se queda sin memoria. Igual que con
`EmbeddingsPromedio`, el `.joblib` se carga con `from src import tp2` antes.

### Ensamble: `Apilado`

Como `StackingClassifier`, pero le pasa pesos `balanced` por muestra sólo a las
bases que se le indican en `balancear` (por ejemplo el XGBoost, que no tiene
`class_weight`), y deja las probabilidades out-of-fold en `oof_` para buscar el
meta-modelo sin reentrenar las bases:

```python
apilado = tp2.Apilado(bases, balancear=("xgb",)).fit(X, y)
busqueda = GridSearchCV(LogisticRegression(), grilla).fit(apilado.oof_, y)
apilado.meta_ = busqueda.best_estimator_
```

### Usar siempre el Pipeline

El vectorizador va adentro del `Pipeline`, junto al modelo. Si se ajusta antes de
partir en folds, el vocabulario ve los textos de validación y el F1 de la
búsqueda sale optimista.

### Qué valida `guardar_submission`

Corta con un error claro, antes de escribir nada, si:

- no hay exactamente 8.500 predicciones (típico: predijiste sobre el test local);
- hay valores que no son 0, 1 o 2;
- le pasaste probabilidades en vez de clases;
- el archivo ya existe y no pasaste `etiqueta` ni `sobrescribir`;
- el autor tiene mayúsculas o tildes.

Si el modelo no es uno de los cinco de `MODELOS`, avisa pero guarda igual.

Los `id` salen siempre de `sample_submission.csv`, en su orden, así que no hay
forma de desalinearlos.
