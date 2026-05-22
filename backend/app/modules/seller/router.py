from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.services.auth import RoleChecker
from backend.app.models.user import User
from backend.app.repositories.product import ProductRepository
from backend.app.repositories.order import OrderRepository
from backend.app.models.order import OrderItem
from backend.app.schemas.product import ProductResponse
from backend.app.schemas.order import OrderResponse
from typing import List, Dict, Any

router = APIRouter()

@router.get("/dashboard", response_model=Dict[str, Any])
def get_seller_dashboard_stats(
    current_user: User = Depends(RoleChecker(allowed_roles=["seller", "admin"])),
    db: Session = Depends(get_db)
):
    prod_repo = ProductRepository(db)
    order_repo = OrderRepository(db)
    
    # 1. Fetch seller's products
    products, total_products = prod_repo.get_products(limit=500, seller_id=current_user.id)
    
    # 2. Compute stock levels
    total_stock = sum(p.stock for p in products)
    
    # 3. Get seller's orders
    seller_orders = order_repo.get_seller_orders(current_user.id)
    
    # 4. Calculate total sales / earnings from their products in paid orders
    earnings = 0.0
    sales_count = 0
    
    for order in seller_orders:
        if order.payment_status == "paid":
            for item in order.items:
                if item.product and item.product.seller_id == current_user.id:
                    earnings += float(item.price) * item.quantity
                    sales_count += item.quantity

    return {
        "total_products": total_products,
        "total_stock": total_stock,
        "total_orders": len(seller_orders),
        "sales_volume": sales_count,
        "earnings": round(earnings, 2),
        "seller_name": current_user.full_name or current_user.email
    }

@router.get("/stats", response_model=Dict[str, Any])
def get_seller_stats_extended(
    current_user: User = Depends(RoleChecker(allowed_roles=["seller", "admin"])),
    db: Session = Depends(get_db)
):
    prod_repo = ProductRepository(db)
    order_repo = OrderRepository(db)
    
    # 1. Fetch seller's products
    products, total_products = prod_repo.get_products(limit=500, seller_id=current_user.id)
    
    # 2. Compute stock levels
    total_stock = sum(p.stock for p in products)
    
    # 3. Get seller's orders
    seller_orders = order_repo.get_seller_orders(current_user.id)
    
    # 4. Calculate total sales / earnings from their products in paid orders
    earnings = 0.0
    sales_count = 0
    
    import datetime
    current_year = datetime.datetime.now().year
    monthly_earnings = [0.0] * 12
    order_status_breakdown = {}
    
    for order in seller_orders:
        status = order.status or "pending"
        order_status_breakdown[status] = order_status_breakdown.get(status, 0) + 1
        
        # Calculate monthly stats
        order_date = order.created_at
        if order_date and order_date.year == current_year:
            month_idx = order_date.month - 1
            if 0 <= month_idx < 12 and order.payment_status == "paid":
                for item in order.items:
                    if item.product and item.product.seller_id == current_user.id:
                        monthly_earnings[month_idx] += float(item.price) * item.quantity

        if order.payment_status == "paid":
            for item in order.items:
                if item.product and item.product.seller_id == current_user.id:
                    earnings += float(item.price) * item.quantity
                    sales_count += item.quantity

    # Round monthly earnings
    monthly_earnings = [round(val, 2) for val in monthly_earnings]

    return {
        "total_products": total_products,
        "total_stock": total_stock,
        "total_orders": len(seller_orders),
        "sales_volume": sales_count,
        "earnings": round(earnings, 2),
        "seller_name": current_user.full_name or current_user.email,
        "monthly_earnings": monthly_earnings,
        "order_status_breakdown": order_status_breakdown
    }

@router.get("/products", response_model=List[ProductResponse])
def get_seller_products(
    current_user: User = Depends(RoleChecker(allowed_roles=["seller", "admin"])),
    db: Session = Depends(get_db)
):
    prod_repo = ProductRepository(db)
    products, _ = prod_repo.get_products(limit=500, seller_id=current_user.id)
    return products

@router.get("/orders", response_model=List[OrderResponse])
def get_seller_orders(
    current_user: User = Depends(RoleChecker(allowed_roles=["seller", "admin"])),
    db: Session = Depends(get_db)
):
    order_repo = OrderRepository(db)
    return order_repo.get_seller_orders(current_user.id)
