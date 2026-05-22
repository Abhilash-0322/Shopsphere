from sqlalchemy.orm import Session
from backend.app.models.cart import CartItem, WishlistItem
from typing import List, Optional

class CartRepository:
    def __init__(self, db: Session):
        self.db = db

    # Cart Operations
    def get_user_cart(self, user_id: int) -> List[CartItem]:
        return self.db.query(CartItem).filter(CartItem.user_id == user_id).all()

    def get_cart_item(self, user_id: int, product_id: int) -> Optional[CartItem]:
        return self.db.query(CartItem).filter(
            CartItem.user_id == user_id,
            CartItem.product_id == product_id
        ).first()

    def add_to_cart(self, user_id: int, product_id: int, quantity: int = 1) -> CartItem:
        db_item = self.get_cart_item(user_id, product_id)
        if db_item:
            db_item.quantity += quantity
        else:
            db_item = CartItem(user_id=user_id, product_id=product_id, quantity=quantity)
            self.db.add(db_item)
        
        self.db.commit()
        self.db.refresh(db_item)
        return db_item

    def update_cart_quantity(self, user_id: int, product_id: int, quantity: int) -> Optional[CartItem]:
        db_item = self.get_cart_item(user_id, product_id)
        if db_item:
            db_item.quantity = quantity
            self.db.commit()
            self.db.refresh(db_item)
        return db_item

    def remove_from_cart(self, user_id: int, product_id: int) -> bool:
        db_item = self.get_cart_item(user_id, product_id)
        if db_item:
            self.db.delete(db_item)
            self.db.commit()
            return True
        return False

    def clear_cart(self, user_id: int) -> None:
        self.db.query(CartItem).filter(CartItem.user_id == user_id).delete()
        self.db.commit()

    # Wishlist Operations
    def get_user_wishlist(self, user_id: int) -> List[WishlistItem]:
        return self.db.query(WishlistItem).filter(WishlistItem.user_id == user_id).all()

    def get_wishlist_item(self, user_id: int, product_id: int) -> Optional[WishlistItem]:
        return self.db.query(WishlistItem).filter(
            WishlistItem.user_id == user_id,
            WishlistItem.product_id == product_id
        ).first()

    def add_to_wishlist(self, user_id: int, product_id: int) -> WishlistItem:
        db_item = self.get_wishlist_item(user_id, product_id)
        if not db_item:
            db_item = WishlistItem(user_id=user_id, product_id=product_id)
            self.db.add(db_item)
            self.db.commit()
            self.db.refresh(db_item)
        return db_item

    def remove_from_wishlist(self, user_id: int, product_id: int) -> bool:
        db_item = self.get_wishlist_item(user_id, product_id)
        if db_item:
            self.db.delete(db_item)
            self.db.commit()
            return True
        return False
