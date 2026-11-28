<<<<<<< HEAD
# RentEase – Furniture & Appliance Rental Platform

A web platform where students and working professionals rent furniture and appliances on flexible monthly plans, with delivery, pickup, maintenance support and an admin dashboard.

**Stack:** React (Vite) · Node.js + Express · MongoDB (Mongoose) · REST APIs · JWT auth

```
rentease/
├── backend/    Express REST API (auth, products, orders, tickets, admin)
├── frontend/   React single-page app (responsive, mobile-first)
└── docs/       PRD.md (requirements) and API.md (endpoint reference)
```

## Quick start

**Prerequisites:** Node.js 18+, and MongoDB running locally (or a free MongoDB Atlas URI).

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env      # edit MONGO_URI / JWT_SECRET if needed
npm run seed              # loads sample products, cities and demo accounts
npm run dev               # API on http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev               # App on http://localhost:5173
```

Demo accounts created by the seed script:

| Role  | Email               | Password  |
|-------|---------------------|-----------|
| Admin | admin@rentease.com  | Admin@123 |
| User  | user@rentease.com   | User@123  |

## Features

**Customers:** register/login · browse Furniture and Appliances · view rent, deposit and tenure options (3/6/12 months) · cart and checkout · choose delivery city, address and date · manage active rentals (extend, schedule return) · request maintenance support · view rental history.

**Admin / vendor:** add and manage inventory and pricing · track availability · manage delivery and pickup status · handle maintenance tickets · record damage claims · manage service areas · view users and all orders · KPI dashboard (active rentals, MRR, utilization, retention, resolution time).

## How inventory stays accurate
Placing an order atomically reduces a product's `available` count. Marking an order `returned` or `cancelled` in the admin panel adds the units back, so the catalog always shows real availability.

## Deployment
- **Frontend (Vercel/Netlify):** root `frontend`, build `npm run build`, output `dist`. Set `VITE_API_URL` to your API's URL (e.g. `https://api.example.com`).
- **Backend (AWS/Render/etc.):** root `backend`, start `npm start`. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend URL, for CORS).

## Troubleshooting
- *"We could not load products"* – the API is not running, or MongoDB is not reachable. Check the backend terminal.
- *Empty catalog* – run `npm run seed` inside `backend`.
=======
# RentEasy-Rent-Furniture-and-Appliances-Monthly
>>>>>>> 7d273c87d0296b582e59c91a2126b86762beeb0b
