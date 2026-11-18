import re
from typing import Dict, Any, List
import pandas as pd
import numpy as np

SEMANTIC_PATTERNS = {
    "Date": [
        r"(tanggal|tgl|date|time|timestamp|tahun|year|bulan|month|periode|period|created_at|updated_at)",
    ],
    "Geography": [
        r"(provinsi|province|kota|city|kabupaten|kecamatan|desa|kelurahan|negara|country|wilayah|region|district|alamat|address|lokasi|location|area)",
    ],
    "Currency": [
        r"(harga|price|rupiah|idr|usd|biaya|cost|tarif|fee|pendapatan|revenue|laba|profit|gaji|salary|omset|nominal|total_belanja|sales_amount)",
    ],
    "Percentage": [
        r"(persen|percent|percentage|pct|rate|rasio|ratio|tingkat|margin|growth|pertumbuhan|prevalensi|diskon|discount)",
    ],
    "Quantity": [
        r"(jumlah|qty|quantity|kuantitas|stok|stock|inventory|unit|pieces|pcs|volume|kapasitas|kapasitas|kunjungan|visitor|view|count)",
    ],
    "Identifier": [
        r"(id|_id|id_|kode|code|no|nomor|number|sku|nik|nip|uuid|key|token|transaksi_id|customer_id)",
    ],
    "Boolean": [
        r"(is_|has_|flag|aktif|active|valid|status_aktif|status_valid)",
    ],
    "Measurement": [
        r"(berat|weight|kg|gram|tinggi|height|panjang|length|luas|jarak|distance|kecepatan|speed|suhu|temperature|tekanan|pressure)",
    ]
}

def infer_semantic_type(col_name: str, series: pd.Series, row_count: int) -> str:
    """
    Classifies column into semantic types based on column name,
    physical data type, cardinality ratio, and value distributions.
    """
    clean_name = col_name.strip().lower()
    col_type = str(series.dtype).lower()
    num_unique = series.nunique(dropna=True)
    cardinality_ratio = num_unique / max(row_count, 1)
    sample_values = series.dropna().head(20).astype(str).tolist()

    # 1. Identifier check: name matching ID or extreme cardinality on non-floating fields
    for pattern in SEMANTIC_PATTERNS["Identifier"]:
        if re.search(pattern, clean_name):
            if cardinality_ratio > 0.4 or clean_name in ["id", "code", "kode", "no"]:
                return "Identifier"

    # 2. Boolean check
    if col_type in ["bool", "boolean"] or (num_unique <= 2 and set(series.dropna().unique()).issubset({0, 1, "0", "1", True, False, "true", "false", "yes", "no"})):
        return "Boolean"

    # 3. Date check
    if "datetime" in col_type or "date" in col_type:
        return "Date"
    for pattern in SEMANTIC_PATTERNS["Date"]:
        if re.search(pattern, clean_name):
            return "Date"
    # Check date string heuristics in sample
    if sample_values:
        date_pattern = r"^\d{4}[-/]\d{1,2}[-/]\d{1,2}"
        if any(re.match(date_pattern, str(v)) for v in sample_values):
            return "Date"

    # 4. Geography check
    for pattern in SEMANTIC_PATTERNS["Geography"]:
        if re.search(pattern, clean_name):
            return "Geography"

    # 5. Currency check (must be numeric and matching currency heuristics)
    if "int" in col_type or "float" in col_type:
        for pattern in SEMANTIC_PATTERNS["Currency"]:
            if re.search(pattern, clean_name):
                return "Currency"
        
        for pattern in SEMANTIC_PATTERNS["Percentage"]:
            if re.search(pattern, clean_name):
                return "Percentage"
                
        for pattern in SEMANTIC_PATTERNS["Quantity"]:
            if re.search(pattern, clean_name):
                return "Quantity"

        for pattern in SEMANTIC_PATTERNS["Measurement"]:
            if re.search(pattern, clean_name):
                return "Measurement"

        # General numeric heuristics
        if "harga" in clean_name or "revenue" in clean_name or "sales" in clean_name:
            return "Currency"
        return "Quantity"

    # 6. Text vs Category
    if cardinality_ratio < 0.25 or num_unique <= 60:
        return "Category"

    # Average string length check
    if sample_values:
        avg_len = sum(len(s) for s in sample_values) / len(sample_values)
        if avg_len > 60:
            return "Text"
            
    return "Category"
