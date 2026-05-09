import pandas as pd
import numpy as np
from typing import Any


def analyze_csv(filepath: str) -> dict:
    """
    Analyse un fichier CSV et retourne un profil structuré :
    - colonnes : nom, type, stats, nulls, unique
    - patterns détectés : temporal, outliers, categorical, numeric
    - données agrégées pour les charts (top 10 valeurs par catégorie, etc.)
    """
    df = pd.read_csv(filepath)

    # Tenter de parser les colonnes date automatiquement
    for col in df.columns:
        if df[col].dtype == object:
            try:
                parsed = pd.to_datetime(df[col], infer_datetime_format=True, errors="coerce")
                if parsed.notna().sum() > len(df) * 0.8:
                    df[col] = parsed
            except Exception:
                pass

    profile: dict[str, Any] = {
        "row_count": len(df),
        "column_count": len(df.columns),
        "columns": [],
        "patterns": [],
        "chart_data": {},
    }

    numeric_cols = []
    date_cols = []
    categorical_cols = []

    for col in df.columns:
        col_info: dict[str, Any] = {
            "name": col,
            "type": str(df[col].dtype),
            "nulls": int(df[col].isna().sum()),
            "unique": int(df[col].nunique()),
        }

        if pd.api.types.is_datetime64_any_dtype(df[col]):
            date_cols.append(col)
            col_info["category"] = "date"
            profile["patterns"].append(f"temporal_{col}")

        elif pd.api.types.is_numeric_dtype(df[col]):
            numeric_cols.append(col)
            col_info["category"] = "numeric"
            mean_val = float(df[col].mean())
            std_val = float(df[col].std()) if df[col].std() > 0 else 1.0
            col_info["stats"] = {
                "mean": round(mean_val, 4),
                "std": round(std_val, 4),
                "min": round(float(df[col].min()), 4),
                "max": round(float(df[col].max()), 4),
                "sum": round(float(df[col].sum()), 4),
            }
            # Detect outliers (z-score > 3)
            z_scores = np.abs((df[col] - mean_val) / std_val)
            outlier_count = int((z_scores > 3).sum())
            if outlier_count > 0:
                col_info["outliers"] = outlier_count
                profile["patterns"].append(f"outliers_in_{col}")

        else:
            categorical_cols.append(col)
            col_info["category"] = "categorical"
            # Top 10 valeurs
            top_values = df[col].value_counts().head(10)
            col_info["top_values"] = top_values.to_dict()

        profile["columns"].append(col_info)

    # ─── Préparer les chart_data ────────────────────────────────────────────

    # Time-series: pour chaque paire (date, numeric), agrégation par période
    if date_cols and numeric_cols:
        date_col = date_cols[0]
        num_col = numeric_cols[0]
        try:
            ts = df[[date_col, num_col]].dropna()
            ts = ts.sort_values(date_col)
            # Résample mensuel si >60 points, sinon brut (max 50 pts)
            if len(ts) > 60:
                ts = ts.set_index(date_col).resample("ME")[num_col].sum().reset_index()
                ts[date_col] = ts[date_col].dt.strftime("%Y-%m")
            else:
                ts[date_col] = ts[date_col].dt.strftime("%Y-%m-%d")
            ts = ts.head(50)
            profile["chart_data"]["timeseries"] = {
                "date_col": date_col,
                "value_col": num_col,
                "data": ts.to_dict(orient="records"),
            }
        except Exception:
            pass

    # Categorical bar: pour chaque catégorie × métrique principale
    if categorical_cols and numeric_cols:
        cat_col = categorical_cols[0]
        num_col = numeric_cols[0]
        try:
            bar = (
                df[[cat_col, num_col]]
                .dropna()
                .groupby(cat_col)[num_col]
                .sum()
                .sort_values(ascending=False)
                .head(10)
                .reset_index()
            )
            profile["chart_data"]["bar"] = {
                "category_col": cat_col,
                "value_col": num_col,
                "data": bar.to_dict(orient="records"),
            }
        except Exception:
            pass

    # Scatter: 2 colonnes numériques
    if len(numeric_cols) >= 2:
        x_col, y_col = numeric_cols[0], numeric_cols[1]
        try:
            scatter = df[[x_col, y_col]].dropna().head(200)
            profile["chart_data"]["scatter"] = {
                "x_col": x_col,
                "y_col": y_col,
                "data": scatter.to_dict(orient="records"),
            }
        except Exception:
            pass

    # KPI: meilleure métrique = colonne numérique avec la plus grande valeur absolue de sum
    if numeric_cols:
        best_kpi_col = max(
            numeric_cols,
            key=lambda c: abs(df[c].sum()) if df[c].notna().any() else 0,
        )
        profile["chart_data"]["kpi"] = {
            "col": best_kpi_col,
            "value": round(float(df[best_kpi_col].sum()), 2),
            "mean": round(float(df[best_kpi_col].mean()), 2),
            "max": round(float(df[best_kpi_col].max()), 2),
        }

    return profile
