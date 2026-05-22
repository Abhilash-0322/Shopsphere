from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.schemas.inventory import InventoryUpdate, InventoryResponse
from backend.app.repositories.product import ProductRepository
from backend.app.models.inventory import Inventory
from backend.app.services.auth import RoleChecker
from backend.app.models.user import User

router = APIRouter()

@router.get("/product/{product_id}", response_model=InventoryResponse)
def get_product_inventory(
    product_id: int,
    current_user: User = Depends(RoleChecker(allowed_roles=["seller", "admin"])),
    db: Session = Depends(get_db)
):
    prod_repo = ProductRepository(db)
    product = prod_repo.get_by_id(product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
        
    # Check if seller owns the product
    if product.seller_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view this product's inventory."
        )
        
    if not product.inventory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory record missing for this product."
        )
        
    return product.inventory

@router.put("/product/{product_id}", response_model=InventoryResponse)
def update_product_inventory(
    product_id: int,
    obj_in: InventoryUpdate,
    current_user: User = Depends(RoleChecker(allowed_roles=["seller", "admin"])),
    db: Session = Depends(get_db)
):
    prod_repo = ProductRepository(db)
    product = prod_repo.get_by_id(product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
        
    # Check if seller owns the product
    if product.seller_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to update this product's inventory."
        )
        
    inventory = product.inventory
    if not inventory:
        # Create inventory on the fly if somehow missing
        inventory = Inventory(product_id=product.id, quantity=obj_in.quantity)
        db.add(inventory)
    else:
        inventory.quantity = obj_in.quantity
        
    db.commit()
    db.refresh(inventory)
    return inventory
