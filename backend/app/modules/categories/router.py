from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.schemas.product import CategoryCreate, CategoryResponse
from backend.app.services.product import ProductService
from backend.app.services.auth import RoleChecker
from backend.app.models.user import User
from typing import List

router = APIRouter()

@router.get("/", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    service = ProductService(db)
    return service.get_all_categories()

@router.post("/", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    obj_in: CategoryCreate,
    current_user: User = Depends(RoleChecker(allowed_roles=["seller", "admin"])),
    db: Session = Depends(get_db)
):
    service = ProductService(db)
    existing = service.repo.get_category_by_name(obj_in.name)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A category with this name already exists."
        )
    return service.create_category(obj_in)
