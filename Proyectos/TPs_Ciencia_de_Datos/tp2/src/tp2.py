"""Plomería compartida del TP2: reseñas de Amazon en español.

Este módulo NO contiene análisis ni decisiones de modelado: sólo las partes
mecánicas que, si cada integrante las reescribe en su notebook, terminan
divergiendo (rutas, el split del test local, la métrica, el formato del archivo
de envío y el registro).

El análisis, la justificación de los hiperparámetros y las conclusiones van en
celdas markdown de la notebook, que es donde la cátedra los busca.

Uso desde cualquier notebook de tp2/:

    import sys
    from pathlib import Path
    RAIZ = next(p for p in [Path.cwd(), *Path.cwd().parents] if (p / "src" / "tp2.py").exists())
    sys.path.insert(0, str(RAIZ))
    from src import tp2
"""

from __future__ import annotations

import re
import warnings
import zlib
from dataclasses import dataclass
from datetime import date
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from scipy import sparse
from sklearn.base import BaseEstimator, ClassifierMixin, TransformerMixin
from sklearn.feature_extraction.text import CountVectorizer, TfidfVectorizer
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import StratifiedKFold, cross_val_predict, train_test_split
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

# --------------------------------------------------------------------------- #
# Rutas
# --------------------------------------------------------------------------- #
# Se resuelven a partir de la ubicación de este archivo, no del directorio de
# trabajo: así funcionan igual desde notebooks/, desde notebooks/scratch/ o
# desde la raíz de tp2/.
RAIZ = Path(__file__).resolve().parents[1]

DIR_CRUDO = RAIZ / "data" / "raw"
DIR_SUBMISSIONS = RAIZ / "submissions"
DIR_MODELOS = RAIZ / "models"
REGISTRO = DIR_SUBMISSIONS / "registro.csv"

# --------------------------------------------------------------------------- #
# Constantes del problema
# --------------------------------------------------------------------------- #
SEMILLA = 13            # somos el grupo 13; una sola semilla para todo el TP2
TEXTO = "text"
OBJETIVO = "label"
COLUMNA_ID = "id"
METRICA = "f1_macro"    # métrica oficial de la competencia
TAMANIO_TEST_LOCAL = 0.20
N_FOLDS = 3             # 40.800 reseñas por fold de búsqueda: 3 alcanzan y es la mitad de lento que 5

CLASES = {0: "negativa", 1: "neutra", 2: "positiva"}

#: Nombres de modelo que espera el registro. Son los cinco que pide la consigna;
#: el cuadro del reporte se arma agrupando por esta columna.
MODELOS = ["bayes_naive", "random_forest", "xgboost", "red_neuronal", "ensamble"]

#: Columnas del registro de submissions. Orden fijo: el CSV se appendea desde
#: varias ramas y un orden estable hace que los conflictos de merge sean
#: triviales de resolver (siempre "quedarse con las dos líneas").
COLUMNAS_REGISTRO = [
    "fecha",
    "semana",
    "autor",
    "modelo",
    "representacion",
    "archivo",
    "f1_macro_test",
    "precision_macro_test",
    "recall_macro_test",
    "public_score",
    "private_score",
    "hiperparametros",
    "notas",
]

# GitHub avisa a partir de 50 MB y rechaza a partir de 100 MB.
MB_AVISO = 50
MB_LIMITE = 100

#: Stopwords base. Sólo artículos, preposiciones, pronombres y verbos auxiliares:
#: se dejan afuera a propósito las palabras que cargan sentimiento o lo invierten
#: ("no", "nunca", "nada", "pero", "muy", "bien", "mal"). La lista de stopwords
#: de nltk o de spaCy las incluye, y sacar "no" convierte "no funciona" en
#: "funciona". Es la lista que usó Rodrigo en su Random Forest de la semana 4.
STOPWORDS_ES = [
    "el", "la", "los", "las", "un", "una", "unos", "unas", "al", "del",
    "lo", "le", "les", "se", "me", "mi", "mis", "te", "tu", "tus", "su", "sus",
    "nos", "de", "en", "por", "para", "con", "sobre", "entre", "hacia", "desde",
    "que", "y", "e", "o", "u", "como", "cuando", "donde", "quien", "cual",
    "este", "esta", "estos", "estas", "ese", "esa", "esos", "esas", "aquel",
    "es", "son", "fue", "era", "ser", "estar", "he", "ha", "han", "habia",
    "yo", "ella", "ellos", "ellas", "eso", "esto",
]


@dataclass
class Split:
    """El train de desarrollo y el test local, siempre los mismos para todos."""

    X_train: pd.Series
    y_train: pd.Series
    X_test_local: pd.Series
    y_test_local: pd.Series

    def __repr__(self) -> str:
        return (
            f"Split(train={len(self.X_train)}, test_local={len(self.X_test_local)})"
        )


