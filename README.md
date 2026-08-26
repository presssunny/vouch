# Vouch

A full-stack coupon marketplace, split into two halves:

- [`backend/`](./backend) — a Spring Boot + MySQL REST API (JWT auth,
  role-based access for admin/company/customer, coupon CRUD, purchase
  history). Java 17 + Maven (`./mvnw spring-boot:run` / `./mvnw test`);
  see [`backend/.env.example`](./backend/.env.example) for the environment
  variables it needs and the Configuration section below for the rest.
- [`frontend/`](./frontend) — a React + TypeScript client. See its own
  README for setup.

> Renamed from `CouponProjectBackend`: the repo now holds both halves of the
> app, not just the API, so the old name stopped fitting. GitHub redirects
> the old URL automatically.

## Configuration

Database credentials are read from environment variables — see
[`backend/.env.example`](./backend/.env.example) for the full list.
`DB_PASSWORD` is required; the app fails to start without it. Nothing secret
is committed to this repository or its history going forward.

Schema is otherwise Hibernate-managed (`ddl-auto=update`), which only ever
adds new tables/columns — it won't retroactively add a constraint to a
column that already exists. Any change that needs one ships as a plain,
manually-run script under [`backend/db/migration/`](./backend/db/migration);
see that directory for what's pending.
