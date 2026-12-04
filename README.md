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

The frontend is a Vite application in `frontend/`. It reads `VITE_API_BASE_URL` from the repository-root `.env` file and defaults to `http://127.0.0.1:8000/api` when the variable is unset. Set it to your backend URL ending in `/api`:

```env
VITE_API_BASE_URL=https://your-backend.vercel.app/api
```

For Vercel deployments, add `VITE_API_BASE_URL` to the **frontend project's** Environment Variables and redeploy after changing it.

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

The backend uses SQLite by default for local development. For deployment, configure `DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, and a persistent PostgreSQL `DATABASE_URL`. JWTs are stored in browser localStorage for this demo; production deployments should consider HttpOnly secure cookies and additional abuse controls such as signup/login rate limiting.

## Deploy on Vercel (Hobby)

Vercel supports both Vite SPAs and Django apps. Create **two Vercel projects** from this GitHub repository so each can use its own root directory:

1. **Frontend:** Set the Root Directory to `frontend`. Vercel detects Vite; use `npm run build` and `dist` if prompted. Set `VITE_API_BASE_URL` to the backend URL ending in `/api` once that URL is known, for example `https://<backend-project>.vercel.app/api`.
2. **Backend:** Create another project from the same repository and set its Root Directory to `backend`. Vercel detects Django from `manage.py`. Add these environment variables for Production:
   - `DJANGO_SECRET_KEY` — a unique, random Django secret.
   - `DJANGO_DEBUG` — `false`.
   - `DJANGO_ALLOWED_HOSTS` — the backend hostname only, without `https://` (for example, `<backend-project>.vercel.app`).
   - `CORS_ALLOWED_ORIGINS` — the exact frontend origin, including `https://` (for example, `https://<frontend-project>.vercel.app`).
   - `DATABASE_URL` — a PostgreSQL connection URL from a persistent database provider.
3. After both projects have their production domains, confirm the frontend API URL and backend CORS origin match those domains. Add preview domains to `CORS_ALLOWED_ORIGINS` only if you need frontend preview deployments to call the API.
4. Initialize the production database once. From the project root in PowerShell, set the same database URL and Django settings used by the backend project, then run:

   ```powershell
   $env:DATABASE_URL = "<production PostgreSQL connection URL>"
   $env:DJANGO_SECRET_KEY = "<the backend DJANGO_SECRET_KEY>"
   $env:DJANGO_DEBUG = "false"
   $env:DJANGO_ALLOWED_HOSTS = "<backend-project>.vercel.app"
   $env:CORS_ALLOWED_ORIGINS = "https://<frontend-project>.vercel.app"
   backend\.venv\Scripts\python.exe backend\manage.py migrate
   backend\.venv\Scripts\python.exe backend\manage.py import_products
   backend\.venv\Scripts\python.exe backend\manage.py seed_demo_data
   ```

Vercel Functions are serverless, so the local SQLite database is not suitable for persistent customer and order data. Use a managed PostgreSQL database; its free-tier limits and terms are separate from Vercel's Hobby plan. Keep all secrets in Vercel's Environment Variables settings, not in Git. For current setup details and plan limits, see [Vercel's Vite guide](https://vercel.com/docs/frameworks/frontend/vite), [Django guide](https://vercel.com/docs/frameworks/full-stack/django), [Hobby pricing](https://vercel.com/pricing), and [Function limits](https://vercel.com/docs/functions/limitations).

Create a staff account with `backend\.venv\Scripts\python.exe backend\manage.py createsuperuser --username admin@example.com --email admin@example.com`. Sign in through the storefront; staff users are directed to `/admin`.

`seed_demo_data` adds sample customers, orders, and support tickets for the admin dashboard. It is safe to rerun and creates demo-only customer accounts with unusable passwords.

---
## Live Demo

[PrimeCart – Visit Website](https://prime-cart-frontend-47k05i814-lakhipunia123-7957s-projects.vercel.app/)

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
