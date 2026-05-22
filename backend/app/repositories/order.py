from sqlalchemy.orm import Session
from backend.app.models.order import Order, OrderItem
from backend.app.models.product import Product
from typing import List, Optional

class OrderRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, order_id: int) -> Optional[Order]:
        return self.db.query(Order).filter(Order.id == order_id).first()

    def get_user_orders(self, user_id: int) -> List[Order]:
        return self.db.query(Order).filter(Order.user_id == user_id).order_by(Order.created_at.desc()).all()

    def create_order(self, user_id: int, total_price: float, shipping_address: str) -> Order:
        db_order = Order(
            user_id=user_id,
            total_price=total_price,
            shipping_address=shipping_address,
            status="pending",
            payment_status="unpaid"
        )
        self.db.add(db_order)
        self.db.commit()
        self.db.refresh(db_order)
        return db_order

    def create_order_item(self, order_id: int, product_id: int, quantity: int, price: float) -> OrderItem:
        db_item = OrderItem(
            order_id=order_id,
            product_id=product_id,
            quantity=quantity,
            price=price
        )
        self.db.add(db_item)
        self.db.commit()
        self.db.refresh(db_item)
        return db_item

    def update_order_status(self, order: Order, status: str, payment_status: Optional[str] = None) -> Order:
        order.status = status
        if payment_status:
            order.payment_status = payment_status
        self.db.commit()
        self.db.refresh(order)
        return order

    # Seller queries to show orders associated with their catalog
    def get_seller_orders(self, seller_id: int) -> List[Order]:
        return self.db.query(Order)\
            .join(OrderItem)\
            .join(Product)\
            .filter(Product.seller_id == seller_id)\
            .distinct()\
            .order_by(Order.created_at.desc())\
            .all()
        
    def get_all_orders(self) -> List[Order]:
        return self.db.query(Order).order_by(Order.created_at.desc()).all()
