import io
import json
import pytest
import pandas as pd
from app.services.analytics.duckdb_engine import duckdb_engine

def test_dataset_upload_profiling_and_preview(client):
    # Register & get auth token
    user_res = client.post(
        "/api/v1/auth/register",
        json={"name": "Data Scientist", "email": "ds@dataforge.ai", "password": "DSPassword123!"}
    )
    token = user_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Create workspace
    ws_res = client.post(
        "/api/v1/workspaces",
        json={"name": "Retail Intelligence", "description": "Omnichannel sales"},
        headers=headers
    )
    workspace_id = ws_res.json()["id"]

    # Sample CSV with sales, dates, categories, prices, and quantities
    csv_content = """transaksi_id,tanggal,kategori_produk,kota_cabang,harga_satuan,jumlah_terjual,is_member
TRX001,2024-01-10,Elektronik,Jakarta,1500000,2,true
TRX002,2024-01-11,Fashion,Bandung,250000,4,false
TRX003,2024-01-12,Elektronik,Surabaya,3200000,1,true
TRX004,2024-01-12,Kuliner,Medan,75000,10,false
TRX005,2024-01-13,Fashion,Jakarta,450000,3,true
TRX005,2024-01-13,Fashion,Jakarta,450000,3,true
"""
    file_bytes = io.BytesIO(csv_content.encode("utf-8"))

    # Upload dataset
    upload_res = client.post(
        "/api/v1/datasets/upload",
        data={"workspace_id": workspace_id, "name": "Penjualan Q1 2024"},
        files={"file": ("penjualan_q1.csv", file_bytes, "text/csv")},
        headers=headers
    )
    assert upload_res.status_code == 201
    dataset = upload_res.json()
    assert dataset["name"] == "Penjualan Q1 2024"
    assert dataset["row_count"] == 6
    assert dataset["column_count"] == 7
    dataset_id = dataset["id"]

    # Check semantic classification inferred automatically
    col_map = {c["column_name"]: c["semantic_type"] for c in dataset["columns"]}
    assert col_map["tanggal"] == "Date"
    assert col_map["kategori_produk"] == "Category"
    assert col_map["kota_cabang"] == "Geography"
    assert col_map["harga_satuan"] == "Currency"
    assert col_map["jumlah_terjual"] == "Quantity"
    assert col_map["transaksi_id"] == "Identifier"
    assert col_map["is_member"] == "Boolean"

    # Test preview endpoint (FR-010)
    preview_res = client.get(f"/api/v1/datasets/{dataset_id}/preview?limit=10", headers=headers)
    assert preview_res.status_code == 200
    preview_data = preview_res.json()
    assert len(preview_data["rows"]) == 6
    assert "transaksi_id" in preview_data["columns"]

    # Test full profile endpoint (FR-013)
    profile_res = client.get(f"/api/v1/datasets/{dataset_id}/profile", headers=headers)
    assert profile_res.status_code == 200
    profile_data = profile_res.json()
    assert profile_data["summary"]["duplicate_count"] == 1 # TRX005 is duplicated

    # Test user editing semantic type (FR-016)
    target_col = dataset["columns"][0]
    update_col_res = client.patch(
        f"/api/v1/datasets/{dataset_id}/columns/{target_col['id']}",
        json={"semantic_type": "Text", "description": "Custom user description"},
        headers=headers
    )
    assert update_col_res.status_code == 200
    assert update_col_res.json()["semantic_type"] == "Text"

    # Test cleaning preview (FR-023)
    clean_prev_res = client.post(
        f"/api/v1/datasets/{dataset_id}/clean/preview",
        json={"remove_duplicates": True, "missing_values": {"drop_rows": False}, "normalize_currency": True},
        headers=headers
    )
    assert clean_prev_res.status_code == 200
    prev_json = clean_prev_res.json()
    assert prev_json["metrics_before"]["row_count"] == 6
    assert prev_json["metrics_after"]["row_count"] == 5 # 1 duplicate removed

    # Test cleaning apply (FR-024)
    clean_apply_res = client.post(
        f"/api/v1/datasets/{dataset_id}/clean/apply",
        json={"remove_duplicates": True, "missing_values": {"drop_rows": False}, "normalize_currency": True},
        headers=headers
    )
    assert clean_apply_res.status_code == 200
    assert clean_apply_res.json()["new_row_count"] == 5

    # Test DuckDB query execution on dataset (read-only)
    df = pd.DataFrame(preview_data["rows"])
    duck_res = duckdb_engine.execute_query(
        df=df,
        sql_query="SELECT kategori_produk, SUM(harga_satuan * jumlah_terjual) as total_revenue FROM dataset GROUP BY kategori_produk ORDER BY total_revenue DESC"
    )
    assert len(duck_res["rows"]) > 0
    assert "total_revenue" in duck_res["columns"]

    # Test DuckDB destructive keyword rejection (security)
    with pytest.raises(Exception):
        duckdb_engine.execute_query(df=df, sql_query="DROP TABLE dataset")
