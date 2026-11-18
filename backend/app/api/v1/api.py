from fastapi import APIRouter
from app.api.v1.endpoints import auth, workspaces, datasets

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(workspaces.router, prefix="/workspaces", tags=["Workspaces"])
api_router.include_router(datasets.router, prefix="/datasets", tags=["Datasets"])
