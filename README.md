# SportSphere — AI-Powered Sports Equipment Shopping Platform

SportSphere is a production-ready, full-stack MERN e-commerce platform built for sports athletes, academies, and everyday fitness enthusiasts. Inspired by modern athletic storefronts like Nike, Adidas, and Decathlon, it pairs a responsive React + Tailwind CSS frontend with a secure Express + MongoDB REST API, role-based Admin Command Center, and an AI Shopping Assistant backed by live inventory search.

---

## Features

### Customer Experience
- **15 Full Customer Pages**: Home, Shop All, Categories Directory, Product Details, Login, Register, Cart, Wishlist, Checkout, My Orders, Profile, About Us, Contact Us, FAQ, and 404.
- **8 Sports Categories & 32 Subcategories**: Cricket Equipment, Football Equipment, Badminton, Basketball, Gym & Fitness, Running, Volleyball, and Sports Accessories.
- **Live Filtering & Search**: Search by keyword/brand, filter by category/subcategory and INR price range, sort by popularity/price/rating/newest, and paginate smoothly.
- **Persistent Cart & Wishlist**: Guest carts sync cleanly via `localStorage` and automatically merge into MongoDB upon login.
- **Reviews & Ratings**: Authenticated customers can publish reviews, automatically recalculating product ratings.
- **Checkout & Order Tracking**: Supports **Cash on Delivery (COD)** and **Simulated Online Payment (Demo/Assessment Only)**, server-side stock validation, atomic stock deduction, and order cancellation with stock restoration.

### AI Features
- **AI Shopping Chatbot**: Parses natural language queries including INR budgets (e.g., *"Suggest cricket bats under ₹2000"*) and returns real matching products from MongoDB.
- **Smart Product Finder**: Interactive wizard matching Sport + Max Budget + Skill Level.
- **Personalized Recommendations**: Suggests relevant equipment based on browsing history and preferences.
- **Secure Backend Integration**: Uses `GEMINI_API_KEY` or `OPENAI_API_KEY` on the backend only (never exposed to the frontend), with a built-in **Rule-Based Smart Matcher Fallback** when no external AI key is set.

### Admin Dashboard (`/admin`)
- Server-verified RBAC (`protect` + `adminOnly` middleware). Customers cannot self-register as admins.
- **KPIs & Analytics**: Total Revenue, Total Orders, Total Products, Total Customers, Recent Orders, and Category Revenue Analytics.
- **Full Management**: Add/Edit/Delete Products, quick stock controls, Categories management, Order status updates (`Pending` -> `Confirmed` -> `Processing` -> `Shipped` -> `Delivered` / `Cancelled`), Customer directory, and Review moderation.

---

## Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React, Framer Motion
- **Backend**: Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`, `express-rate-limit`
- **Database**: MongoDB Atlas with Mongoose ODM (`mongodb-memory-server` & `supertest` for automated testing)
- **Deployment**: Vercel (Frontend), Render (Backend), MongoDB Atlas (Database)

---

## Folder Structure

```text
sportssphere/
├── backend/
│   ├── src/
│   │   ├── config/database.js
│   │   ├── controllers/
│   │   │   ├── adminController.js
│   │   │   ├── aiController.js
│   │   │   ├── authController.js
│   │   │   ├── cartController.js
│   │   │   ├── orderController.js
│   │   │   └── productController.js
│   │   ├── middleware/
│   │   │   ├── adminMiddleware.js
│   │   │   ├── authMiddleware.js
│   │   │   ├── errorMiddleware.js
│   │   │   └── validateMiddleware.js
│   │   ├── models/
│   │   │   ├── Cart.js
│   │   │   ├── Category.js
│   │   │   ├── Order.js
│   │   │   ├── Product.js
│   │   │   ├── Review.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   ├── seed/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/api.test.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── services/api.js
│   │   ├── utils/formatters.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── render.yaml
├── .gitignore
└── README.md
```

---

## Installation & Setup

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd sportssphere
```

### 2. Configure Backend
```bash
cd backend
npm install
cp .env.example .env
```
Update `backend/.env` with your MongoDB Atlas `MONGODB_URI` and a secure `JWT_SECRET`.

### 3. Seed the Database (37 Sports Products + Demo Users)
```bash
cd backend
npm run seed
```
Seeded demo accounts:
- **Customer**: `customer@sportssphere.in` / `Customer@123`
- **Admin**: `admin@sportssphere.in` / `Admin@12345`

