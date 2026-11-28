# RentEase – Product Requirements & Technical Documentation

## 1. Context
Students and working professionals often relocate for education or jobs. Buying furniture and appliances is costly, hard to maintain and hard to move. RentEase offers monthly rental of essential furniture and appliances with flexibility, affordability and convenience.

## 2. Problem Statement
- High upfront cost of buying furniture and appliances
- Difficulty transporting items during relocation
- Lack of flexible rental plans
- Limited local rental options
- Poor maintenance and support services

## 3. Objectives
**Primary:** affordable monthly rentals · flexible tenure plans · simpler access to furniture and appliances · better urban living convenience.
**Secondary:** fewer unnecessary purchases · sustainable consumption · easy relocation support · a scalable rental ecosystem.

## 4. Scope
| In scope | Out of scope |
|---|---|
| Responsive web platform | Native mobile apps |
| Furniture and appliance catalog | Cross-border rentals |
| Monthly rental plans | Advanced AI-based pricing |
| Delivery and pickup scheduling | Second-hand resale marketplace |

## 5. Functional Requirements and Implementation Status
### Customer
| Requirement | Implemented in |
|---|---|
| Registration and login | `POST /api/auth/register`, `/login` · `pages/Auth.jsx` |
| Browse by category (bed, sofa, table, fridge, washing machine, TV) | `GET /api/products?category=` · `pages/Catalog.jsx` |
| Product details: rent, deposit, tenure options | `pages/Product.jsx` |
| Cart and checkout | `pages/Cart.jsx` · `POST /api/orders` |
| Choose delivery date and location | Checkout form (city restricted to service areas) |
| Manage active rentals (extend / return) | `pages/Rentals.jsx` · `PATCH /api/orders/:id/extend`, `/return` |
| Request maintenance support | `POST /api/tickets` |
| Rental history | Rentals page (returned and cancelled orders) |

### Admin / Vendor
| Requirement | Implemented in |
|---|---|
| Add and manage inventory | Admin → Inventory · `/api/products` (POST/PUT/DELETE) |
| Set rental pricing and tenure | Per-product `tenures[]` (3/6/12 months) |
| Delivery and pickup schedules | Admin → Orders (status + dates) |
| Track availability | `stock` vs `available` per product |
| Handle maintenance requests | Admin → Support |
| Monitor returns and damages | Orders → status, damage claim and charge |
| Manage users, monitor orders, disputes | Admin → Users / Orders / Damage claims |
| Reports and analytics | Admin → Dashboard KPIs |
| Manage service areas | Admin → Service areas |

## 6. Non-Functional Requirements
| Area | Target | Approach |
|---|---|---|
| Performance | Page load under 3 s | Vite code bundling, lightweight pages, no heavy images (emoji tiles), debounced search |
| Security | Secure login, payment-ready | bcrypt password hashing, JWT (7-day), role-based admin routes, CORS restriction, server-side price calculation |
| Reliability | Accurate inventory | Atomic stock reservation on checkout, restock on return/cancel |
| Usability | Simple, mobile-first UI | Responsive CSS grid, large touch targets, keyboard focus styles |
| Scalability | Multi-city expansion | `ServiceArea` collection; cities added from the admin panel without code changes |

## 7. Technology Stack
| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript, React.js (Vite), React Router |
| Backend | Node.js, Express.js, REST APIs |
| Database | MongoDB with Mongoose |
| Auth | JWT, bcryptjs |
| Deployment | Vercel/Netlify (frontend), AWS (backend) |

## 8. User Flow
1. Visit platform → 2. Browse furniture and appliances → 3. Select rental plan (3/6/12 months) → 4. Checkout and schedule delivery → 5. Use product during tenure → 6. Schedule return or extend.

```
Browse → Product → Cart → Checkout (city, address, date) → Order "scheduled"
   → Admin marks "active" on delivery → Customer: Extend OR Schedule return
   → "return_requested" → Admin inspects, records damage → "returned" (stock restored)
```

## 9. Data Model
**User** – name, email, phone, password (hashed), role
**Product** – name, category, type, description, securityDeposit, tenures[{months, monthlyRent}], stock, available, active
**Order** – user, items[{product, name, qty, months, monthlyRent, securityDeposit}], address, city, deliveryDate, startDate, endDate, pickupDate, monthlyTotal, depositTotal, status, damageNote, damageCharge
**Ticket** – user, order, subject, message, status, adminNote, resolvedAt
**ServiceArea** – city, active

## 10. Key Performance Indicators
| KPI | Calculation (see `routes/admin.js`) |
|---|---|
| Active rentals | Orders in scheduled, active or return_requested status |
| Monthly recurring revenue | Sum of `monthlyTotal` of running orders |
| Product utilization | (total stock − available) ÷ total stock |
| Customer retention | Customers with 2+ orders ÷ customers with 1+ orders |
| Maintenance resolution time | Average of `resolvedAt − createdAt` for resolved tickets (hours) |

## 11. Assumptions and Constraints
**Assumptions:** users prefer rental over ownership · reliable delivery partners exist · inventory is stored locally.
**Constraints:** logistics and maintenance cost · product wear and tear · limited inventory availability.

## 12. Deliverables
Functional web application · Admin dashboard · PRD and technical documentation (this file and `API.md`) · Deployment-ready build (`npm run build` in `frontend`, `npm start` in `backend`).

## 13. Expected Impact
Affordable urban living · reduced financial burden · sustainable product usage · improved rental experience.

## 14. Future Enhancements
Mobile apps · subscription bundles · online payments and auto-renewals (the order total and deposit are already computed server-side, so a payment gateway can plug into `POST /api/orders`) · smart appliance tracking · furniture customization.
