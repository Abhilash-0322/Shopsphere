from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.schemas.order import OrderCreate, OrderStatusUpdate, OrderResponse
from backend.app.services.order import OrderService
from backend.app.services.payment import MockPaymentService
from backend.app.services.auth import AuthService, RoleChecker
from backend.app.repositories.order import OrderRepository
from backend.app.models.user import User
from typing import List

router = APIRouter()

@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def place_order(
    obj_in: OrderCreate,
    current_user: User = Depends(AuthService.get_current_user),
    db: Session = Depends(get_db)
):
    order_service = OrderService(db)
    
    # 1. Place order (verifying stock and clearing cart)
    order = order_service.place_order(user_id=current_user.id, shipping_address=obj_in.shipping_address)
    
    # 2. Trigger Mock Payment processing
    payment_service = MockPaymentService()
    payment_result = payment_service.process_payment(order_id=order.id, amount=float(order.total_price))
    
    # 3. Update payment details
    order_repo = OrderRepository(db)
    if payment_result["success"]:
        order = order_repo.update_order_status(
            order=order,
            status="processing",  # Transition pending -> processing
            payment_status="paid"
        )
        # Store payment ID
        order.payment_id = payment_result["payment_id"]
        db.commit()
        db.refresh(order)
        
    return order

@router.get("/", response_model=List[OrderResponse])
def get_my_orders(
    current_user: User = Depends(AuthService.get_current_user),
    db: Session = Depends(get_db)
):
    repo = OrderRepository(db)
    return repo.get_user_orders(current_user.id)

@router.get("/{id}", response_model=OrderResponse)
def get_order_detail(
    id: int,
    current_user: User = Depends(AuthService.get_current_user),
    db: Session = Depends(get_db)
):
    repo = OrderRepository(db)
    order = repo.get_by_id(id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
        
    # Security: check if current user is owner, seller of items, or admin
    if order.user_id != current_user.id and current_user.role not in ["seller", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view this order details."
        )
    return order

@router.put("/{id}/status", response_model=OrderResponse)
def update_order_status(
    id: int,
    obj_in: OrderStatusUpdate,
    current_user: User = Depends(RoleChecker(allowed_roles=["seller", "admin"])),
    db: Session = Depends(get_db)
):
    repo = OrderRepository(db)
    order = repo.get_by_id(id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    return repo.update_order_status(order=order, status=obj_in.status, payment_status=obj_in.payment_status)