### 4. Run Backend
```bash
cd backend
npm run dev
```
API runs on `http://localhost:5000` (health check at `GET /api/health`).

### 5. Configure & Run Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` and proxies `/api` to `http://localhost:5000`.

### 6. Run Tests & Production Build
```bash
# Backend integration tests (runs with isolated in-memory MongoDB)
cd backend
npm test

# Frontend production build
cd frontend
npm run build
```

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Description |
| --- | --- |
| `PORT` | Server port (default `5000`) |
| `NODE_ENV` | `development` or `production` |
| `MONGODB_URI` | MongoDB Atlas connection URI |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `JWT_EXPIRES_IN` | Token expiration (e.g. `7d`) |
| `CLIENT_URL` | Frontend URL(s) allowed by CORS |
| `AI_PROVIDER` | `rule-based` (default), `gemini`, or `openai` |
| `GEMINI_API_KEY` | Optional Google Gemini API key |
| `OPENAI_API_KEY` | Optional OpenAI API key |

### Frontend (`frontend/.env`)
| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Full backend API URL for production (e.g. `https://sportssphere-api.onrender.com/api`) |

---

## API Documentation

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & database health status |
| `POST` | `/api/auth/register` | Public | Register customer account (role locked to `customer`) |
| `POST` | `/api/auth/login` | Public | Login & receive JWT |
| `GET` | `/api/auth/profile` | Protected | Fetch logged-in user profile |
| `PUT` | `/api/auth/profile` | Protected | Update profile, address & sport preferences |
| `GET` | `/api/auth/wishlist` | Protected | Get saved wishlist products |
| `POST` | `/api/auth/wishlist/:productId` | Protected | Toggle product in wishlist |
| `GET` | `/api/products` | Public | List products with search, filter, sort & pagination |
| `GET` | `/api/products/categories` | Public | List all categories |
| `GET` | `/api/products/:id` | Public | Get product details, reviews & related items |
| `POST` | `/api/products/:id/reviews` | Protected | Submit or update product review |
| `GET` | `/api/cart` | Protected | Fetch persistent user cart |
| `POST` | `/api/cart` | Protected | Add item to cart with stock check |
| `PUT` | `/api/cart/:itemId` | Protected | Update item quantity |
| `DELETE` | `/api/cart/:itemId` | Protected | Remove item from cart |
| `POST` | `/api/orders` | Protected | Place order & deduct stock |
| `GET` | `/api/orders/my` | Protected | Get customer's order history |
| `PUT` | `/api/orders/:id/cancel` | Protected | Cancel Pending/Confirmed order & restore stock |
| `POST` | `/api/ai/chat` | Public | AI Gear Advisor chatbot with budget parsing |
| `POST` | `/api/ai/finder` | Public | Smart Product Finder by sport, budget & level |
| `GET` | `/api/ai/recommendations` | Public | Personalized product suggestions |
| `GET` | `/api/admin/dashboard` | Admin | Revenue, order/customer/product KPIs & analytics |
| `GET/POST/PUT/DELETE` | `/api/admin/products` | Admin | Manage products & inventory |
| `GET/POST/DELETE` | `/api/admin/categories` | Admin | Manage categories |
| `GET/PUT` | `/api/admin/orders` | Admin | View & update order statuses |
| `GET` | `/api/admin/customers` | Admin | View customer accounts |
| `GET/DELETE` | `/api/admin/reviews` | Admin | Moderate product reviews |

---

## Deployment Instructions

### 1. Database (MongoDB Atlas)
1. Create a free M0 cluster on MongoDB Atlas.
2. Create a database user and allow network access (`0.0.0.0/0` for Render).
3. Copy your `MONGODB_URI` connection string and run `npm run seed` locally once pointing to Atlas.

### 2. Backend (Render)
1. Push repository to GitHub.
2. Create a new **Web Service** on Render (or use `render.yaml` Blueprint) with Root Directory set to `backend`.
3. Build command: `npm install` | Start command: `npm start`.
4. Add environment variables: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), `AI_PROVIDER`.
5. Verify `https://<your-render-url>/api/health`.

### 3. Frontend (Vercel)
1. Import the GitHub repository in Vercel with Root Directory set to `frontend`.
2. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
3. Add environment variable `VITE_API_URL=https://<your-render-url>/api`.
4. Deploy! `frontend/vercel.json` handles React Router SPA fallback routes automatically.
