# Código compartido

Funciones que se repiten entre notebooks. **Todo el análisis vive en las
notebooks**; acá solo lo reutilizable y mecánico.

Esa división no es estética: la cátedra pide toda decisión justificada en celdas
markdown. Si el razonamiento se esconde en un `.py`, no lo ven.

| Módulo | Para qué |
|---|---|
| [`ej3.py`](ej3.py) | Plomería de la competencia de Kaggle: rutas, lista de columnas, F1 macro, formato de submission |

## Cómo importarlo

Desde cualquier notebook del repo, sin importar en qué carpeta esté:

```python
import sys
from pathlib import Path

RAIZ = next(p for p in [Path.cwd(), *Path.cwd().parents] if (p / "src" / "ej3.py").exists())
sys.path.insert(0, str(RAIZ))

from src import ej3
```

## `ej3.py`

| Función | Qué hace |
|---|---|
| `cargar_datos()` | Lee los datasets con feature engineering de `data/processed/ej3/` |
| `separar_features(train, test)` | Arma X/y aplicando la misma lista de columnas a las dos tablas |
| `preprocesador(datos, tipo)` | `ColumnTransformer` ordinal (árboles) u onehot (lineales/distancia) |
| `armar_pipeline(datos, modelo, tipo)` | Preprocesador + estimador |
| `evaluar_cv(pipeline, datos)` | 5-fold estratificado con F1 macro |
| `f1_macro(y_true, y_pred)` | La métrica oficial, con el `average` correcto |
| `guardar_submission(y_pred, ...)` | Valida, escribe el CSV y appendea al registro |
| `guardar_modelo(pipeline, ...)` | `joblib.dump` en `models/ej3/` |
| `leer_registro()` | El registro de submissions como DataFrame |

Constantes: `SEMILLA` (13), `METRICA` (`"f1_macro"`), `COLUMNAS_EXCLUIDAS`.

`COLUMNAS_EXCLUIDAS` saca **sólo lo que no puede entrar**: el `id`, el target y
las dos columnas que filtran el resultado. Las otras 47 entran todas — excluir
`country`, `agent` y las fechas costaba un punto de F1 macro, y el motivo está
medido y explicado en el propio `ej3.py`.

Para probar otra combinación sin afectar a nadie:

```python
datos = ej3.separar_features(df_train, df_test, excluir=[...])
```

Si mejora, se cambia la constante y vale para todo el grupo. Avisalo en el PR:
cambia los números de todos.
