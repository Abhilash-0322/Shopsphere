from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.schemas.cart import WishlistItemCreate, WishlistItemResponse
from backend.app.repositories.cart import CartRepository
from backend.app.services.auth import AuthService
from backend.app.models.user import User
from typing import List

router = APIRouter()

@router.get("/", response_model=List[WishlistItemResponse])
def get_wishlist(
    current_user: User = Depends(AuthService.get_current_user),
    db: Session = Depends(get_db)
):
    repo = CartRepository(db)
    items = repo.get_user_wishlist(current_user.id)
    # Populate stock context
    for item in items:
        item.product.stock = item.product.inventory.quantity if item.product.inventory else 0
    return items

@router.post("/", response_model=WishlistItemResponse, status_code=status.HTTP_201_CREATED)
def add_to_wishlist(
    obj_in: WishlistItemCreate,
    current_user: User = Depends(AuthService.get_current_user),
    db: Session = Depends(get_db)
):
    repo = CartRepository(db)
    return repo.add_to_wishlist(user_id=current_user.id, product_id=obj_in.product_id)

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_from_wishlist(
    product_id: int,
    current_user: User = Depends(AuthService.get_current_user),
    db: Session = Depends(get_db)
):
    repo = CartRepository(db)
    success = repo.remove_from_wishlist(user_id=current_user.id, product_id=product_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item was not in your wishlist"
        )
    return None
