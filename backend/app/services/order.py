from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from backend.app.repositories.cart import CartRepository
from backend.app.repositories.order import OrderRepository
from backend.app.repositories.product import ProductRepository
from backend.app.models.order import Order
from decimal import Decimal

class OrderService:
    def __init__(self, db: Session):
        self.db = db
        self.cart_repo = CartRepository(db)
        self.order_repo = OrderRepository(db)
        self.product_repo = ProductRepository(db)

    def place_order(self, user_id: int, shipping_address: str) -> Order:
        # 1. Fetch Cart Items
        cart_items = self.cart_repo.get_user_cart(user_id)
        if not cart_items:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot place order with an empty shopping cart"
            )

        # 2. Audit and Deduct Inventory within atomic transaction
        total_price = Decimal("0.00")
        items_to_create = []

        try:
            for cart_item in cart_items:
                product = cart_item.product
                if not product:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail="One of the products in your cart no longer exists"
                    )

                # Check inventory
                inventory = product.inventory
                if not inventory or inventory.quantity < cart_item.quantity:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Insufficient inventory for product: '{product.name}'. Available: {inventory.quantity if inventory else 0}, Requested: {cart_item.quantity}"
                    )

                # Deduct stock
                inventory.quantity -= cart_item.quantity
                
                # Increment price calculation
                item_total = Decimal(str(product.price)) * cart_item.quantity
                total_price += item_total
                
                items_to_create.append({
                    "product_id": product.id,
                    "quantity": cart_item.quantity,
                    "price": product.price
                })

            # 3. Create Main Order Record
            order = self.order_repo.create_order(
                user_id=user_id,
                total_price=float(total_price),
                shipping_address=shipping_address
            )

            # 4. Create Order Items Linked to Order
            for item in items_to_create:
                self.order_repo.create_order_item(
                    order_id=order.id,
                    product_id=item["product_id"],
                    quantity=item["quantity"],
                    price=float(item["price"])
                )

            # 5. Clear User's Cart
            self.cart_repo.clear_cart(user_id)
            
            # Commit the transaction
            self.db.commit()
            self.db.refresh(order)
            return order

        except HTTPException:
            self.db.rollback()
            raise
        except Exception as e:
            self.db.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"An error occurred while finalizing your order: {str(e)}"
            )
