# CouponProjectBackend
Coupon System backend built with Java, Spring Boot, and PostgreSQL. It provides a RESTful API for managing coupons, users (customers and companies), and JWT-based authentication. Includes role-based access (admin, customer, company) and supports CRUD operations for coupons.

## Configuration

Database credentials are read from environment variables — see `.env.example`
for the full list. `DB_PASSWORD` is required; the app fails to start without
it. Nothing secret is committed to this repository or its history going
forward.

