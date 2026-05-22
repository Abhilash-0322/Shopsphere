import re
from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.app.models.product import Product, Category
from backend.app.models.inventory import Inventory
from backend.app.schemas.product import ProductCreate, ProductUpdate, CategoryCreate
from typing import Optional, List, Tuple

def slugify(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^\w\s-]", "", text)
    text = re.sub(r"[\s_-]+", "-", text)
    return text.strip("-")

class ProductRepository:
    def __init__(self, db: Session):
        self.db = db

    # Category CRUD
    def get_category_by_id(self, category_id: int) -> Optional[Category]:
        return self.db.query(Category).filter(Category.id == category_id).first()

    def get_category_by_slug(self, slug: str) -> Optional[Category]:
        return self.db.query(Category).filter(Category.slug == slug).first()

    def get_category_by_name(self, name: str) -> Optional[Category]:
        return self.db.query(Category).filter(Category.name == name).first()

    def get_all_categories(self) -> List[Category]:
        return self.db.query(Category).all()

    def create_category(self, obj_in: CategoryCreate) -> Category:
        slug = slugify(obj_in.name)
        # Ensure unique slug
        orig_slug = slug
        count = 1
        while self.db.query(Category).filter(Category.slug == slug).first():
            slug = f"{orig_slug}-{count}"
            count += 1
            
        db_obj = Category(
            name=obj_in.name,
            slug=slug,
            description=obj_in.description
        )
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return db_obj

    # Product CRUD
    def get_by_id(self, product_id: int) -> Optional[Product]:
        return self.db.query(Product).filter(Product.id == product_id).first()

    def get_by_slug(self, slug: str) -> Optional[Product]:
        return self.db.query(Product).filter(Product.slug == slug).first()

    def create_product(self, obj_in: ProductCreate, seller_id: int) -> Product:
        slug = slugify(obj_in.name)
        # Ensure unique slug
        orig_slug = slug
        count = 1
        while self.db.query(Product).filter(Product.slug == slug).first():
            slug = f"{orig_slug}-{count}"
            count += 1

        db_obj = Product(
            name=obj_in.name,
            slug=slug,
            description=obj_in.description,
            price=obj_in.price,
            image_url=obj_in.image_url,
            category_id=obj_in.category_id,
            seller_id=seller_id
        )
        self.db.add(db_obj)
        self.db.flush()  # Retrieve ID before commit

        # Create inventory
        inventory_obj = Inventory(
            product_id=db_obj.id,
            quantity=obj_in.initial_stock
        )
        self.db.add(inventory_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return db_obj

    def update_product(self, db_obj: Product, obj_in: ProductUpdate) -> Product:
        update_data = obj_in.model_dump(exclude_unset=True)
        if "name" in update_data and update_data["name"]:
            slug = slugify(update_data["name"])
            orig_slug = slug
            count = 1
            while self.db.query(Product).filter(Product.slug == slug, Product.id != db_obj.id).first():
                slug = f"{orig_slug}-{count}"
                count += 1
            update_data["slug"] = slug

        for field, value in update_data.items():
            setattr(db_obj, field, value)
            
        self.db.commit()
        self.db.refresh(db_obj)
        return db_obj

    def delete_product(self, product_id: int) -> Optional[Product]:
        db_obj = self.get_by_id(product_id)
        if db_obj:
            self.db.delete(db_obj)
            self.db.commit()
        return db_obj

    def get_products(
        self,
        skip: int = 0,
        limit: int = 12,
        category_id: Optional[int] = None,
        search_query: Optional[str] = None,
        seller_id: Optional[int] = None,
        sort_by: Optional[str] = None
    ) -> Tuple[List[Product], int]:
        query = self.db.query(Product)
        
        if category_id:
            query = query.filter(Product.category_id == category_id)
        if seller_id:
            query = query.filter(Product.seller_id == seller_id)
        if search_query:
            query = query.filter(
                (Product.name.ilike(f"%{search_query}%")) | 
                (Product.description.ilike(f"%{search_query}%"))
            )
            
        # Apply sorting
        if sort_by == "price_asc":
            query = query.order_by(Product.price.asc())
        elif sort_by == "price_desc":
            query = query.order_by(Product.price.desc())
        elif sort_by == "newest":
            query = query.order_by(Product.created_at.desc())
        else:
            query = query.order_by(Product.created_at.desc())

        total = query.count()
        items = query.offset(skip).limit(limit).all()
        
        # Hydrate stock information from related inventory
        for item in items:
            item.stock = item.inventory.quantity if item.inventory else 0

        return items, total
