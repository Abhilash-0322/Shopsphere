from fastapi import FastAPI, Depends, APIRouter
from fastapi.middleware.cors import CORSMiddleware
from backend.app.core.config import settings
from backend.app.core.logging import setup_logging
from backend.app.core.middleware import APILoggingMiddleware
from backend.app.core.database import Base, engine
from backend.app.services.auth import AuthService
from backend.app.services.ai_placeholders import (
    MockRecommendationService,
    MockAssistantService,
    MockSemanticSearchService,
    MockVisualSearchService,
    MockSentimentAnalysisService
)

# Modules Imports
from backend.app.modules.auth.router import router as auth_router
from backend.app.modules.products.router import router as products_router
from backend.app.modules.categories.router import router as categories_router
from backend.app.modules.cart.router import router as cart_router
from backend.app.modules.wishlist.router import router as wishlist_router
from backend.app.modules.orders.router import router as orders_router
from backend.app.modules.reviews.router import router as reviews_router
from backend.app.modules.seller.router import router as seller_router
from backend.app.modules.inventory.router import router as inventory_router
from backend.app.modules.notifications.router import router as notifications_router

# Setup Logging
setup_logging()

# Auto-initialize database tables for Iteration 1 simplicity
# In advanced stages, Alembic handles migrations. 
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="ShopSphere E-Commerce Production-Grade Backend Foundation",
    version="1.0.0",
    docs_url=f"{settings.API_V1_STR}/docs",
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom APILoggingMiddleware
app.add_middleware(APILoggingMiddleware)

# Root Welcome
@app.get("/")
def read_root():
    return {
        "message": "Welcome to ShopSphere API Gateway",
        "version": "1.0.0",
        "documentation": "/api/v1/docs"
    }

# Health Check Route
@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "ShopSphere Engine"}

# ----------------- AI Placeholder Router (Preparation for Iteration 2) -----------------
ai_router = APIRouter()

@ai_router.get("/recommendations")
def get_ai_recommendations(limit: int = 5, current_user = Depends(AuthService.get_current_user)):
    rec_service = MockRecommendationService()
    product_ids = rec_service.get_recommended_products(user_id=current_user.id, limit=limit)
    return {"recommended_product_ids": product_ids, "status": "iteration_2_placeholder"}

@ai_router.post("/chat")
def chat_with_assistant(query: str, current_user = Depends(AuthService.get_current_user)):
    assistant = MockAssistantService()
    return assistant.ask_assistant(user_id=current_user.id, conversation_history=[], query=query)

@ai_router.get("/semantic-search")
def ai_semantic_search(q: str):
    search_service = MockSemanticSearchService()
    product_ids = search_service.search_by_meaning(query=q)
    return {"matched_product_ids": product_ids, "status": "iteration_2_placeholder"}

@ai_router.post("/sentiment-analysis")
def review_sentiment_analysis(review_text: str):
    sentiment_service = MockSentimentAnalysisService()
    return sentiment_service.analyze_review_sentiment(review_text)

# ----------------- Register Routers under /api/v1 -----------------
app.include_router(auth_router, prefix=f"{settings.API_V1_STR}/auth", tags=["Authentication"])
app.include_router(products_router, prefix=f"{settings.API_V1_STR}/products", tags=["Catalog Products"])
app.include_router(categories_router, prefix=f"{settings.API_V1_STR}/categories", tags=["Catalog Categories"])
app.include_router(cart_router, prefix=f"{settings.API_V1_STR}/cart", tags=["Shopping Cart"])
app.include_router(wishlist_router, prefix=f"{settings.API_V1_STR}/wishlist", tags=["Shopping Wishlist"])
app.include_router(orders_router, prefix=f"{settings.API_V1_STR}/orders", tags=["Orders & Checkout"])
app.include_router(reviews_router, prefix=f"{settings.API_V1_STR}/reviews", tags=["Product Reviews"])
app.include_router(seller_router, prefix=f"{settings.API_V1_STR}/seller", tags=["Seller Management"])
app.include_router(inventory_router, prefix=f"{settings.API_V1_STR}/inventory", tags=["Inventory Control"])
app.include_router(notifications_router, prefix=f"{settings.API_V1_STR}/notifications", tags=["Notifications Trigger"])
app.include_router(ai_router, prefix=f"{settings.API_V1_STR}/ai", tags=["AI Coprocessor (Iteration 2 Preview)"])
