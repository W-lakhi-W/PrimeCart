# 🛒 PrimeCart

A responsive React e-commerce storefront with a Django REST backend. PrimeCart lets shoppers browse products, manage a cart and wishlist, create an account, and place and track orders. Staff users also have access to a product and order management dashboard.

## Backend setup

The Django REST Framework backend is in `backend/`. It provides the product catalog, JWT authentication, customer orders, support tickets, and staff administration APIs. Product responses retain the shape expected by the React storefront. Checkout totals and stock are validated by the server.

### Start the backend (Windows PowerShell)

```powershell
py -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
backend\.venv\Scripts\python.exe backend\manage.py migrate
backend\.venv\Scripts\python.exe backend\manage.py import_products
backend\.venv\Scripts\python.exe backend\manage.py seed_demo_data
backend\.venv\Scripts\python.exe backend\manage.py runserver
```

In another terminal, start the frontend:

```powershell
Set-Location frontend
npm install
npm run dev
```

The frontend is a Vite application in `frontend/`. It calls `http://127.0.0.1:8000/api` by default. To use a different backend, create `frontend/.env` with:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

### API endpoints

- `GET /api/products/?limit=100&skip=0` — catalog; supports `q`, `category`, and `sort` filters.
- `GET /api/products/<id>/` — product detail.
- `GET /api/categories/` — distinct product categories.
- `POST /api/auth/signup/` — create an account with `fullName`, `email`, and `password`; returns access and refresh JWTs.
- `POST /api/auth/login/` — exchange `email` and `password` for JWTs.
- `POST /api/auth/refresh/` — refresh the access token using `refresh`.
- `POST /api/auth/logout/` — blacklist the refresh token. Send it in the request body.
- `GET /api/auth/me/` — get the authenticated account profile.
- `GET /api/orders/` — list the authenticated user's orders.
- `POST /api/orders/` — place an order. Requires `Authorization: Bearer <access>`. Send `customer` (`fullName`, `email`, `phone`, `address`) and `products` (array of `{id, quantity}`). The server validates stock and calculates totals.
- `GET /api/orders/<orderId>/` and `PATCH /api/orders/<orderId>/` — view or cancel one of the authenticated user's orders. Cancelling restores inventory.
- `/admin/` — Django admin for managing products and reviewing orders.
- `POST /api/support/tickets/` — authenticated customers can send support requests.
- `/api/admin/` — staff-only dashboard, product management, homepage placement, order management, customer list, and ticket inbox APIs.
- `backend\.venv\Scripts\python.exe backend\manage.py test store` — run backend API tests from the project root.

The backend uses SQLite by default. In development, CORS allows localhost frontend origins on any port so Vite's fallback port works. Before deployment, configure `DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS`, and the exact `CORS_ALLOWED_ORIGINS`. JWTs are stored in browser localStorage for this demo; production deployments should consider HttpOnly secure cookies, HTTPS, and additional abuse controls such as signup/login rate limiting.

Create a staff account with `backend\.venv\Scripts\python.exe backend\manage.py createsuperuser --username admin@example.com --email admin@example.com`. Sign in through the storefront; staff users are directed to `/admin`.

`seed_demo_data` adds sample customers, orders, and support tickets for the admin dashboard. It is safe to rerun and creates demo-only customer accounts with unusable passwords.

---
## 🌐 Live Demo

👉 

## 📸 Screenshots

|  |  |
|---|---|
| <img src="Screenshot1.png" alt="PrimeCart screenshot 1" width="100%"> | <img src="Screenshot2.png" alt="PrimeCart screenshot 2" width="100%"> |
| <img src="Screenshot3.png" alt="PrimeCart screenshot 3" width="100%"> | <img src="Screenshot4.png" alt="PrimeCart screenshot 4" width="100%"> |
| <img src="Screenshot5.png" alt="PrimeCart screenshot 5" width="100%"> | <img src="Screenshot6.png" alt="PrimeCart screenshot 6" width="100%"> |
| <img src="Screenshot7.png" alt="PrimeCart screenshot 7" width="100%"> | <img src="Screenshot8.png" alt="PrimeCart screenshot 8" width="100%"> |

## ✨ Features

### 🏠 Home
- Modern Hero Section
- Flash Sale with Live Countdown
- Product Categories
- Featured Products
- Trending Products
- Why Choose PrimeCart Section

### 🛍 Products
- Product Listing
- Search Products
- Category Filter
- Product Details Page
- Product Image Gallery

### ❤️ Wishlist
- Add to Wishlist
- Remove from Wishlist
- Wishlist data stored using LocalStorage

### 🛒 Shopping Cart
- Add to Cart
- Remove from Cart
- Increase / Decrease Quantity
- Cart Summary
- Persistent Cart using LocalStorage

### 📦 Orders
- Checkout Page
- Billing Form
- Place Order
- My Orders
- Order Details
- Order Tracking Timeline
- Orders stored against the signed-in customer

### 🔐 Accounts
- JWT signup and login
- Automatic access-token refresh
- Sign out and refresh-token revocation
- Authenticated order history and checkout

### ⚡ User Experience
- Responsive Design
- Persistent light/dark theme
- Distinct card surfaces in dark mode
- Skeleton Loader
- Toast Notifications
- Custom 404 Page
- Identical concurrent API reads are deduplicated

---

# 🛠 Tech Stack

### Frontend

- React.js
- React Router DOM
- Redux Toolkit
- Axios
- Tailwind CSS

### State Management

- Redux Toolkit

### API

- Django REST Framework

### Storage

- LocalStorage for browser preferences, cart, wishlist, and demo auth tokens
- SQLite for products, customers, orders, and support tickets

---

# 📁 Project Structure

```
PrimeCart/
├── backend/                 # Django project and REST API
│   ├── config/               # Django settings and URL configuration
│   ├── store/                # Models, APIs, migrations, and tests
│   ├── manage.py
│   └── requirements.txt
└── frontend/                # React/Vite application
    ├── public/               # Static assets
    ├── src/                  # Pages, components, Redux state, and API client
    ├── package.json
    └── vite.config.js
```

---

# 🚀 Getting Started


### Navigate to Project

```bash
cd PrimeCart
```

### Frontend commands

```bash
cd frontend
npm install
npm run dev
npm run lint
npm run build
```

---

# 🎯 Key Highlights

- Reusable React Components
- Dynamic Routing
- Redux Toolkit State Management
- Persistent Cart and Wishlist
- JWT Authentication
- API Integration
- Clean Folder Structure
- Responsive UI
- Modular Architecture

---

# 💡 Challenges Faced

While building PrimeCart, the biggest challenge was managing application state across multiple pages.

To solve this, Redux Toolkit is used for centralized state management. Cart and wishlist data persist in LocalStorage, while authenticated orders are stored in the Django database.

---

# 📚 What I Learned

- Building reusable React components
- Managing global state with Redux Toolkit
- Working with REST APIs
- Implementing LocalStorage persistence
- Creating scalable folder structures
- Handling dynamic routing
- Improving user experience with loaders and toast notifications


---

# 👨‍💻 Author

**Lakhwinder Singh**

Built with ❤️ using React.js and Django
