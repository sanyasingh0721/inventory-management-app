# Inventory & Order Management System

A production-ready, fully containerized full-stack application for managing products, customers, orders, and inventory.

## 🚀 Live Deployment

| | Link |
|---|---|
| **Frontend** | https://inventory-management-app-tau-two.vercel.app |
| **Backend API** | https://ims-backend-wqi1.onrender.com |
| **API Docs** | https://ims-backend-wqi1.onrender.com/docs |
| **GitHub Repo** | https://github.com/sanyasingh0721/inventory-management-app |
| **Docker Hub** | https://hub.docker.com/r/sanya0725/ims-backend |

> ⚠️ Backend is on Render free tier — first request may take ~50 seconds to wake up.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, React Router, Axios |
| Backend | Python 3.12, FastAPI, SQLAlchemy |
| Database | PostgreSQL 16 |
| Containerization | Docker, Docker Compose |

## Business Rules Implemented

- ✅ Product SKU must be unique
- ✅ Customer email must be unique
- ✅ Stock quantity cannot be negative
- ✅ Orders rejected when inventory is insufficient
- ✅ Creating an order automatically deducts stock
- ✅ Deleting an order automatically restores stock
- ✅ Order total calculated automatically by backend
- ✅ Proper HTTP status codes (200, 201, 204, 400, 404)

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
| GET | `/docs` | Swagger UI |

## Local Development (Docker)

```bash
# 1. Clone the repository
git clone https://github.com/sanyasingh0721/inventory-management-app.git
cd inventory-management-app

# 2. Copy environment variables
cp .env.example .env

# 3. Build and start all services
docker compose up --build

# 4. Access the application
# Frontend:  http://localhost:3000
# Backend:   http://localhost:8000
# API Docs:  http://localhost:8000/docs
```

## Docker Hub

```bash
docker pull sanya0725/ims-backend
```