# --------------------------------------------------------------------------- #
# Carga y split
# --------------------------------------------------------------------------- #
def cargar_datos() -> tuple[pd.DataFrame, pd.DataFrame]:
    """Lee `train.csv` y `test.csv` tal como vienen de Kaggle."""
    return (
        pd.read_csv(DIR_CRUDO / "train.csv"),
        pd.read_csv(DIR_CRUDO / "test.csv"),
    )


def split_local(df_train: pd.DataFrame) -> Split:
    """Separa el 20 % de train como test local, estratificado y con semilla 13.

    Es el test local que pide la consigna: la búsqueda de hiperparámetros se hace
    sobre `X_train` y las métricas del reporte se miden sobre `X_test_local`.
    Que todos usen esta función es lo que hace comparables los números del
    cuadro de resultados.
    """
    X_train, X_test_local, y_train, y_test_local = train_test_split(
        df_train[TEXTO],
        df_train[OBJETIVO],
        test_size=TAMANIO_TEST_LOCAL,
        stratify=df_train[OBJETIVO],
        random_state=SEMILLA,
    )
    return Split(X_train, y_train, X_test_local, y_test_local)


def cv(n_folds: int = N_FOLDS) -> StratifiedKFold:
    """Los folds de la búsqueda de hiperparámetros, iguales para todos."""
    return StratifiedKFold(n_splits=n_folds, shuffle=True, random_state=SEMILLA)


# --------------------------------------------------------------------------- #
# Representaciones del texto
# --------------------------------------------------------------------------- #
def vectorizador(tipo: str, **kwargs):
    """Bag of words (`"bow"`) o TF-IDF (`"tfidf"`) con la configuración base.

    La base es la misma para las dos representaciones, así la comparación entre
    ellas mide la representación y no otras diferencias: minúsculas, sin tildes,
    `STOPWORDS_ES`, unigramas y bigramas, palabras que aparecen en al menos 3
    reseñas y un vocabulario de hasta 25.000 términos. Cualquier parámetro se
    pisa con `kwargs`, por ejemplo `vectorizador("bow", ngram_range=(1, 1))`.

    Va siempre dentro de un `Pipeline` junto al modelo: si se ajusta antes de
    partir en folds, el vocabulario ve los textos de validación y el F1 de la
    búsqueda sale optimista.
    """
    base = dict(
        lowercase=True,
        strip_accents="unicode",
        stop_words=STOPWORDS_ES,
        ngram_range=(1, 2),
        min_df=3,
        max_features=25_000,
    )
    if tipo == "bow":
        return CountVectorizer(**{**base, **kwargs})
    if tipo == "tfidf":
        return TfidfVectorizer(**{**base, "sublinear_tf": True, **kwargs})
    raise ValueError(
        f"tipo debe ser 'bow' o 'tfidf', no {tipo!r}. Para Word2Vec o FastText "
        "usá EmbeddingsPromedio; BETO se arma en la notebook."
    )


def tokenizar(texto: str) -> list[str]:
    """Las palabras de una reseña, con el mismo criterio que `vectorizador`.

    Minúsculas, sin tildes, sin `STOPWORDS_ES` y sólo tokens de 2 o más
    caracteres: lo que ve el bag of words en unigramas.
    """
    return _ANALIZADOR(texto)


_ANALIZADOR = CountVectorizer(
    lowercase=True, strip_accents="unicode", stop_words=STOPWORDS_ES
).build_analyzer()


def _hash_estable(texto: str) -> int:
    """Hash determinístico para gensim.

    gensim inicializa los vectores con `hash()` de Python, que cambia en cada
    proceso (PYTHONHASHSEED). Con este, la misma semilla da los mismos vectores.
    """
    return zlib.crc32(texto.encode("utf-8"))


