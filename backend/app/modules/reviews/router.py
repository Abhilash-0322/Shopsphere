from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.schemas.review import ReviewCreate, ReviewResponse
from backend.app.repositories.review import ReviewRepository
from backend.app.repositories.product import ProductRepository
from backend.app.services.auth import AuthService
from backend.app.models.user import User
from typing import List

router = APIRouter()

@router.get("/product/{product_id}", response_model=List[ReviewResponse])
def get_product_reviews(product_id: int, db: Session = Depends(get_db)):
    repo = ReviewRepository(db)
    reviews = repo.get_by_product_id(product_id)
    
    # Hydrate user names for frontend display
    response_items = []
    for r in reviews:
        response_items.append({
            "id": r.id,
            "user_id": r.user_id,
            "product_id": r.product_id,
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at,
            "user_name": r.user.full_name or r.user.email
        })
    return response_items

@router.post("/", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
def create_review(
    obj_in: ReviewCreate,
    current_user: User = Depends(AuthService.get_current_user),
    db: Session = Depends(get_db)
):
    # Verify product exists
    prod_repo = ProductRepository(db)
    product = prod_repo.get_by_id(obj_in.product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="The product you are trying to review does not exist."
        )

    repo = ReviewRepository(db)
    review = repo.create(user_id=current_user.id, obj_in=obj_in)
    
    # Format return model
    return {
        "id": review.id,
        "user_id": review.user_id,
        "product_id": review.product_id,
        "rating": review.rating,
        "comment": review.comment,
        "created_at": review.created_at,
        "user_name": current_user.full_name or current_user.email
    }
