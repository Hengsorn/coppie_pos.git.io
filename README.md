# ☕ Coppie POS — Full-Stack Setup Guide

A complete coffee shop Point-of-Sale system built with **React + Vite** (frontend) and **Node.js/Express + MySQL** (backend).

---

## Project Structure

```
coppie/
├── frontend/               # React + Vite app
│   ├── src/
│   │   ├── App.jsx         # Main component (UI + state)
│   │   ├── components/
│   │   │   ├── ProductCard.jsx
│   │   │   └── BillPanel.jsx
│   │   ├── hooks/
│   │   │   └── useCart.js  # Cart state logic
│   │   ├── services/
│   │   │   └── api.js      # Fetch wrapper for backend
│   │   └── data/
│   │       └── products.js # Dummy data (fallback)
│   ├── index.html
│   └── vite.config.js      # Proxy /api → backend
│
└── backend/                # Express API
    ├── server.js           # Entry point
    ├── config/db.js        # MySQL connection pool
    ├── controllers/
    │   ├── productController.js
    │   └── orderController.js
    ├── routes/
    │   ├── products.js
    │   └── orders.js
    ├── schema.sql          # DB schema + seed data
    └── .env.example        # Environment variables
```

---

## Step 1 — Database Setup

```bash
# Create the database and tables
mysql -u root -p < backend/schema.sql
```

---

## Step 2 — Backend Setup

```bash
cd backend

# Copy and fill in your DB credentials
cp .env.example .env
# Edit .env: set DB_PASSWORD etc.

npm install
npm run dev          # Starts on http://localhost:4000
```

**API Endpoints:**

| Method | Route              | Description           |
|--------|--------------------|-----------------------|
| GET    | /api/products      | List all products     |
| GET    | /api/products/:id  | Single product        |
| GET    | /api/orders        | List all orders       |
| GET    | /api/orders/:id    | Single order + items  |
| POST   | /api/orders        | Create new order      |
| GET    | /api/health        | Health check          |

**POST /api/orders body:**
```json
{
  "total_items": 3,
  "total_price": 57.02,
  "items": [
    {
      "product_id": 1,
      "name": "Caramel Cappuccino",
      "qty": 2,
      "size": "L",
      "unit_price": 24.50
    }
  ]
}
```

---

## Step 3 — Frontend Setup

```bash
cd frontend

npm install
npm run dev          # Starts on http://localhost:3000
```

> Vite proxies all `/api` calls to `http://localhost:4000` automatically.
> If the backend is not running, the app gracefully falls back to local dummy data.

---

## How It All Connects

```
Browser (React)
  │
  ├─ GET /api/products  →  Express  →  SELECT * FROM products
  │
  └─ POST /api/orders   →  Express  →  BEGIN TRANSACTION
                                        INSERT orders
                                        INSERT order_items (×n)
                                        UPDATE products SET stock -= qty
                                        COMMIT
```

---

## Features

- ✅ **Step 1** — Full UI (sidebar, product grid, bill panel, filters, search)
- ✅ **Step 2** — Cart state: add/remove, qty, size, live totals, sold-out guard
- ✅ **Step 3** — Express REST API with controllers + routes
- ✅ **Step 4** — MySQL schema with 3 tables + views + seed data
- ✅ **Step 5** — Frontend ↔ Backend via fetch; graceful fallback to dummy data
