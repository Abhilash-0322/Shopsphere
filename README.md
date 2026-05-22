# ShopSphere: Production-Grade Clean Architecture E-Commerce Platform

ShopSphere is a full-featured, scalable, production-grade e-commerce foundation engineered using strict **Clean Architecture** patterns. This repository delivers Iteration 1 of the platform, building the complete core backend engine, responsive web interfaces, full docker orchestrations, and robust transactional pipelines.

## 🚀 Key Highlights & Tech Stack

- **Backend Architecture**: FastAPI, Python, PostgreSQL, SQLAlchemy 2.0, Alembic, Redis (Graceful fallbacks).
- **Frontend Architecture**: Next.js (App Router), TypeScript, Zustand (Client State), TanStack Query (Server Caching), Tailwind CSS (Aesthetic glassmorphism UI).
- **Orchestration & DevOps**: Docker, Docker Compose, Nginx Reverse Proxy gateway, GitHub Actions CI.
- **AI-Ready Framework**: Formally decoupled interfaces mapping AI recommendations, assistant copilots, and semantic search (prepped for Iteration 2 integrations).

---

## 🏗️ Architecture Design System

ShopSphere strictly separates core domain layers to ensure testability, scaling boundaries, and modular pluggability.

```mermaid
graph TD
    A[Client Web View / Next.js] -->|HTTP Gateway / Nginx| B[FastAPI Controller Modules]
    B -->|Request Schema Validation| C[Services Layer]
    C -->|JWT RBAC Auth / Crypt / Cache| D[Core Utilities]
    C -->|Data Access Abstraction| E[Repositories Layer]
    E -->|SQLAlchemy 2.0 ORM| F[PostgreSQL database]
    C -->|Mock Payments & Notifications| G[Mock Gateway Services]
    C -->|Abstract Interfaces / Prepped| H[AI Coprocessor Placeholders]
```

### Decoupled Code Layout
- **`backend/app/core/`**: Configuration properties, security handlers (JWT & hashing), structured logging, logging middleware.
- **`backend/app/models/`**: Declarative SQLAlchemy entity schemas (User, Category, Product, Cart, Order, Review).
- **`backend/app/repositories/`**: Domain encapsulation isolating raw SQL and query definitions.
- **`backend/app/services/`**: Atomic transactions, payments settlements, stock deductions, and AI abstract boundaries.
- **`backend/app/modules/`**: FastAPI endpoint controllers and routers.
- **`frontend/app/`**: Next.js App Router folders, layouts, state providers, and server action queries.
- **`frontend/stores/`**: High-performance client-side state systems (Zustand).
- **`frontend/hooks/`**: Standard server hydration and query managers (TanStack Query).

---

## 🔑 Seeding & Default User Credentials

The database seeder automatically initializes the platform with three roles for complete end-to-end sandbox testing.

| Role | Email Address | Password | Intended Action |
|---|---|---|---|
| **Admin** | `admin@shopsphere.com` | `password123` | Control global platform settings and monitor logs. |
| **Seller** | `seller@shopsphere.com` | `password123` | Add custom products, track earnings, fulfill orders on the Seller Dashboard. |
| **Customer** | `customer@shopsphere.com` | `password123` | Browse catalog, toggle wishlist favorites, place orders, write review stars. |

---

## ⚡ Launch & Setup Instructions

Running the entire multi-container stack requires only one command. Docker Compose automatically boots PostgreSQL, seeds/creates structures, starts Redis, compiles Next.js assets, and binds the Nginx proxy gateway.

### Run in Docker
```bash
# Boot all containers (DB, Redis, Backend, Frontend, Nginx Proxy)
docker-compose up --build
```
Once booted, the Nginx gateway acts as a single ingress point:
- **ShopSphere Web Client**: [http://localhost](http://localhost)
- **Interactive Swagger Docs**: [http://localhost/docs](http://localhost/docs)
- **PostgreSQL Database Engine**: `localhost:5432`
- **Redis Cache Instance**: `localhost:6379`

### Run Locally (Development Fallback)
If you wish to run services locally without Docker:

**1. Start FastAPI Backend**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
# Export environment settings for SQLite fallback if Postgres is absent
export POSTGRES_SERVER=localhost
export REDIS_URL=redis://localhost:6379/0
uvicorn backend.app.main:app --reload --port 8000
```

**2. Seed Database**
```bash
python3 -m backend.app.seed
```

**3. Start Next.js Frontend**
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to browse.

---

## 🧠 AI Pluggable Design (Ready for Iteration 2)

All future AI systems are declared as high-level abstract interfaces in `backend/app/services/ai_placeholders.py`. In **Iteration 2**, these will integrate directly with LangChain, Gemini, or Vector DBs (Chroma/pgvector) without requiring changes to core routes:
- **`AIRecommendationSystem`**: Generates real-time suggestions based on user shopping history and reviews sentiment.
- **`AISemanticSearch`**: Implements vector search using text embeddings on product descriptions.
- **`AIAssistant`**: Conversational chat interface aiding user order tracking and merchant analytics queries.