class EmbeddingsPromedio(BaseEstimator, TransformerMixin):
    """Word2Vec o FastText entrenado sobre las reseñas; cada reseña es el promedio
    de los vectores de sus palabras.

    Es un transformer de sklearn, así que va dentro del `Pipeline` igual que
    `vectorizador`: los embeddings se entrenan dentro de cada fold y la búsqueda
    no ve los textos de validación. Los parámetros se buscan con el prefijo del
    paso, por ejemplo `"emb__tipo": ["word2vec", "fasttext"]`.

    - `word2vec`: un vector por palabra del vocabulario. Las palabras que no vio
      al entrenar (o que vio menos de `min_count` veces) se ignoran.
    - `fasttext`: arma cada vector a partir de pedazos de 3 a 6 letras, así que
      también da vector a palabras nuevas o mal escritas ("exelente").

    Se entrena con un solo hilo y `_hash_estable`, para que sea reproducible.
    """

    def __init__(
        self,
        tipo: str = "word2vec",
        dimension: int = 100,
        ventana: int = 5,
        min_count: int = 2,
        epocas: int = 10,
        buckets: int = 50_000,
        semilla: int = SEMILLA,
    ):
        self.tipo = tipo
        self.dimension = dimension
        self.ventana = ventana
        self.min_count = min_count
        self.epocas = epocas
        self.buckets = buckets
        self.semilla = semilla

    def fit(self, X, y=None):
        from gensim.models import FastText, Word2Vec  # sólo hace falta acá

        if self.tipo not in ("word2vec", "fasttext"):
            raise ValueError(f"tipo debe ser 'word2vec' o 'fasttext', no {self.tipo!r}")
        comunes = dict(
            sentences=[tokenizar(t) for t in X],
            vector_size=self.dimension,
            window=self.ventana,
            min_count=self.min_count,
            epochs=self.epocas,
            sg=1,                       # skip-gram: mejor que CBOW con corpus chicos
            workers=1,
            seed=self.semilla,
            hashfxn=_hash_estable,
        )
        if self.tipo == "fasttext":
            # 50.000 buckets en vez de los 2 millones por defecto: con 2 millones
            # el modelo guardado pesa cerca de 1 GB y no entra en GitHub.
            modelo = FastText(bucket=self.buckets, **comunes)
        else:
            modelo = Word2Vec(**comunes)
        # Sólo se guardan los vectores: lo que hace falta para transformar.
        self.vectores_ = modelo.wv
        return self

    def transform(self, X):
        salida = np.zeros((len(X), self.dimension), dtype=np.float32)
        for i, texto in enumerate(X):
            palabras = tokenizar(texto)
            if self.tipo == "word2vec":
                palabras = [p for p in palabras if p in self.vectores_.key_to_index]
            if palabras:
                salida[i] = self.vectores_[palabras].mean(axis=0)
        return salida


class RedMLP(BaseEstimator, ClassifierMixin):
    """Red neuronal densa (MLP) en PyTorch, con la interfaz de un clasificador de
    sklearn.

    Va en el `Pipeline` después de `vectorizador`, así se busca con
    `RandomizedSearchCV` y se guarda con `guardar_modelo` como cualquier otro.
    Los parámetros se buscan con el prefijo del paso, por ejemplo
    `"modelo__ocultas": [(256,), (512, 128)]`.

    - `ocultas`: neuronas de cada capa oculta, con ReLU y `dropout` después.
    - La pérdida es entropía cruzada con pesos `balanced` por clase, para que la
      neutra (la mitad de ejemplos) pese lo mismo que las otras dos en el F1 macro.
    - Entrena `epocas` pasadas con Adam; `peso_l2` es el weight decay.

    Recibe la matriz dispersa del vectorizador y la densifica de a un lote, así
    25.000 columnas no ocupan memoria de más. Necesita `torch`.
    """

    def __init__(
        self,
        ocultas: tuple = (256,),
        dropout: float = 0.3,
        tasa: float = 1e-3,
        peso_l2: float = 0.0,
        epocas: int = 5,
        lote: int = 256,
        semilla: int = SEMILLA,
    ):
        self.ocultas = ocultas
        self.dropout = dropout
        self.tasa = tasa
        self.peso_l2 = peso_l2
        self.epocas = epocas
        self.lote = lote
        self.semilla = semilla

    def fit(self, X, y):
        import torch  # sólo hace falta acá y en predict_proba
        from torch import nn

        torch.manual_seed(self.semilla)
        generador = np.random.default_rng(self.semilla)
        X = _a_csr(X)
        self.classes_, y = np.unique(np.asarray(y), return_inverse=True)

        capas, entrada = [], X.shape[1]
        for n in self.ocultas:
            capas += [nn.Linear(entrada, n), nn.ReLU(), nn.Dropout(self.dropout)]
            entrada = n
        capas.append(nn.Linear(entrada, len(self.classes_)))
        self.red_ = nn.Sequential(*capas)

        pesos = len(y) / (len(self.classes_) * np.bincount(y))
        perdida = nn.CrossEntropyLoss(weight=torch.tensor(pesos, dtype=torch.float32))
        optimizador = torch.optim.Adam(self.red_.parameters(), lr=self.tasa, weight_decay=self.peso_l2)
        y = torch.tensor(y)

        self.red_.train()
        for _ in range(self.epocas):
            orden = generador.permutation(X.shape[0])
            for inicio in range(0, len(orden), self.lote):
                filas = orden[inicio:inicio + self.lote]
                optimizador.zero_grad()
                perdida(self.red_(_lote_denso(X, filas)), y[filas]).backward()
                optimizador.step()
        self.red_.eval()
        return self

    def predict_proba(self, X):
        import torch

        X = _a_csr(X)
        with torch.no_grad():
            logits = [self.red_(_lote_denso(X, np.arange(i, min(i + 4096, X.shape[0]))))
                      for i in range(0, X.shape[0], 4096)]
        return torch.softmax(torch.cat(logits), dim=1).numpy()

    def predict(self, X):
        return self.classes_[self.predict_proba(X).argmax(axis=1)]


