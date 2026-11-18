import sys
import os
import argparse
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).resolve().parent / "backend"))

from app.database.session import SessionLocal
from app.models import User, Workspace, Dataset, DatasetColumn, DataProfile, DatasetStatus
from app.services.ingestion.file_parser import load_dataset_dataframe
from app.services.profiling.profiler import generate_dataset_profile
from app.core.config import settings
import shutil
import uuid
import json

def import_file(file_path: str, user_email: str = "analyst@dataforge.ai", workspace_name: str = None):
    p = Path(file_path)
    if not p.exists():
        print(f"Error: File '{file_path}' does not exist.")
        return

    ext = p.suffix.lower()
    if ext not in [".csv", ".xlsx", ".json"]:
        print(f"Error: Format '{ext}' is not supported. Use .csv, .xlsx, or .json")
        return

    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == user_email).first()
        if not user:
            print(f"Error: User '{user_email}' not found. Run backend/app/database/init_db.py first.")
            return

        if workspace_name:
            ws = db.query(Workspace).filter(Workspace.user_id == user.id, Workspace.name == workspace_name).first()
        else:
            ws = db.query(Workspace).filter(Workspace.user_id == user.id).first()

        if not ws:
            ws = Workspace(user_id=user.id, name=workspace_name or f"{user.name}'s Workspace")
            db.add(ws)
            db.commit()
            db.refresh(ws)

        dataset_id = str(uuid.uuid4())
        dest_filename = f"{dataset_id}{ext}"
        dest_path = settings.UPLOAD_DIR / dest_filename
        shutil.copyfile(p, dest_path)
        file_size = os.path.getsize(dest_path)

        print(f"[*] Parsing and profiling '{p.name}'...")
        file_format = ext.replace(".", "")
        df = load_dataset_dataframe(str(dest_path), file_format)
        profile_data = generate_dataset_profile(df)
        summary = profile_data["summary"]

        dataset = Dataset(
            id=dataset_id,
            workspace_id=ws.id,
            name=p.stem.replace("_", " ").title(),
            original_filename=p.name,
            storage_path=str(dest_path),
            format=file_format,
            file_size=file_size,
            row_count=summary["row_count"],
            column_count=summary["column_count"],
            status=DatasetStatus.READY
        )
        db.add(dataset)
        db.flush()

        for col_meta in profile_data["columns"]:
            col_rec = DatasetColumn(
                dataset_id=dataset.id,
                column_name=col_meta["name"],
                physical_type=col_meta["physical_type"],
                semantic_type=col_meta["semantic_type"],
                description=f"Auto-classified as {col_meta['semantic_type']}",
                nullable=col_meta["null_count"] > 0,
                metadata_json=json.dumps({
                    "stats": col_meta["stats"],
                    "top_values": col_meta["top_values"],
                    "distribution": col_meta["distribution"]
                })
            )
            db.add(col_rec)

        data_profile = DataProfile(
            dataset_id=dataset.id,
            profile_json=json.dumps(profile_data),
            quality_score=summary["quality_score"]
        )
        db.add(data_profile)
        db.commit()

        print("\n=======================================================")
        print(f" SUCCESS: Dataset Ingested into Workspace '{ws.name}'")
        print("=======================================================")
        print(f" Dataset ID     : {dataset.id}")
        print(f" Dataset Name   : {dataset.name}")
        print(f" Rows           : {summary['row_count']:,}")
        print(f" Columns        : {summary['column_count']}")
        print(f" Quality Score  : {summary['quality_score']}%")
        print("\n Inferred Column Semantics:")
        for c in profile_data["columns"]:
            print(f"  - {c['name']:<25} : {c['semantic_type']:<15} ({c['physical_type']})")
        print("=======================================================\n")

    finally:
        db.close()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="CLI Dataset Ingestion Tool for DATAFORGE AI")
    parser.add_argument("file", help="Path to CSV, XLSX, or JSON file")
    parser.add_argument("--user", default="analyst@dataforge.ai", help="Owner email")
    parser.add_argument("--workspace", default=None, help="Target workspace name")
    args = parser.parse_args()

    import_file(args.file, args.user, args.workspace)
