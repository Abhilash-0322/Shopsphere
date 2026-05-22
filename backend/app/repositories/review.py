from sqlalchemy.orm import Session
from backend.app.models.review import Review
from backend.app.schemas.review import ReviewCreate
from typing import List

class ReviewRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, user_id: int, obj_in: ReviewCreate) -> Review:
        db_obj = Review(
            user_id=user_id,
            product_id=obj_in.product_id,
            rating=obj_in.rating,
            comment=obj_in.comment
        )
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return db_obj

    def get_by_product_id(self, product_id: int) -> List[Review]:
        return self.db.query(Review).filter(Review.product_id == product_id).order_by(Review.created_at.desc()).all()
