# TPs Ciencia de Datos

Trabajos prácticos de **Ciencia de Datos** (TA047, FIUBA, 2.º cuatrimestre 2026), Grupo 13.

| | Trabajo práctico | Datos | Técnicas |
| --- | --- | --- | --- |
| **[TP1](tp1/)** | Análisis exploratorio, regresión y competencia de Kaggle | LEGO (Rebrickable), Airbnb Valencia, reservas de hotel | EDA, K-Means, regresión lineal, Random Forest, XGBoost, *voting* y *stacking* |
| **[TP2](tp2/)** | Clasificación de sentimiento en reseñas de Amazon en español | Reseñas de Amazon (competencia de Kaggle) | BoW, TF-IDF, Word2Vec, FastText, Bayes Naïve, Random Forest, XGBoost, redes neuronales, BETO y ensambles |

---

## Integrantes

**TP1 y TP2**

Facundo Lucas Rossi - 112516  
Rodrigo Vargas - 97076  
Nicolás Agustín Rossi - 111706  
Tomas Goncalves Rei - 111405  

En el TP1 también participó Lucas Ruiz Abelleira - 109674.

---

## TP1: análisis exploratorio, regresión y competencia de Kaggle

Tres ejercicios, cada uno con su notebook de entrega en [`tp1/notebooks/`](tp1/notebooks/) y resumidos en el [reporte](tp1/reports/TA047R_TP1_GRUPO13_REPORTE.pdf).

- **EJ1, agrupamiento (LEGO):** se integraron 7 archivos de Rebrickable en un dataset analítico de 19.780 sets y se los agrupó con K-Means en 4 perfiles (silhouette 0,685).
- **EJ2, regresión (Airbnb Valencia):** predicción del precio por noche. La regresión lineal llega a un R² de 0,460 en test y el Random Forest, el modelo elegido, a 0,758 (MAE de 47 € por noche).
- **EJ3, competencia de Kaggle (cancelaciones de reservas de hotel):** árbol de decisión, Random Forest, XGBoost, *voting* y *stacking*, con F1 macro como métrica. Mejor puntaje del grupo: 0,88946 en el tablero público, con un *voting*.

## TP2: sentimiento en reseñas de Amazon

Clasificar 59.500 reseñas de Amazon en español como **negativa, neutra o positiva**, en una competencia de Kaggle con F1 macro como métrica. Todo está en la [notebook de entrega](tp2/notebooks/TA047R_TP2_GRUPO13_CHPX_ENTREGA.ipynb) y en el [reporte](tp2/reports/TA047R_TP2_GRUPO13_REPORTE.pdf).

- Se compararon seis representaciones del texto: bag of words, TF-IDF, n-gramas de caracteres, embeddings Word2Vec y FastText, variables léxicas y BETO.
- Se entrenaron las cinco familias pedidas (Bayes Naïve, Random Forest, XGBoost, red neuronal y ensamble), con 34 submissions a Kaggle entre los cuatro integrantes.
- **Mejor predictor:** un *voting* ponderado de dos BETO (cased y uncased), una red MLP y XGBoost, elegido por su F1 en el test local (0,727). Obtuvo 0,7318 en el tablero público y 0,7265 en el privado, el mejor de las 34 submissions del grupo.
- Ningún modelo clásico superó el mínimo de la cátedra (0,702): hicieron falta *transformers*.

---

## Estructura

```
tp1/
├── notebooks/     una notebook de entrega por ejercicio, ejecutada
├── reports/       reporte en PDF y sus figuras
├── src/           funciones compartidas entre notebooks (ej3.py)
├── submissions/   registro.csv: cada submission a Kaggle con su puntaje
└── requirements.txt
tp2/
├── notebooks/     la notebook de entrega, ejecutada
├── reports/       reporte en PDF, figuras y cuadro de resultados
├── src/           funciones compartidas (tp2.py): split, vectorizadores, embeddings, red MLP, stacking
├── submissions/   registro.csv: las 34 submissions con sus puntajes
└── requirements.txt
```

Las notebooks están subidas **ejecutadas**, así que se pueden leer con todos los resultados sin correr nada.

**Lo que no está en este repo:**

- **Los datos.** Los de las competencias de Kaggle son privados de la cátedra y no se pueden redistribuir. Los demás se bajan de su fuente (ver abajo).
- **Los modelos entrenados** (`.joblib`, ~1 GB en total, varios de más de 50 MB).
- **Las notebooks de prueba** de cada integrante.

---

## Cómo correrlo

```bash
python -m venv .venv
.venv\Scripts\activate          # en Linux o macOS: source .venv/bin/activate
pip install -r tp1/requirements.txt -r tp2/requirements.txt
```

Las notebooks buscan los datos en `tpN/data/raw/`:

| Carpeta | Fuente |
| --- | --- |
| `tp1/data/raw/ej1_rebrickable/` | [Rebrickable — downloads](https://rebrickable.com/downloads/): `sets`, `themes`, `inventories`, `inventory_parts`, `parts`, `part_categories` y `colors` (`.csv.gz`) |
| `tp1/data/raw/ej2_airbnb_valencia/` | [Inside Airbnb](https://insideairbnb.com/get-the-data/) → Valencia → *Detailed Listings data* (`listings.csv.gz`, snapshot del 2026-06-26) |
| `tp1/data/raw/ej3_kaggle/` | Competencia privada de Kaggle de la cátedra (`hotels_train.csv`, `hotels_test.csv`) |
| `tp2/data/raw/` | Competencia privada de Kaggle de la cátedra (`train.csv`, `test.csv`) |
