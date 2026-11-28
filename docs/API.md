# RentEase API Reference
Base URL: `http://localhost:5000/api`. Protected routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | /auth/register | Public | Create account → `{token, user}` |
| POST | /auth/login | Public | Log in → `{token, user}` |
| GET | /auth/me | User | Current user |
| GET | /products?category=&q= | Public | List products |
| GET | /products/areas | Public | Active service cities |
| GET | /products/:id | Public | Product details |
| POST / PUT / DELETE | /products(/:id) | Admin | Manage inventory |
| POST | /orders | User | Checkout `{items:[{productId,months,qty}], city, address, deliveryDate}` |
| GET | /orders/mine | User | My rentals and history |
| PATCH | /orders/:id/return | User | Schedule pickup `{pickupDate}` |
| PATCH | /orders/:id/extend | User | Extend tenure `{months}` |
| POST | /tickets | User | Maintenance request `{orderId?, subject, message}` |
| GET | /tickets/mine | User | My requests |
| GET | /admin/stats | Admin | KPI numbers |
| GET | /admin/users, /admin/orders | Admin | Lists |
| PATCH | /admin/orders/:id | Admin | `{status, damageNote, damageCharge}` |
| GET / PATCH | /admin/tickets(/:id) | Admin | Handle support `{status, adminNote}` |
| GET / POST / PATCH / DELETE | /admin/areas(/:id) | Admin | Manage service areas |
