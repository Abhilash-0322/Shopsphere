from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.schemas.cart import CartItemCreate, CartItemUpdate, CartResponse
from backend.app.repositories.cart import CartRepository
from backend.app.services.auth import AuthService
from backend.app.models.user import User

router = APIRouter()

@router.get("/", response_model=CartResponse)
def get_cart(
    current_user: User = Depends(AuthService.get_current_user),
    db: Session = Depends(get_db)
):
    repo = CartRepository(db)
    items = repo.get_user_cart(current_user.id)
    
    # Calculate cart summaries
    subtotal = 0.0
    total_quantity = 0
    
    for item in items:
        # Resolve product stock info
        item.product.stock = item.product.inventory.quantity if item.product.inventory else 0
        subtotal += float(item.product.price) * item.quantity
        total_quantity += item.quantity
        
    return {
        "items": items,
        "subtotal": subtotal,
        "total_quantity": total_quantity
    }

@router.post("/", response_model=CartResponse)
def add_to_cart(
    obj_in: CartItemCreate,
    current_user: User = Depends(AuthService.get_current_user),
    db: Session = Depends(get_db)
):
    repo = CartRepository(db)
    repo.add_to_cart(user_id=current_user.id, product_id=obj_in.product_id, quantity=obj_in.quantity)
    return get_cart(current_user, db)

@router.put("/{product_id}", response_model=CartResponse)
def update_cart_quantity(
    product_id: int,
    obj_in: CartItemUpdate,
    current_user: User = Depends(AuthService.get_current_user),
    db: Session = Depends(get_db)
):
    repo = CartRepository(db)
    repo.update_cart_quantity(user_id=current_user.id, product_id=product_id, quantity=obj_in.quantity)
    return get_cart(current_user, db)

@router.delete("/{product_id}", response_model=CartResponse)
def remove_from_cart(
    product_id: int,
    current_user: User = Depends(AuthService.get_current_user),
    db: Session = Depends(get_db)
):
    repo = CartRepository(db)
    repo.remove_from_cart(user_id=current_user.id, product_id=product_id)
    return get_cart(current_user, db)

@router.delete("/", response_model=CartResponse)
def clear_cart(
    current_user: User = Depends(AuthService.get_current_user),
    db: Session = Depends(get_db)
):
    repo = CartRepository(db)
    repo.clear_cart(user_id=current_user.id)
    return get_cart(current_user, db)