def _a_csr(X):
    return X.tocsr().astype(np.float32) if sparse.issparse(X) else sparse.csr_matrix(X, dtype=np.float32)


def _lote_denso(X, filas):
    import torch

    return torch.from_numpy(X[filas].toarray())


class Apilado(BaseEstimator, ClassifierMixin):
    """Ensamble por stacking: un meta-modelo aprende a combinar las probabilidades
    de varios modelos base.

    Hace lo mismo que `StackingClassifier` de sklearn, con una diferencia: a las
    bases de `balancear` les pasa pesos `balanced` por muestra
    (`modelo__sample_weight`), como cuando se entrenan solas. `StackingClassifier`
    le pasa los mismos pesos a todas las bases o a ninguna, y no todas los aceptan
    (`RedMLP` no).

    - `bases`: lista de `(nombre, pipeline)` sin entrenar; cada pipeline tiene que
      tener `predict_proba` y su modelo en el paso `"modelo"`.
    - `fit` calcula las probabilidades *out-of-fold* de cada base sobre `X` (así el
      meta-modelo no aprende de predicciones sobre datos que la base ya vio), las
      deja en `oof_`, entrena el meta-modelo y reentrena cada base con todo `X`.
    - `meta_` se puede reemplazar después del `fit` por otro meta-modelo ajustado
      sobre `oof_`, sin reentrenar las bases.
    """

    def __init__(self, bases, meta=None, balancear=(), cv=None):
        self.bases = bases
        self.meta = meta
        self.balancear = balancear
        self.cv = cv

    def fit(self, X, y):
        from sklearn.base import clone
        from sklearn.linear_model import LogisticRegression
        from sklearn.model_selection import cross_val_predict
        from sklearn.utils.class_weight import compute_sample_weight

        pesos = compute_sample_weight("balanced", y)
        oof, self.bases_ = [], []
        for nombre, base in self.bases:
            params = {"modelo__sample_weight": pesos} if nombre in self.balancear else {}
            oof.append(cross_val_predict(clone(base), X, y, cv=self.cv or cv(),
                                         method="predict_proba", params=params))
            self.bases_.append(clone(base).fit(X, y, **params))
        self.oof_ = np.hstack(oof)
        meta = self.meta if self.meta is not None else LogisticRegression(class_weight="balanced", max_iter=1000)
        self.meta_ = clone(meta).fit(self.oof_, y)
        self.classes_ = self.meta_.classes_
        return self

    def probas_bases(self, X):
        """Las probabilidades de cada base, una al lado de la otra: lo que ve el meta-modelo."""
        return np.hstack([b.predict_proba(X) for b in self.bases_])

    def predict_proba(self, X):
        return self.meta_.predict_proba(self.probas_bases(X))

    def predict(self, X):
        return self.meta_.predict(self.probas_bases(X))


_CONTRAST_RE = re.compile(
    r"\b(pero|aunque|sin embargo|no obstante|a pesar|eso sí|eso si|lástima|lastima|salvo|excepto|sino)\b",
    re.IGNORECASE,
)
_LUKEWARM_RE = re.compile(
    r"\b(regular|normal|aceptable|pasable|correcto|cumple|mediocre|básico|basico|justito|ni fu ni fa|esperaba más|esperaba mas|no está mal|no esta mal|calidad precio|por el precio|mitad)\b",
    re.IGNORECASE,
)
_STRONG_POS_RE = re.compile(
    r"\b(excelente|perfecto|perfecta|genial|increíble|increible|maravilloso|encanta|encantó|encanto|buenísimo|buenisimo|buenísima|buenisima|100%|recomendable|recomiendo|espectacular|inmejorable)\b",
    re.IGNORECASE,
)
_STRONG_NEG_RE = re.compile(
    r"\b(pésimo|pesimo|pésima|pesima|basura|estafa|engaño|engano|horrible|nefasto|inservible|malísimo|malisimo|roto|rota|defectuoso|devolver|devolución|devolucion|no compren|no lo recomiendo|no sirve|no funciona|fatal|decepción|decepcion)\b",
    re.IGNORECASE,
)
_NEGATION_RE = re.compile(
    r"\b(no|nunca|jamás|jamas|tampoco|ni|sin|nada)\b",
    re.IGNORECASE,
)


