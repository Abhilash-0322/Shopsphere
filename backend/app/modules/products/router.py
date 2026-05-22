from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.schemas.product import ProductCreate, ProductUpdate, ProductResponse, PaginatedProductsResponse
from backend.app.services.product import ProductService
from backend.app.services.auth import RoleChecker
from backend.app.models.user import User
from typing import Optional

router = APIRouter()

@router.get("/", response_model=PaginatedProductsResponse)
def get_products(
    page: int = Query(1, ge=1),
    size: int = Query(12, ge=1, le=100),
    category_id: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    seller_id: Optional[int] = Query(None),
    sort: Optional[str] = Query(None),  # price_asc, price_desc, newest
    db: Session = Depends(get_db)
):
    service = ProductService(db)
    items, total = service.get_products(
        page=page,
        size=size,
        category_id=category_id,
        search_query=search,
        seller_id=seller_id,
        sort_by=sort
    )
    return {
        "total": total,
        "page": page,
        "size": size,
        "items": items
    }

@router.get("/{slug}", response_model=ProductResponse)
def get_product_detail(slug: str, db: Session = Depends(get_db)):
    service = ProductService(db)
    product = service.get_product_by_slug(slug)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="The requested product does not exist."
        )
    return product

@router.post("/", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    obj_in: ProductCreate,
    current_user: User = Depends(RoleChecker(allowed_roles=["seller", "admin"])),
    db: Session = Depends(get_db)
):
    service = ProductService(db)
    return service.create_product(obj_in, seller_id=current_user.id)

@router.put("/{id}", response_model=ProductResponse)
def update_product(
    id: int,
    obj_in: ProductUpdate,
    current_user: User = Depends(RoleChecker(allowed_roles=["seller", "admin"])),
    db: Session = Depends(get_db)
):
    service = ProductService(db)
    product = service.update_product(product_id=id, obj_in=obj_in, seller_id=current_user.id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to update this product, or the product does not exist."
        )
    return product

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    id: int,
    current_user: User = Depends(RoleChecker(allowed_roles=["seller", "admin"])),
    db: Session = Depends(get_db)
):
    service = ProductService(db)
    success = service.delete_product(product_id=id, seller_id=current_user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to delete this product, or the product does not exist."
        )
    return None
