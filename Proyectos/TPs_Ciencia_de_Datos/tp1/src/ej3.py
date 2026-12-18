"""Plomería compartida del EJ3 — competencia de Kaggle.

Este módulo NO contiene análisis ni decisiones de modelado: solo las partes
mecánicas que, si cada integrante las reescribe en su notebook, terminan
divergiendo (rutas, lista de columnas, métrica, formato del archivo de envío).

El análisis, la justificación de las features y las conclusiones van en celdas
markdown de la notebook, que es donde la cátedra los busca.

Uso desde cualquier notebook del repo:

    import sys
    from pathlib import Path
    RAIZ = next(p for p in [Path.cwd(), *Path.cwd().parents] if (p / "src" / "ej3.py").exists())
    sys.path.insert(0, str(RAIZ))
    from src import ej3
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.metrics import f1_score
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder, StandardScaler

# --------------------------------------------------------------------------- #
# Rutas
# --------------------------------------------------------------------------- #
# Se resuelven a partir de la ubicación de este archivo, no del directorio de
# trabajo: así funcionan igual desde notebooks/, desde notebooks/scratch/ o
# desde la raíz del repo.
RAIZ = Path(__file__).resolve().parents[1]

DIR_PROCESADO = RAIZ / "data" / "processed" / "ej3"
DIR_CRUDO = RAIZ / "data" / "raw" / "ej3_kaggle"
DIR_SUBMISSIONS = RAIZ / "submissions" / "ej3"
DIR_MODELOS = RAIZ / "models" / "ej3"
REGISTRO = RAIZ / "submissions" / "registro.csv"

# --------------------------------------------------------------------------- #
# Constantes del problema
# --------------------------------------------------------------------------- #
SEMILLA = 13           # somos el grupo 13; una sola semilla para todo el EJ3
OBJETIVO = "is_canceled"
COLUMNA_ID = "id"
METRICA = "f1_macro"   # métrica oficial de la competencia (pestaña Evaluation)
N_FOLDS = 5

#: Columnas que por defecto NO entran como features.
#:
#: Se excluye únicamente lo que no puede entrar: el id, el target y las dos
#: columnas que filtran el resultado. Todo lo demás queda como feature.
#:
#: Es un default, no un dogma: `separar_features(excluir=[...])` lo pisa.
COLUMNAS_EXCLUIDAS = [
    COLUMNA_ID,                     # identificador, no aporta señal
    OBJETIVO,                       # es el target
    "reservation_status",           # fuga de información: codifica el target
    "reservation_status_date",      # ídem
]
# Las dos columnas de reservation_status no están en el dataset procesado (la
# cátedra ya las sacó del CSV crudo). Se dejan igual, por si alguien reconstruye
# el dataset desde otra fuente: excluir una columna que no existe no molesta,
# olvidarse de excluirla arruina el modelo sin que se note.

# Sobre las columnas que NO se excluyen, porque la pregunta va a volver:
#
# Una versión anterior de esta lista también sacaba country, agent, company y
# las cuatro columnas de arrival_date. Medido con árbol de decisión
# (max_depth=16), CV 5-fold, F1 macro:
#
#     40 features (aquella lista)      0.84095
#     47 features (esta lista)         0.85085
#
# El punto de diferencia se sostiene con onehot (0.84347 -> 0.85482) y con
# Random Forest (0.87386 -> 0.88443), así que no es ruido de un modelo.
#
# Casi toda la diferencia viene de `arrival_date_year` (-0.0096 al sacarla). El
# motivo por el que se excluía era "test cubre el mismo rango que train: no
# generaliza", y ese razonamiento es de un split temporal (entrenar en el pasado
# y predecir el futuro). La cátedra partió al azar: train y test comparten las
# mismas 115 combinaciones año-semana, en las mismas proporciones, y no hay
# ninguna semana de test que no esté en train. Con ese split el año es una
# feature legítima, y las tasas de cancelación por año difieren (49,6 % en 2015,
# 48,7 % en 2016, 51,9 % en 2017).
#
# country, agent, company y arrival_date_month aportan cada una menos de 0.0006,
# o sea nada distinguible del ruido. Se dejan igual porque no cuestan: la
# codificación ocurre dentro del pipeline y no toca el disco.

COLUMNAS_SUBMISSION = [COLUMNA_ID, OBJETIVO]

#: Columnas del registro de submissions. Orden fijo: el CSV se appendea desde
#: varias ramas y un orden estable hace que los conflictos de merge sean
#: triviales de resolver (siempre "quedarse con las dos líneas").
COLUMNAS_REGISTRO = [
    "fecha",
    "semana",
    "autor",
    "modelo",
    "archivo",
    "f1_macro_cv",
    "f1_macro_cv_desvio",
    "public_score",
    "private_score",
    "hiperparametros",
    "notas",
]


@dataclass
class Datos:
    """Lo que devuelve `separar_features`, ya listo para entrenar."""

    X: pd.DataFrame
    y: pd.Series
    X_test: pd.DataFrame
    cols_cat: list[str] = field(default_factory=list)
    cols_num: list[str] = field(default_factory=list)

    def __repr__(self) -> str:
        return (
            f"Datos(train={self.X.shape}, test={self.X_test.shape}, "
            f"{len(self.cols_num)} numéricas, {len(self.cols_cat)} categóricas)"
        )


# --------------------------------------------------------------------------- #
# Carga
# --------------------------------------------------------------------------- #
def cargar_datos() -> tuple[pd.DataFrame, pd.DataFrame]:
    """Lee los datasets con feature engineering que produce la Parte 1 del EJ3.

    Los genera la sección 1.5 de `TA047R_TP1_GRUPO13_ENTREGA_EJ3.ipynb`. Si no
    existen, hay que correr esa notebook primero.
    """
    train_path = DIR_PROCESADO / "hotels_train_fe.csv"
    test_path = DIR_PROCESADO / "hotels_test_fe.csv"

    for p in (train_path, test_path):
        if not p.exists():
            raise FileNotFoundError(
                f"Falta {p.relative_to(RAIZ)}. Corré la sección 1.5 de la notebook "
                "de entrega del EJ3 para generar los datasets procesados."
            )

    return pd.read_csv(train_path), pd.read_csv(test_path)


def separar_features(
    df_train: pd.DataFrame,
    df_test: pd.DataFrame,
    excluir: list[str] | None = None,
) -> Datos:
    """Arma X/y a partir de train y test aplicando la misma lista de columnas.

    Que las dos tablas pasen por acá es lo que garantiza que train y test tengan
    exactamente las mismas features en el mismo orden, que es el bug más común y
    más silencioso de una competencia.
    """
    excluir = list(COLUMNAS_EXCLUIDAS if excluir is None else excluir)

    cols_features = [c for c in df_train.columns if c not in excluir]
    faltantes = [c for c in cols_features if c not in df_test.columns]
    if faltantes:
        raise ValueError(f"Estas features no existen en test: {faltantes}")

    X = df_train[cols_features].copy()
    cols_cat = X.select_dtypes(include=["object", "string", "category"]).columns.tolist()
    cols_num = [c for c in cols_features if c not in cols_cat]

    return Datos(
        X=X,
        y=df_train[OBJETIVO].copy(),
        X_test=df_test[cols_features].copy(),
        cols_cat=cols_cat,
        cols_num=cols_num,
    )


# --------------------------------------------------------------------------- #
# Preprocesamiento
# --------------------------------------------------------------------------- #
def preprocesador(datos: Datos, tipo: str = "ordinal") -> ColumnTransformer:
    """Devuelve el ColumnTransformer que corresponde a la familia del modelo.

    tipo="ordinal": codifica cada categoría como un entero y deja las numéricas
        como están. Es lo que corresponde a modelos de árbol (Árbol, Random
        Forest, XGBoost), que parten por umbrales y no les molesta que el entero
        no tenga un orden real.

    tipo="onehot": una columna binaria por categoría y estandariza las
        numéricas. Necesario para modelos lineales y basados en distancia
        (Regresión Logística, KNN, SVM), que sí interpretan la magnitud.

    En los dos casos, las categorías que aparecen sólo en test se manejan sin
    romper, que no es un caso hipotético: `country` tiene 12 categorías que no
    están en train. Con "ordinal" caen en -1 y con "onehot" quedan en todo ceros.
    """
    if tipo == "ordinal":
        codificador = OrdinalEncoder(
            handle_unknown="use_encoded_value", unknown_value=-1
        )
        transformador_num = "passthrough"
    elif tipo == "onehot":
        codificador = OneHotEncoder(handle_unknown="ignore", sparse_output=False)
        transformador_num = StandardScaler()
    else:
        raise ValueError(f"tipo debe ser 'ordinal' u 'onehot', no {tipo!r}")

    return ColumnTransformer(
        [
            ("cat", codificador, datos.cols_cat),
            ("num", transformador_num, datos.cols_num),
        ],
        remainder="drop",
    )


def armar_pipeline(datos: Datos, modelo, tipo: str = "ordinal") -> Pipeline:
    """Pega el preprocesador con el estimador.

    Usar siempre el Pipeline y nunca transformar a mano: si se codifica antes de
    partir en folds, el encoder ve datos de validación y el F1 de la CV sale
    optimista. El Pipeline lo hace dentro de cada fold.
    """
    return Pipeline([("prep", preprocesador(datos, tipo)), ("modelo", modelo)])


# --------------------------------------------------------------------------- #
# Evaluación
# --------------------------------------------------------------------------- #
def evaluar_cv(
    pipeline,
    datos: Datos,
    n_folds: int = N_FOLDS,
    verboso: bool = True,
) -> dict:
    """Validación cruzada estratificada con la métrica oficial (F1 macro).

    Devuelve un dict con la media, el desvío y el F1 de cada fold. La media es el
    número que va al registro de submissions y a la tabla del reporte.
    """
    cv = StratifiedKFold(n_splits=n_folds, shuffle=True, random_state=SEMILLA)
    resultado = cross_validate(
        pipeline, datos.X, datos.y, cv=cv, scoring=METRICA, n_jobs=-1
    )
    folds = resultado["test_score"]
    salida = {
        "f1_macro_cv": float(folds.mean()),
        "f1_macro_cv_desvio": float(folds.std()),
        "folds": [float(f) for f in folds],
    }

    if verboso:
        print(
            f"F1 macro ({n_folds}-fold): {salida['f1_macro_cv']:.5f} "
            f"± {salida['f1_macro_cv_desvio']:.5f}"
        )
        print("  por fold: " + "  ".join(f"{f:.5f}" for f in folds))

    return salida


def f1_macro(y_true, y_pred) -> float:
    """La métrica de la competencia, para no equivocarse con el `average`."""
    return float(f1_score(y_true, y_pred, average="macro"))


# --------------------------------------------------------------------------- #
# Submission
# --------------------------------------------------------------------------- #
def _ids_kaggle() -> pd.Series:
    """Los 26.535 ids del sample_submission, en el orden que espera Kaggle."""
    return pd.read_csv(DIR_CRUDO / "sample_submission.csv", usecols=[COLUMNA_ID])[COLUMNA_ID]


def _validar_predicciones(y_pred, ids: pd.Series) -> np.ndarray:
    """Chequea que las predicciones sean subibles ANTES de escribir el archivo."""
    y_pred = np.asarray(y_pred).ravel()

    if len(y_pred) != len(ids):
        raise ValueError(
            f"Kaggle espera {len(ids)} predicciones y le estás pasando {len(y_pred)}. "
            "Casi seguro predijiste sobre X en vez de sobre X_test."
        )

    valores = set(np.unique(y_pred).tolist())
    if not valores <= {0, 1}:
        raise ValueError(
            f"Las predicciones tienen que ser 0 o 1 y encontré {sorted(valores)[:5]}. "
            "Si tu modelo devuelve probabilidades, umbralizá antes: "
            "(proba >= 0.5).astype(int)."
        )

    return y_pred.astype(int)


def guardar_submission(
    y_pred,
    *,
    modelo: str,
    autor: str,
    semana: int,
    hiperparametros: str = "",
    notas: str = "",
    f1_macro_cv: float | None = None,
    f1_macro_cv_desvio: float | None = None,
    etiqueta: str = "",
    sobrescribir: bool = False,
) -> Path:
    """Valida las predicciones, escribe el CSV para Kaggle y registra la fila.

    El archivo queda en `submissions/ej3/sNN_modelo_autor.csv` con el formato
    exacto que pide la competencia: encabezado `id,is_canceled` y los 26.535 ids
    del sample_submission en el mismo orden.

    `public_score` y `private_score` quedan vacíos a propósito: se completan a
    mano en `submissions/registro.csv` después de subir el archivo a Kaggle.

    Parámetros
    ----------
    y_pred : predicciones sobre X_test, alineadas fila a fila.
    modelo : nombre corto en snake_case ('arbol_decision', 'random_forest', 'xgboost').
    autor  : quién lo entrenó, en minúsculas y sin tilde ('nicolas', 'rodrigo').
    semana : número de semana de la competencia (ver docs/EJ3-competencia-kaggle.md).
    etiqueta : sufijo opcional, para varios intentos del mismo modelo en la semana.
    """
    ids = _ids_kaggle()
    y_pred = _validar_predicciones(y_pred, ids)

    submission = pd.DataFrame({COLUMNA_ID: ids, OBJETIVO: y_pred})[COLUMNAS_SUBMISSION]

    partes = [f"s{int(semana):02d}", modelo, autor]
    if etiqueta:
        partes.append(etiqueta)
    nombre = "_".join(partes) + ".csv"

    DIR_SUBMISSIONS.mkdir(parents=True, exist_ok=True)
    destino = DIR_SUBMISSIONS / nombre
    if destino.exists() and not sobrescribir:
        raise FileExistsError(
            f"Ya existe {destino.relative_to(RAIZ)}. Pasá etiqueta='...' para "
            "distinguir este intento, o sobrescribir=True si querés pisarlo."
        )

    submission.to_csv(destino, index=False)

    _registrar(
        {
            "fecha": date.today().isoformat(),
            "semana": int(semana),
            "autor": autor,
            "modelo": modelo,
            "archivo": nombre,
            "f1_macro_cv": "" if f1_macro_cv is None else round(f1_macro_cv, 5),
            "f1_macro_cv_desvio": (
                "" if f1_macro_cv_desvio is None else round(f1_macro_cv_desvio, 5)
            ),
            "public_score": "",
            "private_score": "",
            "hiperparametros": hiperparametros,
            "notas": notas,
        }
    )

    print(f"OK  {destino.relative_to(RAIZ)}")
    print(f"    {len(submission)} filas · {y_pred.mean() * 100:.1f}% predichas como canceladas")
    print(
        f"    registrada en {REGISTRO.relative_to(RAIZ)} — completá "
        "public_score/private_score después de subirla a Kaggle"
    )
    return destino


def _registrar(fila: dict) -> None:
    """Appendea una fila al registro, creando el CSV si es la primera."""
    REGISTRO.parent.mkdir(parents=True, exist_ok=True)
    nueva = pd.DataFrame([fila], columns=COLUMNAS_REGISTRO)
    encabezado = not REGISTRO.exists()
    nueva.to_csv(REGISTRO, mode="a", header=encabezado, index=False)


def leer_registro() -> pd.DataFrame:
    """El registro de submissions como DataFrame, para armar la tabla del reporte."""
    if not REGISTRO.exists():
        return pd.DataFrame(columns=COLUMNAS_REGISTRO)
    return pd.read_csv(REGISTRO)


# --------------------------------------------------------------------------- #
# Modelos
# --------------------------------------------------------------------------- #
def guardar_modelo(estimador, *, modelo: str, autor: str, semana: int) -> Path:
    """Persiste el estimador entrenado en models/ej3/ (la consigna lo pide)."""
    DIR_MODELOS.mkdir(parents=True, exist_ok=True)
    destino = DIR_MODELOS / f"ej3_{modelo}_{autor}_s{int(semana):02d}.joblib"
    joblib.dump(estimador, destino, compress=3)

    mb = destino.stat().st_size / 1024 / 1024
    print(f"OK  {destino.relative_to(RAIZ)} ({mb:.1f} MB)")
    if mb > 100:
        print(
            "    OJO: GitHub rechaza archivos de más de 100 MB. Guardá sólo los "
            "hiperparámetros y dejá la celda que lo reentrena."
        )
    return destino
