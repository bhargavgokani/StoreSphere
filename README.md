# StoreSphere

A multi-tenant e-commerce platform where store owners can register, create their own online store, manage products, and receive orders from customers — plus an internal admin CRM to oversee every store on the platform.

## Project Overview

StoreSphere lets anyone sign up, create a store (with its own name, logo, tagline, and public URL slug), and start selling products immediately. Each store gets a public storefront at `/store/[slug]` where guests can browse, search, filter, add items to a cart, and check out without creating an account. Store owners get a dashboard to manage products and view their orders and revenue. A separate admin login gives platform administrators visibility into every store, product, and order across the system.

## Features

**Store Owners**
- Register / Login (JWT auth, httpOnly cookies)
- Create one store per account (unique slug)
- Product CRUD (name, description, price, stock, category, image URL)
- Dashboard with real product/order/revenue stats
- Orders list for their store, newest first
- Logout

**Public Shoppers (guest, no account required)**
- Browse a store's public page by slug
- Search products by name
- Filter products by category
- View product details (image, description, price, stock) in a dialog
- Add to cart, update quantity, remove items (client-side cart)
- Guest checkout (name + email only)

**Platform Admin**
- Separate login using credentials from environment variables
- Dashboard with platform-wide stats (stores, products, orders, revenue)
- Stores table (owner, product count, order count)
- Orders table across all stores, with a store filter
- Logout

## Tech Stack

- **Frontend:** Next.js (App Router), JavaScript, Tailwind CSS, shadcn/ui
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Auth:** JWT stored in httpOnly cookies
- **HTTP client:** Axios

## Folder Structure

```
StoreSphere/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection (with retry)
│   ├── controllers/               # Route handler logic
│   │   ├── authController.js
│   │   ├── storeController.js
│   │   ├── productController.js
│   │   ├── publicController.js    # public storefront APIs
│   │   ├── orderController.js     # checkout + owner orders
│   │   ├── dashboardController.js # owner stats
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js                # owner JWT auth
│   │   └── adminAuth.js           # admin JWT auth (separate cookie)
│   ├── models/
│   │   ├── User.js
│   │   ├── Store.js
│   │   ├── Product.js
│   │   └── Order.js
│   ├── routes/                    # one file per resource, mounted in index.js
│   ├── server.js                  # Express app entry point
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── page.js                    # Home
    │   │   ├── login/                     # owner login
    │   │   ├── register/                  # owner register
    │   │   ├── create-store/              # store setup (one-time)
    │   │   ├── dashboard/                 # owner dashboard
    │   │   │   ├── products/              # product CRUD UI
    │   │   │   └── orders/                # owner's order list
    │   │   ├── store/[slug]/              # public storefront + cart + checkout
    │   │   └── admin/
    │   │       ├── login/
    │   │       └── dashboard/             # admin CRM
    │   ├── components/
    │   │   ├── layout/                    # Navbar, Footer, AppShell
    │   │   └── ui/                        # shadcn/ui components
    │   └── lib/
    │       ├── axios.js                   # configured API client
    │       └── utils.js
    └── .env.example
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- A MongoDB database (local `mongod` or MongoDB Atlas)

### Backend

```bash
cd backend
npm install
cp .env.example .env   # then fill in your values
npm run dev            # http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local   # defaults already point to localhost:5000
npm run dev                  # http://localhost:3000
```

Run both servers at the same time during development.

## Environment Variables

**backend/.env**

| Variable | Description |
|---|---|
| `PORT` | Port the Express server listens on (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign owner and admin JWTs |
| `NODE_ENV` | `development` or `production` (controls cookie `secure` flag) |
| `FRONTEND_URL` | Origin allowed by CORS, e.g. `http://localhost:3000` or your deployed frontend URL |
| `ADMIN_EMAIL` | Login email for the platform admin |
| `ADMIN_PASSWORD` | Login password for the platform admin |

**frontend/.env.local**

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API, e.g. `http://localhost:5000/api` |

## API Overview

All routes are prefixed with `/api`.

**Auth** — `/auth`
| Method | Route | Access |
|---|---|---|
| POST | `/register` | Public — create owner account |
| POST | `/login` | Public |
| POST | `/logout` | Public |
| GET | `/me` | Owner (protected) |

**Stores** — `/stores`
| Method | Route | Access |
|---|---|---|
| POST | `/` | Owner — create store (one per owner) |
| GET | `/mine` | Owner — get own store |

**Products** — `/products` (all protected, scoped to the logged-in owner's store)
| Method | Route |
|---|---|
| POST | `/` |
| GET | `/` |
| GET | `/:id` |
| PUT | `/:id` |
| DELETE | `/:id` |

**Orders** — `/orders`
| Method | Route | Access |
|---|---|---|
| GET | `/` | Owner — own store's orders, newest first |

**Dashboard** — `/dashboard`
| Method | Route | Access |
|---|---|---|
| GET | `/stats` | Owner — total products, orders, revenue |

**Public (no auth)** — `/public`
| Method | Route |
|---|---|
| GET | `/:slug` |
| GET | `/:slug/products?search=&category=` |
| POST | `/:slug/checkout` |

**Admin** — `/admin`
| Method | Route | Access |
|---|---|---|
| POST | `/login` | Public — validated against env credentials |
| POST | `/logout` | Public |
| GET | `/me` | Admin (protected) |
| GET | `/stats` | Admin |
| GET | `/stores` | Admin — all stores with owner + counts |
| GET | `/orders?storeId=` | Admin — all orders, optional store filter |

## Multi-tenancy Approach

StoreSphere is a single database, single app instance shared across all tenants (store owners), isolated by data ownership rather than separate schemas or databases:

- Every `Product` and `Order` document stores a `storeId`, and every `Store` stores an `ownerId`.
- All owner-facing routes (`/products`, `/orders`, `/dashboard`) resolve the caller's store from their JWT (`req.userId` → `Store.findOne({ ownerId })`) and scope every query to that store's `storeId`. An owner can never read or mutate another store's data — cross-store requests return `404` rather than leaking existence.
- The public storefront is resolved by `slug`, which is unique per store, so guests reach a specific tenant without authentication.
- The Admin role bypasses tenant scoping entirely (by design) using a separate cookie (`admin_token`) and middleware (`protectAdmin`), so store owner sessions can never access admin routes and vice versa.

This "shared database, row-level ownership" approach keeps the implementation simple while still giving strict data isolation between tenants — appropriate for this project's scale.

## Future Improvements

- Image upload support (currently image URLs only)
- Order status management (processing, shipped, delivered, cancelled) with revenue filtered accordingly
- Email notifications on checkout
- Pagination for large product/order lists
- Store customization (custom domains, more theming options beyond primary color)
- Analytics charts on the dashboards
- Password reset / email verification flow
- Automated test suite (unit + integration)
