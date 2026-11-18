import os
import re
from typing import Dict, Any, List, Tuple
import pandas as pd
import numpy as np

def generate_cleaning_preview(df: pd.DataFrame, config: Dict[str, Any]) -> Dict[str, Any]:
    """
    Simulates cleaning operations without modifying stored data (FR-023).
    Returns before vs after comparative statistics.
    """
    preview_df = df.copy()
    original_rows = len(preview_df)
    original_missing = int(preview_df.isna().sum().sum())
    original_duplicates = int(preview_df.duplicated().sum())

    actions_taken = []

    # 1. Deduplication simulation
    if config.get("remove_duplicates", False):
        preview_df = preview_df.drop_duplicates()
        actions_taken.append(f"Removed {original_duplicates} duplicate rows")

    # 2. Missing value handling simulation
    mv_strategy = config.get("missing_values", {})
    if mv_strategy.get("drop_rows", False):
        before_drop = len(preview_df)
        preview_df = preview_df.dropna()
        dropped = before_drop - len(preview_df)
        actions_taken.append(f"Dropped {dropped} rows containing null values")
    else:
        num_strategy = mv_strategy.get("numeric_impute", "mean") # mean, median, zero
        for col in preview_df.select_dtypes(include=[np.number]).columns:
            if preview_df[col].isna().sum() > 0:
                if num_strategy == "mean":
                    val = preview_df[col].mean()
                elif num_strategy == "median":
                    val = preview_df[col].median()
                else:
                    val = 0
                preview_df[col] = preview_df[col].fillna(val)
                actions_taken.append(f"Imputed nulls in numeric column '{col}' with {num_strategy}")

        cat_strategy = mv_strategy.get("categorical_impute", "mode")
        for col in preview_df.select_dtypes(exclude=[np.number]).columns:
            if preview_df[col].isna().sum() > 0:
                mode_val = preview_df[col].mode().iloc[0] if not preview_df[col].mode().empty else "Unknown"
                preview_df[col] = preview_df[col].fillna(mode_val)
                actions_taken.append(f"Imputed nulls in text/categorical column '{col}' with '{mode_val}'")

    final_rows = len(preview_df)
    final_missing = int(preview_df.isna().sum().sum())
    final_duplicates = int(preview_df.duplicated().sum())

    return {
        "actions_taken": actions_taken,
        "metrics_before": {
            "row_count": original_rows,
            "missing_cells": original_missing,
            "duplicate_rows": original_duplicates
        },
        "metrics_after": {
            "row_count": final_rows,
            "missing_cells": final_missing,
            "duplicate_rows": final_duplicates
        },
        "preview_sample": preview_df.head(10).fillna("").to_dict(orient="records")
    }

def apply_cleaning_transformation(df: pd.DataFrame, config: Dict[str, Any], output_path: str) -> pd.DataFrame:
    """
    Executes transformation with approved configuration and persists to processed storage (FR-024).
    """
    clean_df = df.copy()

    # 1. Deduplication
    if config.get("remove_duplicates", False):
        clean_df = clean_df.drop_duplicates()

    # 2. Missing values
    mv_strategy = config.get("missing_values", {})
    if mv_strategy.get("drop_rows", False):
        clean_df = clean_df.dropna()
    else:
        num_strategy = mv_strategy.get("numeric_impute", "mean")
        for col in clean_df.select_dtypes(include=[np.number]).columns:
            if clean_df[col].isna().sum() > 0:
                if num_strategy == "mean":
                    val = clean_df[col].mean()
                elif num_strategy == "median":
                    val = clean_df[col].median()
                else:
                    val = 0
                clean_df[col] = clean_df[col].fillna(val)

        for col in clean_df.select_dtypes(exclude=[np.number]).columns:
            if clean_df[col].isna().sum() > 0:
                mode_val = clean_df[col].mode().iloc[0] if not clean_df[col].mode().empty else "Unknown"
                clean_df[col] = clean_df[col].fillna(mode_val)

    # 3. Currency / Numeric String Normalization
    if config.get("normalize_currency", False):
        for col in clean_df.select_dtypes(include=["object"]).columns:
            sample = clean_df[col].dropna().head(20).astype(str).tolist()
            if any("rp" in s.lower() or "$" in s for s in sample):
                try:
                    clean_df[col] = clean_df[col].astype(str).str.replace(r"[^\d.-]", "", regex=True)
                    clean_df[col] = pd.to_numeric(clean_df[col], errors="coerce")
                except Exception:
                    pass

    # Save to parquet for DuckDB high performance
    clean_df.to_parquet(output_path, index=False)
    return clean_df