class LexicalAndOOFTransformer(BaseEstimator, TransformerMixin):
    """Extract 14 domain discourse/sentiment indicators and 9 out-of-fold Naive Bayes
    log-likelihood features across word BoW, word TF-IDF, and character subwords."""

    def __init__(self, include_oof: bool = True, semilla: int = SEMILLA):
        self.include_oof = include_oof
        self.semilla = semilla

    def _build_submodels(self) -> list[Pipeline]:
        return [
            Pipeline([
                ("v", CountVectorizer(
                    lowercase=True, strip_accents=None, stop_words=STOPWORDS_ES,
                    binary=True, ngram_range=(1, 3), min_df=2, max_features=60_000,
                )),
                ("nb", MultinomialNB(alpha=0.8, fit_prior=False)),
            ]),
            Pipeline([
                ("v", TfidfVectorizer(
                    lowercase=True, strip_accents=None, stop_words=STOPWORDS_ES,
                    sublinear_tf=True, ngram_range=(1, 3), min_df=3, max_features=50_000,
                )),
                ("nb", MultinomialNB(alpha=0.4, fit_prior=False)),
            ]),
            Pipeline([
                ("v", TfidfVectorizer(
                    lowercase=True, strip_accents=None, analyzer="char_wb",
                    sublinear_tf=True, ngram_range=(3, 5), min_df=5, max_features=60_000,
                )),
                ("nb", MultinomialNB(alpha=0.3, fit_prior=False)),
            ]),
        ]

    @staticmethod
    def _extract_lexical(X) -> np.ndarray:
        feats = np.zeros((len(X), 14), dtype=np.float32)
        for i, text in enumerate(X):
            n_chars = len(text)
            words = text.split()
            n_words = max(len(words), 1)
            n_pos = len(_STRONG_POS_RE.findall(text))
            n_neg = len(_STRONG_NEG_RE.findall(text))
            n_con = len(_CONTRAST_RE.findall(text))
            n_luk = len(_LUKEWARM_RE.findall(text))
            n_not = len(_NEGATION_RE.findall(text))
            feats[i, 0] = np.log1p(n_chars)
            feats[i, 1] = np.log1p(n_words)
            feats[i, 2] = n_chars / n_words
            feats[i, 3] = text.count("!")
            feats[i, 4] = text.count("?")
            feats[i, 5] = text.count("...")
            feats[i, 6] = sum(1 for c in text if c.isupper()) / max(n_chars, 1)
            feats[i, 7] = n_con
            feats[i, 8] = n_luk
            feats[i, 9] = n_pos
            feats[i, 10] = n_neg
            feats[i, 11] = n_not
            feats[i, 12] = n_pos - n_neg
            feats[i, 13] = float((n_pos > 0 and n_neg > 0) or (n_pos > 0 and n_con > 0))
        return feats

    def fit(self, X, y=None):
        if self.include_oof:
            if y is None:
                raise ValueError("LexicalAndOOFTransformer requires y when include_oof=True.")
            self.models_ = self._build_submodels()
            for model in self.models_:
                model.fit(X, y)
        return self

    def fit_transform(self, X, y=None):
        lex = self._extract_lexical(X)
        if not self.include_oof:
            return sparse.csr_matrix(lex)
        if y is None:
            raise ValueError("LexicalAndOOFTransformer requires y when include_oof=True.")
        self.models_ = self._build_submodels()
        inner_cv = StratifiedKFold(n_splits=N_FOLDS, shuffle=True, random_state=self.semilla)
        oof_blocks = []
        for model in self.models_:
            oof_p = cross_val_predict(
                model, X, y, cv=inner_cv, method="predict_log_proba", n_jobs=1
            )
            oof_blocks.append(oof_p)
            model.fit(X, y)
        oof = np.hstack(oof_blocks).astype(np.float32)
        return sparse.csr_matrix(np.hstack([lex, oof]))

    def transform(self, X):
        lex = self._extract_lexical(X)
        if not self.include_oof:
            return sparse.csr_matrix(lex)
        oof = np.hstack([m.predict_log_proba(X) for m in self.models_]).astype(np.float32)
        return sparse.csr_matrix(np.hstack([lex, oof]))


