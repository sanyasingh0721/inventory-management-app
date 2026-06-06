# Inventory & Order Management System

A production-ready, fully containerized full-stack application for managing products, customers, orders, and inventory.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, React Router, Axios |
| Backend | Python 3.12, FastAPI, SQLAlchemy |
| Database | PostgreSQL 16 |
| Containerization | Docker, Docker Compose |

---

## Project Structure

```
inventory-system/
├── backend/
│   ├── main.py          # FastAPI app + all route handlers
│   ├── models.py        # SQLAlchemy ORM models
│   ├── schemas.py       # Pydantic request/response schemas
│   ├── crud.py          # Database operations
│   ├── database.py      # DB connection & session
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .dockerignore
├── frontend/
│   ├── src/
│   │   ├── api/client.js      # Axios API layer
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── Customers.jsx
│   │   │   └── Orders.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── nginx.conf
│   ├── Dockerfile
│   └── .dockerignore
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Business Rules Implemented

- ✅ Product SKU must be unique (enforced at DB + API level)
- ✅ Customer email must be unique (enforced at DB + API level)
- ✅ Stock quantity cannot be negative (validated in Pydantic schema)
- ✅ Orders are rejected when inventory is insufficient (checked per-item before commit)
- ✅ Creating an order **automatically deducts** stock for each product
- ✅ Deleting an order **automatically restores** stock
- ✅ Order total is **calculated automatically** by the backend (unit price × quantity)
- ✅ All APIs return appropriate HTTP status codes (200, 201, 204, 400, 404)
- ✅ All request data is validated via Pydantic before processing

---

## API Endpoints

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List all products |
| GET | `/api/products/{id}` | Get product by ID |
| POST | `/api/products` | Create product |
| PUT | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/customers` | List all customers |
| GET | `/api/customers/{id}` | Get customer by ID |
| POST | `/api/customers` | Create customer |
| PUT | `/api/customers/{id}` | Update customer |
| DELETE | `/api/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | List all orders |
| GET | `/api/orders/{id}` | Get order with items |
| POST | `/api/orders` | Place order (validates & deducts stock) |
| PUT | `/api/orders/{id}/status` | Update order status |
| DELETE | `/api/orders/{id}` | Cancel order (restores stock) |

### Other
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats` | Dashboard summary stats |
| GET | `/health` | Health check |
| GET | `/docs` | Auto-generated Swagger UI |

---

## Local Development (Docker)

### Prerequisites
- Docker Desktop (or Docker Engine + Docker Compose)
- Git

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/inventory-system.git
cd inventory-system

# 2. Copy and configure environment variables
cp .env.example .env
# Edit .env with your preferred passwords (optional for local dev)

# 3. Build and start all services
docker compose up --build

# 4. Access the application
# Frontend:  http://localhost:3000
# Backend:   http://localhost:8000
# API Docs:  http://localhost:8000/docs
```

To stop:
```bash
docker compose down
# To also remove the database volume:
docker compose down -v
```

---

## Local Development (Without Docker)

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set environment variable
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/inventory_db

uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
# Set VITE_API_URL=http://localhost:8000 in .env.local
npm run dev
```

---

## Deployment Guide

### Backend → Render

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo, select the `backend/` directory
4. Settings:
   - **Runtime**: Docker
   - **Dockerfile path**: `./backend/Dockerfile`
5. Add environment variables:
   ```
   DATABASE_URL=postgresql://USER:PASS@HOST:PORT/DBNAME
   ```
6. For the database: Render → New → PostgreSQL (free tier)
7. Copy the **Internal Database URL** into `DATABASE_URL`
8. Deploy → note your backend URL: `https://your-app.onrender.com`

### Backend → Railway (Alternative)

```bash
# Install Railway CLI
npm install -g @railway/cli
railway login
railway init
railway up
# Add PostgreSQL plugin in Railway dashboard
# Set DATABASE_URL environment variable
```

### Frontend → Vercel

```bash
# Install Vercel CLI
npm install -g vercel
cd frontend
vercel
# When prompted:
#   Framework: Vite
#   Build Command: npm run build
#   Output Directory: dist
```

Set environment variable in Vercel dashboard:
```
VITE_API_URL=https://your-backend.onrender.com
```

Redeploy after setting the env var.

### Frontend → Netlify (Alternative)

1. Go to [netlify.com](https://netlify.com) → Add new site → Import from Git
2. Build settings:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
3. Environment variables → Add `VITE_API_URL=https://your-backend.onrender.com`
4. Add `frontend/_redirects` file with: `/* /index.html 200`

---

## Docker Hub

### Push backend image

```bash
# Build
docker build -t YOUR_DOCKERHUB_USERNAME/ims-backend:latest ./backend

# Login
docker login

# Push
docker push YOUR_DOCKERHUB_USERNAME/ims-backend:latest
```

Image will be available at:
`https://hub.docker.com/r/YOUR_DOCKERHUB_USERNAME/ims-backend`

---

## Submission Checklist

- [ ] GitHub repository link
- [ ] Docker Hub image link: `docker pull YOUR_USERNAME/ims-backend`
- [ ] Live frontend URL (Vercel/Netlify)
- [ ] Live backend API URL (Render/Railway) — test `/health` and `/docs`

---

## Sample API Requests

### Create a product
```bash
curl -X POST http://localhost:8000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop Pro","sku":"LAP-001","price":75000,"stock_quantity":50,"category":"Electronics"}'
```

### Create a customer
```bash
curl -X POST http://localhost:8000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"name":"Priya Sharma","email":"priya@example.com","phone":"+91 98765 43210"}'
```

### Place an order
```bash
curl -X POST http://localhost:8000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"customer_id":1,"items":[{"product_id":1,"quantity":2}]}'
```
