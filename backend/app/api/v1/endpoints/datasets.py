import os
import json
from typing import List, Optional
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, Query
from sqlalchemy.orm import Session
from app.api.deps import get_current_user, get_user_workspace
from app.database.session import get_db
from app.models.user import User, UserRole
from app.models.workspace import Workspace
from app.models.dataset import Dataset, DatasetColumn, DataProfile, DataTransformation, DatasetStatus
from app.models.audit import AuditLog
from app.schemas.dataset import (
    DatasetResponse, DatasetDetailResponse, ColumnResponse, ColumnUpdate, CleaningConfig
)
from app.services.ingestion.file_parser import validate_and_save_upload, load_dataset_dataframe
from app.services.profiling.profiler import generate_dataset_profile
from app.services.cleaning.cleaner import generate_cleaning_preview, apply_cleaning_transformation
from app.core.config import settings

router = APIRouter()

def get_verified_dataset(
    dataset_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Dataset:
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dataset not found")
    
    # Verify workspace ownership
    workspace = db.query(Workspace).filter(Workspace.id == dataset.workspace_id).first()
    if not workspace or (workspace.user_id != current_user.id and current_user.role != UserRole.ADMIN):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this dataset"
        )
    return dataset

@router.post("/upload", response_model=DatasetDetailResponse, status_code=status.HTTP_201_CREATED)
def upload_dataset(
    workspace_id: str = Form(...),
    name: Optional[str] = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Upload CSV, XLSX, or JSON file, perform instant statistical profiling,
    infer semantic schema, and save metadata (FR-008 through FR-017).
    """
    # 1. Validate workspace ownership
    workspace = get_user_workspace(workspace_id, db, current_user)

    # 2. Validate and save file to private storage
    dataset_id, storage_path, file_format, file_size = validate_and_save_upload(file, workspace.id)
    dataset_name = name.strip() if name and name.strip() else Path(file.filename or "dataset").stem

    try:
        # 3. Load DataFrame & Profile
        df = load_dataset_dataframe(storage_path, file_format)
        profile_data = generate_dataset_profile(df)
        summary = profile_data["summary"]

        # 4. Create Dataset DB record
        dataset = Dataset(
            id=dataset_id,
            workspace_id=workspace.id,
            name=dataset_name,
            original_filename=file.filename or "dataset",
            storage_path=storage_path,
            format=file_format,
            file_size=file_size,
            row_count=summary["row_count"],
            column_count=summary["column_count"],
            status=DatasetStatus.READY
        )
        db.add(dataset)
        db.flush()

        # 5. Save Columns & Semantic Types
        column_records = []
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
            column_records.append(col_rec)

        # 6. Save Data Profile
        data_profile = DataProfile(
            dataset_id=dataset.id,
            profile_json=json.dumps(profile_data),
            quality_score=summary["quality_score"]
        )
        db.add(data_profile)

        # 7. Audit log
        audit = AuditLog(
            user_id=current_user.id,
            action="dataset_uploaded",
            resource_type="dataset",
            resource_id=dataset.id,
            metadata_json=json.dumps({
                "filename": dataset.original_filename,
                "rows": summary["row_count"],
                "columns": summary["column_count"]
            })
        )
        db.add(audit)
        db.commit()
        db.refresh(dataset)

        return DatasetDetailResponse(
            id=dataset.id,
            workspace_id=dataset.workspace_id,
            name=dataset.name,
            original_filename=dataset.original_filename,
            format=dataset.format,
            file_size=dataset.file_size,
            row_count=dataset.row_count,
            column_count=dataset.column_count,
            status=dataset.status,
            created_at=dataset.created_at,
            updated_at=dataset.updated_at,
            quality_score=summary["quality_score"],
            columns=column_records
        )

    except Exception as e:
        # Cleanup uploaded file if parsing/profiling failed
        if os.path.exists(storage_path):
            try:
                os.remove(storage_path)
            except Exception:
                pass
        raise e

@router.get("", response_model=List[DatasetResponse])
def get_datasets(
    workspace_id: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List datasets in active workspace (or all user datasets)"""
    query = db.query(Dataset).join(Workspace, Dataset.workspace_id == Workspace.id)
    if current_user.role != UserRole.ADMIN:
        query = query.filter(Workspace.user_id == current_user.id)
    if workspace_id:
        query = query.filter(Dataset.workspace_id == workspace_id)
        
    datasets = query.order_by(Dataset.created_at.desc()).all()
    results = []
    for ds in datasets:
        profile = db.query(DataProfile).filter(DataProfile.dataset_id == ds.id).first()
        score = profile.quality_score if profile else 100.0
        results.append(DatasetResponse(
            id=ds.id,
            workspace_id=ds.workspace_id,
            name=ds.name,
            original_filename=ds.original_filename,
            format=ds.format,
            file_size=ds.file_size,
            row_count=ds.row_count,
            column_count=ds.column_count,
            status=ds.status,
            created_at=ds.created_at,
            updated_at=ds.updated_at,
            quality_score=score
        ))
    return results

@router.get("/{dataset_id}", response_model=DatasetDetailResponse)
def get_dataset_detail(
    dataset_id: str,
    db: Session = Depends(get_db),
    dataset: Dataset = Depends(get_verified_dataset)
):
    """Retrieve single dataset with columns and quality score"""
    columns = db.query(DatasetColumn).filter(DatasetColumn.dataset_id == dataset.id).all()
    profile = db.query(DataProfile).filter(DataProfile.dataset_id == dataset.id).first()
    score = profile.quality_score if profile else 100.0

    return DatasetDetailResponse(
        id=dataset.id,
        workspace_id=dataset.workspace_id,
        name=dataset.name,
        original_filename=dataset.original_filename,
        format=dataset.format,
        file_size=dataset.file_size,
        row_count=dataset.row_count,
        column_count=dataset.column_count,
        status=dataset.status,
        created_at=dataset.created_at,
        updated_at=dataset.updated_at,
        quality_score=score,
        columns=columns
    )

@router.get("/{dataset_id}/preview")
def get_dataset_preview(
    dataset_id: str,
    limit: int = Query(50, ge=1, le=200),
    dataset: Dataset = Depends(get_verified_dataset)
):
    """Returns top N rows of the dataset for tabular preview (FR-010)"""
    target_path = dataset.storage_path
    target_format = dataset.format

    # If processed cleaned parquet exists, use it
    processed_path = settings.PROCESSED_DIR / f"{dataset.id}.parquet"
    if processed_path.exists():
        target_path = str(processed_path)
        target_format = "parquet"

    df = load_dataset_dataframe(target_path, target_format, nrows=limit)
    return {
        "columns": list(df.columns),
        "rows": df.fillna("").to_dict(orient="records"),
        "total_rows": dataset.row_count,
        "is_cleaned": processed_path.exists()
    }

@router.get("/{dataset_id}/profile")
def get_dataset_full_profile(
    dataset_id: str,
    db: Session = Depends(get_db),
    dataset: Dataset = Depends(get_verified_dataset)
):
    """Returns deep statistical profiling summary (FR-013)"""
    profile = db.query(DataProfile).filter(DataProfile.dataset_id == dataset.id).first()
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found")
    return json.loads(profile.profile_json)

@router.patch("/{dataset_id}/columns/{column_id}", response_model=ColumnResponse)
def update_column_semantic_type(
    dataset_id: str,
    column_id: str,
    col_in: ColumnUpdate,
    db: Session = Depends(get_db),
    dataset: Dataset = Depends(get_verified_dataset),
    current_user: User = Depends(get_current_user)
):
    """Allows user to correct column semantic classification (FR-016)"""
    column = db.query(DatasetColumn).filter(
        DatasetColumn.id == column_id,
        DatasetColumn.dataset_id == dataset.id
    ).first()
    if not column:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Column not found")

    if col_in.semantic_type is not None:
        column.semantic_type = col_in.semantic_type
    if col_in.description is not None:
        column.description = col_in.description

    db.commit()
    db.refresh(column)

    audit = AuditLog(
        user_id=current_user.id,
        action="column_semantic_type_updated",
        resource_type="dataset_column",
        resource_id=column.id,
        metadata_json=json.dumps({"column": column.column_name, "new_semantic": column.semantic_type})
    )
    db.add(audit)
    db.commit()

    return column

@router.post("/{dataset_id}/clean/preview")
def preview_dataset_cleaning(
    dataset_id: str,
    config: CleaningConfig,
    dataset: Dataset = Depends(get_verified_dataset)
):
    """Simulates cleaning transformations and returns before vs after comparative diff (FR-023)"""
    df = load_dataset_dataframe(dataset.storage_path, dataset.format)
    preview = generate_cleaning_preview(df, config.model_dump())
    return preview

@router.post("/{dataset_id}/clean/apply")
def apply_dataset_cleaning(
    dataset_id: str,
    config: CleaningConfig,
    db: Session = Depends(get_db),
    dataset: Dataset = Depends(get_verified_dataset),
    current_user: User = Depends(get_current_user)
):
    """
    Applies approved transformations and stores cleaned parquet in processed/ storage (FR-024).
    The raw file remains completely preserved.
    """
    df = load_dataset_dataframe(dataset.storage_path, dataset.format)
    output_path = settings.PROCESSED_DIR / f"{dataset.id}.parquet"
    
    clean_df = apply_cleaning_transformation(df, config.model_dump(), str(output_path))
    
    # Record transformation
    transformation = DataTransformation(
        dataset_id=dataset.id,
        transformation_config=json.dumps(config.model_dump()),
        result_path=str(output_path),
        status="applied"
    )
    db.add(transformation)

    # Re-profile cleaned data
    new_profile_data = generate_dataset_profile(clean_df)
    existing_profile = db.query(DataProfile).filter(DataProfile.dataset_id == dataset.id).first()
    if existing_profile:
        existing_profile.profile_json = json.dumps(new_profile_data)
        existing_profile.quality_score = new_profile_data["summary"]["quality_score"]

    audit = AuditLog(
        user_id=current_user.id,
        action="dataset_cleaning_applied",
        resource_type="dataset",
        resource_id=dataset.id,
        metadata_json=json.dumps({"actions": config.model_dump()})
    )
    db.add(audit)
    db.commit()

    return {
        "message": "Dataset successfully cleansed and stored separately in high-speed Parquet format.",
        "original_path": dataset.storage_path,
        "processed_path": str(output_path),
        "new_row_count": len(clean_df),
        "new_quality_score": new_profile_data["summary"]["quality_score"]
    }

@router.delete("/{dataset_id}")
def delete_dataset(
    dataset_id: str,
    db: Session = Depends(get_db),
    dataset: Dataset = Depends(get_verified_dataset),
    current_user: User = Depends(get_current_user)
):
    """Permanently delete dataset record and associated physical files"""
    raw_path = dataset.storage_path
    processed_path = settings.PROCESSED_DIR / f"{dataset.id}.parquet"

    db.delete(dataset)
    db.commit()

    # Remove files
    if os.path.exists(raw_path):
        try:
            os.remove(raw_path)
        except Exception:
            pass
    if os.path.exists(processed_path):
        try:
            os.remove(processed_path)
        except Exception:
            pass

    audit = AuditLog(
        user_id=current_user.id,
        action="dataset_deleted",
        resource_type="dataset",
        resource_id=dataset_id,
        metadata_json=json.dumps({"name": dataset.name})
    )
    db.add(audit)
    db.commit()

    return {"message": f"Dataset '{dataset.name}' and all associated artifacts deleted successfully."}