class MultiPoolEmbeddings(BaseEstimator, TransformerMixin):
    """Word2Vec or FastText embeddings pooled with [mean, max, min] plus 10 lexical/discourse features."""

    def __init__(
        self,
        tipo: str = "word2vec",
        dimension: int = 100,
        ventana: int = 7,
        min_count: int = 2,
        epocas: int = 12,
        buckets: int = 50_000,
        semilla: int = SEMILLA,
    ):
        self.tipo = tipo
        self.dimension = dimension
        self.ventana = ventana
        self.min_count = min_count
        self.epocas = epocas
        self.buckets = buckets
        self.semilla = semilla

    def fit(self, X, y=None):
        from gensim.models import FastText, Word2Vec

        if self.tipo not in ("word2vec", "fasttext"):
            raise ValueError(f"tipo must be 'word2vec' or 'fasttext', got {self.tipo!r}")
        common = dict(
            sentences=[tokenizar(t) for t in X],
            vector_size=self.dimension,
            window=self.ventana,
            min_count=self.min_count,
            epochs=self.epocas,
            sg=1,
            workers=1,
            seed=self.semilla,
            hashfxn=_hash_estable,
        )
        if self.tipo == "fasttext":
            model = FastText(bucket=self.buckets, **common)
        else:
            model = Word2Vec(**common)
        self.vectores_ = model.wv
        return self

    def transform(self, X):
        d = self.dimension
        out = np.zeros((len(X), d * 3 + 10), dtype=np.float32)
        for i, text in enumerate(X):
            words = tokenizar(text)
            valid = (
                [w for w in words if w in self.vectores_.key_to_index]
                if self.tipo == "word2vec"
                else words
            )
            if valid:
                vecs = self.vectores_[valid]
                out[i, :d] = vecs.mean(axis=0)
                out[i, d : 2 * d] = vecs.max(axis=0)
                out[i, 2 * d : 3 * d] = vecs.min(axis=0)
            n_chars = len(text)
            n_words = max(len(words), 1)
            out[i, 3 * d + 0] = np.log1p(n_chars)
            out[i, 3 * d + 1] = np.log1p(n_words)
            out[i, 3 * d + 2] = text.count("!")
            out[i, 3 * d + 3] = text.count("?")
            out[i, 3 * d + 4] = text.count("...")
            out[i, 3 * d + 5] = sum(1 for c in text if c.isupper()) / max(n_chars, 1)
            out[i, 3 * d + 6] = len(_CONTRAST_RE.findall(text))
            out[i, 3 * d + 7] = len(_LUKEWARM_RE.findall(text))
            out[i, 3 * d + 8] = len(valid) / n_words
            out[i, 3 * d + 9] = np.linalg.norm(out[i, :d])
        return out


# --------------------------------------------------------------------------- #
# Evaluación
# --------------------------------------------------------------------------- #
def f1_macro(y_true, y_pred) -> float:
    """La métrica de la competencia, para no equivocarse con el `average`."""
    return float(f1_score(y_true, y_pred, average="macro"))


def evaluar(y_true, y_pred, verboso: bool = True) -> dict:
    """Las métricas del cuadro del reporte sobre el test local.

    Devuelve F1, precisión y recall macro (lo que pide la plantilla) y el F1 de
    cada clase. El F1 por clase importa porque la neutra es el 20 % de los datos
    y pesa un tercio del F1 macro: un modelo que la ignora pierde mucho puntaje
    aunque acierte casi todas las demás.
    """
    salida = {
        "f1_macro": f1_macro(y_true, y_pred),
        "precision_macro": float(precision_score(y_true, y_pred, average="macro")),
        "recall_macro": float(recall_score(y_true, y_pred, average="macro")),
    }
    por_clase = f1_score(y_true, y_pred, average=None, labels=list(CLASES))
    for clase, valor in zip(CLASES.values(), por_clase):
        salida[f"f1_{clase}"] = float(valor)

    if verboso:
        print(f"F1 macro:        {salida['f1_macro']:.5f}")
        print(f"Precision macro: {salida['precision_macro']:.5f}")
        print(f"Recall macro:    {salida['recall_macro']:.5f}")
        print(
            "F1 por clase:    "
            + "  ".join(f"{c} {salida[f'f1_{c}']:.3f}" for c in CLASES.values())
        )
        print()
        print(
            classification_report(
                y_true, y_pred, labels=list(CLASES),
                target_names=list(CLASES.values()), digits=4,
            )
        )
        matriz = pd.DataFrame(
            confusion_matrix(y_true, y_pred, labels=list(CLASES)),
            index=[f"real {c}" for c in CLASES.values()],
            columns=[f"pred {c}" for c in CLASES.values()],
        )
        print(matriz)

    return salida


# --------------------------------------------------------------------------- #
# Submission y registro
# --------------------------------------------------------------------------- #
def _ids_kaggle() -> pd.Series:
    """Los 8.500 ids del sample_submission, en el orden que espera Kaggle."""
    return pd.read_csv(DIR_CRUDO / "sample_submission.csv", usecols=[COLUMNA_ID])[COLUMNA_ID]


