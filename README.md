# Vouch

A full-stack coupon marketplace. This is the backend half — a Spring Boot +
MySQL REST API (JWT auth, role-based access for admin/company/customer,
coupon CRUD, purchase history). The React + TypeScript frontend lives in
[`frontend/`](./frontend) — see its own README for that half's setup.

> Renamed from `CouponProjectBackend`: the repo now holds both halves of the
> app, not just the API, so the old name stopped fitting. GitHub redirects
> the old URL automatically.

## Configuration

Database credentials are read from environment variables — see `.env.example`
for the full list. `DB_PASSWORD` is required; the app fails to start without
it. Nothing secret is committed to this repository or its history going
forward.

