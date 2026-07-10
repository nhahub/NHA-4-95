# Hidden Gems

Hidden Gems is a web app where people can discover, submit, and review local spots that don't usually show up on the usual tourist lists — hidden restaurants, cafes, viewpoints, and more. Anyone can browse and search places, registered users can submit new spots and leave reviews, and admins moderate everything (approving places, managing categories, and moderating reviews) from a dashboard.

- **Frontend:** React (Create React App) + Bootstrap
- **Backend:** Node.js + Express, with a proper controller/route/middleware structure
- **Database:** MongoDB (via Mongoose)
- **Auth:** JWT-based authentication

**Live app:** https://hidden-gems-explorer-nu.vercel.app/

---

## Table of Contents
- [System Requirements](#system-requirements)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Project](#running-the-project)
- [Demo Accounts](#demo-accounts)
- [API Documentation](#api-documentation)
- [Executable Files & Deployment](#executable-files--deployment)
- [Project Structure](#project-structure)

---

## System Requirements

Before you start, make sure you have:

| Requirement | Version | Notes |
|---|---|---|
| Node.js | 18.x or newer | 22.x tested and working |
| npm | 9.x or newer | comes bundled with Node.js |
| MongoDB | Atlas cluster or local instance | the project already ships with a working Atlas connection string for quick testing, but you can swap in your own |
| Git | any recent version | to clone the repo |

No mobile app, no `.exe`/`.jar`/`.apk` here — this is a web app made of two Node.js processes (backend + frontend) that you run with npm, and it's already deployed online (see [Executable Files & Deployment](#executable-files--deployment)).

---

## Installation

Clone the project, then install each side separately (the backend and frontend are two independent npm projects).

```bash
git clone <your-repo-url>
cd hiddengems
```

### 1) Backend

```bash
cd backend
npm install
```

### 2) Frontend

```bash
cd ../frontend
npm install
```

That's it for installation — no build tools or global packages needed.

---

## Configuration

Both the backend and frontend read their settings from `.env` files. Sample values are already included so the app works out of the box, but here's what each one means in case you want to change anything.

### Backend — `backend/.env`

```env
PORT=5000
MONGO_URI=<your MongoDB connection string>
JWT_SECRET=<a long random string used to sign login tokens>
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

- `PORT` — the port the API server listens on.
- `MONGO_URI` — your MongoDB connection string (Atlas or local). A working demo cluster is already set for quick testing, but **swap it out for your own before deploying anywhere public** — never keep real database credentials in a shared or public repo.
- `JWT_SECRET` — used to sign/verify login tokens. Change this to something random and secret in production.
- `CORS_ORIGIN` — which frontend URL is allowed to call the API. Update this if your frontend runs somewhere other than `localhost:3000`.

### Frontend — `frontend/.env`

```env
REACT_APP_API_URL=http://localhost:5000/api
```

- `REACT_APP_API_URL` — where the frontend sends its API requests. If the backend runs on a different port, machine, or domain (e.g. after deployment), update this value and restart the frontend.

---

## Running the Project

### 1) Start the backend

```bash
cd backend
npm run seed     # optional: wipes old data and plants fresh demo data (admin + user + places + categories + reviews)
npm run dev       # starts the API on http://localhost:5000
```

`npm run seed` is only needed once, or whenever you want to reset the database back to a clean demo state.

### 2) Start the frontend

In a separate terminal:

```bash
cd frontend
npm start        # opens the app on http://localhost:3000
```

The frontend is already pointed at `http://localhost:5000/api` by default, so as long as the backend is running, everything should just connect.

### Health check

Once the backend is running, you can confirm it's alive by visiting:

```
http://localhost:5000/api/health
```

It should return a small JSON response with a status and timestamp.

---

## Demo Accounts

After running `npm run seed`, these accounts are ready to use:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@hiddengems.com` | `admin123` |
| Regular user | `sara@test.com` | `test123` |

The admin account can approve/reject place submissions, manage categories, and moderate reviews from the Admin dashboard.

---

## API Documentation

**Base URL:** `https://hidden-gems-explorer-production.up.railway.app/api` in production, or `http://localhost:5000/api` locally.

### Authentication

Most write operations and all admin operations require a JSON Web Token.

- Get a token from `POST /auth/register` or `POST /auth/login`.
- Send it on every protected request as a header: `Authorization: Bearer <token>`.
- Tokens expire after 30 days.

There are two roles: `user` (default) and `admin`. Routes under `/admin/...` additionally require an admin account. Typical auth errors:

| Situation | Response |
|---|---|
| No token sent | `401` — "Not authorized — no token" |
| Token invalid or expired | `401` — "Invalid token" |
| Token valid, but the user no longer exists | `401` — "User not found" |
| Logged in, but not an admin, on an admin-only route | `403` — "Admin access required" |

### Conventions

- All request/response bodies are JSON.
- `createdAt` / `updatedAt` timestamps are added automatically to every document.
- Business-rule errors come back as `{ "message": "..." }` with an appropriate status code (400/401/403/404).
- Field-validation errors (from `express-validator`) come back in a bit more detail:

```json
{
  "message": "Validation failed",
  "errors": [
    { "field": "priceRange", "message": "priceRange must be budget, mid, or premium" }
  ]
}
```

- List endpoints that support pagination return `{ places, page, pages, total }`.

Routes marked **Auth** below need a valid JWT (sent as `Authorization: Bearer <token>`), and routes marked **Admin** need an admin account on top of that. **Owner** means you must also be the one who created that specific resource.

### Health check
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/health` | — | Liveness check, e.g. `{ "status": "ok", "time": "..." }` |

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Create a new account (`name`, `email`, `password` min 6 chars). Returns the user + a token. |
| POST | `/auth/login` | — | Log in with `email` + `password`. Returns the user + a fresh token. `401` "Invalid credentials" if wrong. |
| GET | `/auth/me` | Auth | Get the current logged-in user's profile (no token in the response, unlike register/login) |

### Places
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/places` | — | List approved places — supports `search`, `category`, `priceRange`, `city`, `sort` (`rating`/`new`, default = featured then newest), `page`, `limit` (max 50, default 12) |
| GET | `/places/:id` | — | Get one approved place, including its reviews |
| GET | `/places/mine` | Auth | List the logged-in user's own submissions, any status |
| POST | `/places` | Auth | Submit a new place — always created as `approved: false` until reviewed |
| PATCH | `/places/:id` | Owner | Edit your own submission — saving resets `approved` back to `false` for re-review |
| DELETE | `/places/:id` | Owner | Delete your own submission (and its reviews) |
| GET | `/places/admin/pending` | Admin | List places waiting for approval |
| GET | `/places/admin/all` | Admin | List every place, approved or not |
| PATCH | `/places/admin/:id/approve` | Admin | Approve a submission |
| PATCH | `/places/admin/:id/reject` | Admin | Reject a submission — deletes the place and its reviews |
| PATCH | `/places/admin/:id/feature` | Admin | Toggle "featured" status |
| DELETE | `/places/admin/:id` | Admin | Delete any place (and its reviews) |

`POST /places` required fields: `name`, `category` (must be an existing active category slug), `description` (max 1000 chars), `location`, `city`, `priceRange` (`budget` / `mid` / `premium`); `images` and `tags` are optional arrays.

### Reviews (nested under a place)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/places/:id/reviews` | — | List reviews for a place, newest first |
| POST | `/places/:id/reviews` | Auth | Add a review — one per user per place (`rating` 1-5, `text` 1-1000 chars) |
| PATCH | `/places/:id/reviews/:reviewId` | Owner | Edit your own review |
| DELETE | `/places/:id/reviews/:reviewId` | Owner or Admin | Delete a review |

Adding, editing, or deleting a review automatically recalculates that place's cached `rating` and `reviewCount`. Trying to review the same place twice returns `400` "You already reviewed this place".

### Reviews — admin moderation
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/reviews/admin/all` | Admin | List every review on the platform (for moderation) |
| DELETE | `/reviews/admin/:reviewId` | Admin | Delete any review (rating is recalculated) |

### Categories
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/categories` | — | List active categories |
| GET | `/categories/admin/all` | Admin | List all categories, including disabled ones |
| POST | `/categories` | Admin | Create a category (`name`, `slug`, `icon`) |
| PATCH | `/categories/:id` | Admin | Rename, change icon, or enable/disable |
| DELETE | `/categories/:id` | Admin | Delete a category — `400` if it's still used by an existing place (disable it instead) |

### Favorites
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/favorites` | Auth | Get the logged-in user's favorited places (full place objects) |
| POST | `/favorites/:placeId` | Auth | Toggle a place in/out of favorites — response includes `saved: true/false` |

### Users (admin only)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/users/admin` | Admin | List all users (passwords excluded) |
| PATCH | `/users/admin/:id/role` | Admin | Change a user's role (`user` / `admin`) |
| DELETE | `/users/admin/:id` | Admin | Delete a user |

An admin can't remove their own admin role or delete their own account — both return `400` with an explanatory message.

---

## Executable Files & Deployment

There's no compiled executable here (no `.exe`, `.jar`, or `.apk`) — Hidden Gems is a web app made of three separately hosted pieces:

| Layer | Platform | What it runs |
|---|---|---|
| Frontend | Vercel | React production build, served as static files over a CDN |
| Backend | Railway | The Node.js/Express API |
| Database | MongoDB Atlas | The managed MongoDB cluster |

**Live app:** https://hidden-gems-explorer-nu.vercel.app/
**Live API:** https://hidden-gems-explorer-production.up.railway.app/api (try `/health` for a quick check)

This is the same codebase in this repo — deployed as-is, not a separate build.

If you redeploy this yourself, remember to update:
- `frontend/.env` → `REACT_APP_API_URL` to point at your live backend URL
- `backend/.env` → `CORS_ORIGIN` to point at your live frontend URL

---

## Project Structure

```
hiddengems/
├── backend/
│   ├── config/          # database connection
│   ├── controllers/     # all the business logic
│   ├── middleware/       # auth checks + request validation
│   ├── models/           # Mongoose schemas (User, Place, Category, Review)
│   ├── routes/           # thin route files, just wire URL to controller
│   ├── utils/            # error handling helpers
│   ├── seed.js           # demo data script
│   └── server.js         # app entry point
└── frontend/
    ├── public/
    └── src/
        ├── components/    # reusable UI pieces (Navbar, Footer, PlaceCard...)
        ├── context/       # global app state (categories, auth, etc.)
        ├── pages/         # Home, Admin, Profile, PlaceDetails, etc.
        └── utils/         # API client and helpers
```

---

Questions or issues while running it locally? Check the terminal logs first (the backend logs its Mongo connection status on startup) — most problems come down to a wrong `.env` value or the backend not running yet before the frontend tries to call it.