def _validar_predicciones(y_pred, ids: pd.Series) -> np.ndarray:
    """Chequea que las predicciones sean subibles ANTES de escribir el archivo."""
    y_pred = np.asarray(y_pred)
    if y_pred.ndim == 2:
        raise ValueError(
            f"Las predicciones tienen forma {y_pred.shape}: parecen probabilidades. "
            "Pasá la clase: y_proba.argmax(axis=1)."
        )
    y_pred = y_pred.ravel()

    if len(y_pred) != len(ids):
        raise ValueError(
            f"Kaggle espera {len(ids)} predicciones y le estás pasando {len(y_pred)}. "
            "Casi seguro predijiste sobre el test local en vez de sobre test.csv."
        )

    valores = set(np.unique(y_pred).tolist())
    if not valores <= set(CLASES):
        raise ValueError(
            f"Las predicciones tienen que ser 0, 1 o 2 y encontré {sorted(valores)[:5]}."
        )

    return y_pred.astype(int)


def _validar_nombres(modelo: str, autor: str) -> None:
    if modelo not in MODELOS:
        warnings.warn(
            f"modelo={modelo!r} no es ninguno de {MODELOS}. Va a quedar aparte en "
            "el cuadro del reporte; si es uno de los cinco, usá ese nombre.",
            stacklevel=3,
        )
    if autor != autor.lower() or not autor.isascii():
        raise ValueError(f"autor va en minúsculas y sin tilde: {autor!r}")


def _nombre_archivo(semana: int, modelo: str, representacion: str, autor: str, etiqueta: str) -> str:
    partes = [f"s{int(semana):02d}", modelo, representacion, autor]
    if etiqueta:
        partes.append(etiqueta)
    return "_".join(partes)


def guardar_submission(
    y_pred,
    *,
    modelo: str,
    representacion: str,
    autor: str,
    semana: int,
    metricas: dict | None = None,
    hiperparametros: str = "",
    notas: str = "",
    etiqueta: str = "",
    sobrescribir: bool = False,
) -> Path:
    """Valida las predicciones, escribe el CSV para Kaggle y registra la fila.

    El archivo queda en `submissions/sNN_modelo_representacion_autor.csv` con el
    formato exacto de la competencia: encabezado `id,label` y los 8.500 ids del
    sample_submission en su orden.

    `public_score` y `private_score` quedan vacíos a propósito: se completan a
    mano en `submissions/registro.csv` después de subir el archivo a Kaggle.

    Parámetros
    ----------
    y_pred : predicciones sobre test.csv (0, 1 o 2), alineadas fila a fila.
    modelo : uno de `MODELOS` ('bayes_naive', 'random_forest', ...).
    representacion : 'bow', 'tfidf', 'word2vec', 'fasttext', 'beto', ...
    autor  : quién lo entrenó, en minúsculas y sin tilde ('tomas', 'nicolas').
    semana : semana del TP (ver docs/competencia-kaggle.md).
    metricas : lo que devuelve `evaluar()` sobre el test local.
    etiqueta : sufijo opcional, para varios intentos del mismo modelo en la semana.
    """
    _validar_nombres(modelo, autor)
    ids = _ids_kaggle()
    y_pred = _validar_predicciones(y_pred, ids)

    nombre = _nombre_archivo(semana, modelo, representacion, autor, etiqueta) + ".csv"
    destino = DIR_SUBMISSIONS / nombre
    if destino.exists() and not sobrescribir:
        raise FileExistsError(
            f"Ya existe {destino.name}. Pasá etiqueta='...' para distinguir este "
            "intento, o sobrescribir=True si querés pisarlo."
        )

    DIR_SUBMISSIONS.mkdir(parents=True, exist_ok=True)
    pd.DataFrame({COLUMNA_ID: ids, OBJETIVO: y_pred}).to_csv(destino, index=False)

    metricas = metricas or {}
    _registrar(
        {
            "fecha": date.today().isoformat(),
            "semana": int(semana),
            "autor": autor,
            "modelo": modelo,
            "representacion": representacion,
            "archivo": nombre,
            "f1_macro_test": _redondear(metricas.get("f1_macro")),
            "precision_macro_test": _redondear(metricas.get("precision_macro")),
            "recall_macro_test": _redondear(metricas.get("recall_macro")),
            "public_score": "",
            "private_score": "",
            "hiperparametros": hiperparametros,
            "notas": notas,
        }
    )

    reparto = "  ".join(
        f"{c} {(y_pred == k).mean() * 100:.1f}%" for k, c in CLASES.items()
    )
    print(f"OK  submissions/{nombre}")
    print(f"    {len(y_pred)} filas · {reparto}")
    print(
        "    registrada en submissions/registro.csv: completá public_score "
        "después de subirla a Kaggle"
    )
    return destino


