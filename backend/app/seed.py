import logging
from sqlalchemy.orm import Session
from backend.app.core.database import SessionLocal, engine, Base
from backend.app.core.security import get_password_hash
from backend.app.models.user import User
from backend.app.models.product import Category, Product
from backend.app.models.inventory import Inventory

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("shopsphere.seeder")

def seed_db():
    db = SessionLocal()
    try:
        # Create all tables if they don't exist
        Base.metadata.create_all(bind=engine)
        logger.info("Database schemas verified/created.")

        # 1. Seed Users
        users_to_seed = [
            {"email": "admin@shopsphere.com", "full_name": "System Administrator", "role": "admin", "password": "password123"},
            {"email": "seller@shopsphere.com", "full_name": "Premium Merchant", "role": "seller", "password": "password123"},
            {"email": "customer@shopsphere.com", "full_name": "Abhilash Sharma", "role": "customer", "password": "password123"}
        ]
        
        seeded_users = {}
        for u_info in users_to_seed:
            user = db.query(User).filter(User.email == u_info["email"]).first()
            if not user:
                user = User(
                    email=u_info["email"],
                    hashed_password=get_password_hash(u_info["password"]),
                    full_name=u_info["full_name"],
                    role=u_info["role"],
                    is_active=True
                )
                db.add(user)
                db.commit()
                db.refresh(user)
                logger.info(f"Seeded user: {u_info['email']} with role {u_info['role']}")
            else:
                logger.info(f"User {u_info['email']} already exists.")
            seeded_users[u_info["role"]] = user

        # 2. Seed Categories
        categories_to_seed = [
            {"name": "Electronics", "slug": "electronics", "description": "Cutting-edge consumer tech, gadgets, and mechanical hardware."},
            {"name": "Fashion & Apparel", "slug": "fashion-apparel", "description": "Premium apparel, custom accessories, and leather goods."},
            {"name": "Smart Home", "slug": "smart-home", "description": "Intelligent utility items, automated thermostats, and designer lights."},
            {"name": "Fitness & Outdoors", "slug": "fitness-outdoors", "description": "Durable athletic gear, ecofriendly yoga mats, and insulated bottles."}
        ]

        seeded_categories = {}
        for c_info in categories_to_seed:
            cat = db.query(Category).filter(Category.slug == c_info["slug"]).first()
            if not cat:
                cat = Category(
                    name=c_info["name"],
                    slug=c_info["slug"],
                    description=c_info["description"]
                )
                db.add(cat)
                db.commit()
                db.refresh(cat)
                logger.info(f"Seeded category: {c_info['name']}")
            else:
                logger.info(f"Category {c_info['name']} already exists.")
            seeded_categories[c_info["slug"]] = cat

        # 3. Seed Products
        products_to_seed = [
            {
                "name": "Over-Ear ANC Headphones",
                "slug": "over-ear-anc-headphones",
                "description": "High-fidelity active noise-cancelling headphones featuring ergonomic memory-foam cushions, customized sound stages, and 45 hours of uninterrupted battery performance.",
                "price": 249.99,
                "image_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop",
                "category": seeded_categories["electronics"],
                "stock": 15
            },
            {
                "name": "Sleek RGB Mechanical Keyboard",
                "slug": "sleek-rgb-mechanical-keyboard",
                "description": "Premium layout hot-swappable mechanical keyboard configured with pre-lubed linear switches, custom doubleshot PBT keycaps, and custom dynamic ambient RGB lighting profiles.",
                "price": 129.50,
                "image_url": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=600&auto=format&fit=crop",
                "category": seeded_categories["electronics"],
                "stock": 8
            },
            {
                "name": "Full Grain Leather Wallet",
                "slug": "full-grain-leather-wallet",
                "description": "Minimalist hand-stitched wallet compiled using full-grain vegetable-tanned leather, incorporating RFID blocking technology, slot capacities for 8 cards, and active cash clips.",
                "price": 45.00,
                "image_url": "https://images.unsplash.com/photo-1627124765135-56c33fc36bcf?q=80&w=600&auto=format&fit=crop",
                "category": seeded_categories["fashion-apparel"],
                "stock": 25
            },
            {
                "name": "Wireless Charging Smart Stand",
                "slug": "wireless-charging-smart-stand",
                "description": "Intelligent MagSafe compatible aluminum charger dock featuring fast 15W dual device power distribution and sleek modern desktop profile.",
                "price": 69.99,
                "image_url": "https://images.unsplash.com/photo-1622445262465-2481c4574875?q=80&w=600&auto=format&fit=crop",
                "category": seeded_categories["electronics"],
                "stock": 2
            },
            {
                "name": "Intelligent Smart Thermostat",
                "slug": "intelligent-smart-thermostat",
                "description": "Wi-Fi enabled home thermostat that dynamically captures living space temperatures, schedules automated cooling adjustments, and interfaces with voice assist controllers.",
                "price": 189.99,
                "image_url": "https://images.unsplash.com/photo-1545259741-2ea3ebf61fa3?q=80&w=600&auto=format&fit=crop",
                "category": seeded_categories["smart-home"],
                "stock": 10
            },
            {
                "name": "Ecofriendly Cork Yoga Mat",
                "slug": "ecofriendly-cork-yoga-mat",
                "description": "Organic non-slip cork yoga mat featuring high cushioning thickness, custom target alignment patterns, and naturally antimicrobial properties.",
                "price": 55.00,
                "image_url": "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?q=80&w=600&auto=format&fit=crop",
                "category": seeded_categories["fitness-outdoors"],
                "stock": 30
            }
        ]

        seller_user = seeded_users["seller"]
        for p_info in products_to_seed:
            prod = db.query(Product).filter(Product.slug == p_info["slug"]).first()
            if not prod:
                prod = Product(
                    name=p_info["name"],
                    slug=p_info["slug"],
                    description=p_info["description"],
                    price=p_info["price"],
                    image_url=p_info["image_url"],
                    category_id=p_info["category"].id,
                    seller_id=seller_user.id
                )
                db.add(prod)
                db.commit()
                db.refresh(prod)
                
                # Create inventory entry
                inventory = Inventory(
                    product_id=prod.id,
                    quantity=p_info["stock"]
                )
                db.add(inventory)
                db.commit()
                logger.info(f"Seeded product: {p_info['name']} (Stock: {p_info['stock']})")
            else:
                logger.info(f"Product {p_info['name']} already exists.")

        # 4. Seed Reviews and Orders for beautiful analytics
        from backend.app.models.order import Order, OrderItem
        from backend.app.models.review import Review
        import datetime
        
        customer_user = seeded_users["customer"]
        all_products = db.query(Product).all()

        # Seed reviews
        logger.info("Seeding realistic user reviews...")
        review_comments = [
            "Absolutely fantastic product! Exceeded all my expectations. Highly recommended.",
            "Really good build quality and sleek design. Value for money is top notch.",
            "Decent purchase. Works as advertised, though delivery was a bit delayed.",
            "Incredible performance and great battery life. 5/5 stars!",
            "Elegantly designed and highly functional. Will definitely buy again."
        ]
        
        for idx, prod in enumerate(all_products):
            existing_reviews = db.query(Review).filter(Review.product_id == prod.id).all()
            if not existing_reviews:
                rating = 4 + (idx % 2)  # Alternate between 4 and 5 stars
                comment = review_comments[idx % len(review_comments)]
                review = Review(
                    user_id=customer_user.id,
                    product_id=prod.id,
                    rating=rating,
                    comment=comment,
                    created_at=datetime.datetime.utcnow() - datetime.timedelta(days=idx * 2)
                )
                db.add(review)
                logger.info(f"Seeded review for product: {prod.name}")
        db.commit()

        # Seed paid orders distributed across recent months of current year
        logger.info("Seeding historical monthly sales orders...")
        current_year = datetime.datetime.now().year
        current_month = datetime.datetime.now().month

        for month in range(1, current_month + 1):
            # Check if we already have seeded orders for this month
            start_date = datetime.datetime(current_year, month, 1)
            end_date = datetime.datetime(current_year, month, 28)
            existing_month_orders = db.query(Order).filter(
                Order.created_at >= start_date,
                Order.created_at <= end_date
            ).first()

            if not existing_month_orders:
                # Create a mock order for this month
                # Randomly pick 2 products
                import random
                sampled_prods = random.sample(all_products, min(len(all_products), 2))
                total_price = sum(float(p.price) for p in sampled_prods)

                order = Order(
                    user_id=customer_user.id,
                    status="delivered",
                    total_price=total_price,
                    shipping_address="123 Premium Way, Beverly Hills, CA 90210",
                    payment_status="paid",
                    payment_id=f"pay_mock_{month}_{current_year}",
                    created_at=datetime.datetime(current_year, month, 15, 12, 0, 0)
                )
                db.add(order)
                db.flush()

                for p in sampled_prods:
                    order_item = OrderItem(
                        order_id=order.id,
                        product_id=p.id,
                        quantity=1,
                        price=p.price
                    )
                    db.add(order_item)

                logger.info(f"Seeded paid order for month {month}/{current_year} totaling ${total_price:.2f}")
        
        db.commit()
        logger.info("Successfully completed database seeding!")
    except Exception as e:
        logger.error(f"Seeding failed: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
