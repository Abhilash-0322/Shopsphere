from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional
from decimal import Decimal
from backend.app.schemas.product import ProductResponse

class OrderItemResponse(BaseModel):
    id: int
    product_id: Optional[int] = None
    quantity: int
    price: Decimal
    product: Optional[ProductResponse] = None

    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    shipping_address: str = Field(..., min_length=10)

class OrderStatusUpdate(BaseModel):
    status: str = Field(..., description="pending, processing, shipped, delivered, cancelled")
    payment_status: Optional[str] = None  # unpaid, paid, refunded

class OrderResponse(BaseModel):
    id: int
    user_id: int
    status: str
    total_price: Decimal
    shipping_address: str
    payment_status: str
    payment_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True