def _redondear(valor) -> float | str:
    return "" if valor is None else round(float(valor), 5)


def _registrar(fila: dict) -> None:
    """Appendea una fila al registro, creando el CSV si es la primera."""
    REGISTRO.parent.mkdir(parents=True, exist_ok=True)
    nueva = pd.DataFrame([fila], columns=COLUMNAS_REGISTRO)
    encabezado = not REGISTRO.exists()
    nueva.to_csv(REGISTRO, mode="a", header=encabezado, index=False)


def leer_registro() -> pd.DataFrame:
    """El registro de submissions como DataFrame, para armar el cuadro del reporte."""
    if not REGISTRO.exists():
        return pd.DataFrame(columns=COLUMNAS_REGISTRO)
    return pd.read_csv(REGISTRO)


# --------------------------------------------------------------------------- #
# Modelos
# --------------------------------------------------------------------------- #
# XGBoost guarda dentro del pickle el estado de su generador aleatorio
# (`rng_state`, 624-625 números). En Windows lo escribe en hexadecimal y en
# macOS/Linux en decimal, y Windows no puede leer el decimal: un modelo guardado
# en Mac falla en Windows con "XGBoostError: input stream corrupted". Ese estado
# sólo se usa para seguir entrenando, no para predecir. Al guardar se reemplaza
# por números del 0 al 9, que se leen igual en los dos formatos.
_CLAVE_RNG = b"L" + (9).to_bytes(8, "big") + b"rng_state"
_RNG_PORTABLE = " ".join(["5"] * 624 + ["0"]).encode()


def _rng_portable(buffer) -> bytearray:
    """Reemplaza el rng_state de un Booster serializado (UBJSON) por uno portable."""
    datos = bytes(buffer)
    i = datos.find(_CLAVE_RNG)
    if i < 0:
        return bytearray(datos)
    p = i + len(_CLAVE_RNG)                      # valor: b"S" b"L" <int64 largo> <texto>
    if datos[p:p + 2] != b"SL":
        return bytearray(datos)
    largo = int.from_bytes(datos[p + 2:p + 10], "big")
    nuevo = b"SL" + len(_RNG_PORTABLE).to_bytes(8, "big") + _RNG_PORTABLE
    return bytearray(datos[:p] + nuevo + datos[p + 10 + largo:])


class _XGBoostPortable:
    """Mientras está activo, los Booster de XGBoost se guardan y se cargan con rng_state portable."""

    def __enter__(self):
        try:
            from xgboost.core import Booster
        except ImportError:
            self._booster = None
            return self
        self._booster = Booster
        self._get, self._set = Booster.__getstate__, Booster.__setstate__
        get_original, set_original = self._get, self._set

        def getstate(booster):
            estado = get_original(booster)
            if estado.get("handle") is not None:
                estado["handle"] = _rng_portable(estado["handle"])
            return estado

        def setstate(booster, estado):
            if estado.get("handle") is not None:
                estado = {**estado, "handle": _rng_portable(estado["handle"])}
            set_original(booster, estado)

        Booster.__getstate__, Booster.__setstate__ = getstate, setstate
        return self

    def __exit__(self, *_):
        if self._booster is not None:
            self._booster.__getstate__, self._booster.__setstate__ = self._get, self._set


def cargar_modelo(ruta):
    """`joblib.load` que además abre en Windows los XGBoost guardados en macOS/Linux."""
    with _XGBoostPortable():
        return joblib.load(ruta)


def guardar_modelo(
    estimador,
    *,
    modelo: str,
    representacion: str,
    autor: str,
    semana: int,
    etiqueta: str = "",
) -> Path:
    """Persiste el modelo entrenado en models/ (la consigna lo pide).

    Guardá el `Pipeline` completo (vectorizador + modelo), no sólo el
    clasificador: sin el vectorizador, el modelo no se puede usar sobre texto.
    """
    _validar_nombres(modelo, autor)
    DIR_MODELOS.mkdir(parents=True, exist_ok=True)
    nombre = "tp2_" + _nombre_archivo(semana, modelo, representacion, autor, etiqueta) + ".joblib"
    destino = DIR_MODELOS / nombre
    with _XGBoostPortable():   # que cargue en Windows, macOS y Linux (ver _rng_portable)
        joblib.dump(estimador, destino, compress=3)

    mb = destino.stat().st_size / 1024 / 1024
    print(f"OK  models/{nombre} ({mb:.1f} MB)")
    if mb > MB_LIMITE:
        print(
            "    OJO: GitHub rechaza archivos de más de 100 MB. No lo commitees "
            "así: hablalo con el grupo (ver models/README.md)."
        )
    elif mb > MB_AVISO:
        print("    Pesa más de 50 MB: GitHub lo acepta, pero avisa.")
    return destino
