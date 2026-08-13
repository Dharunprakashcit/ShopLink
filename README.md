# ShopLink E-Commerce (MySQL / React / Node)

Admin panel + customer portal built with HTML/CSS, React (Vite), Node.js/Express, and MySQL (Sequelize).

## Structure
- `server/` — Express REST API + MySQL (Sequelize) models for users, products, orders, order items. JWT auth, role-based admin routes.
- `client/` — React SPA (Vite) with the customer storefront and an `/admin` panel gated to admin users.

## Setup

### 1. MySQL
Install MySQL locally and make sure it's running. Create a database (or let Sequelize create tables in an existing empty one):
```sql
CREATE DATABASE ecommerce;
```

### 2. Backend
```bash
cd server
npm install
cp .env.example .env   # set DB_USER / DB_PASSWORD / DB_NAME to match your local MySQL
npm run seed             # creates tables, sample products + an admin user (admin@example.com / admin123)
npm run dev               # starts API on http://localhost:5000
```

### 3. Frontend
```bash
cd client
npm install
npm run dev               # starts app on http://localhost:5173 (proxies /api to the backend)
```

### 4. Try it
- Register a customer account, browse products, add to cart, checkout.
- Log in as `admin@example.com` / `admin123` and visit `/admin` to manage products and order statuses.
