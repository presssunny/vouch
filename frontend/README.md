# Vouch — Coupon Marketplace Frontend

React + TypeScript client for `CouponProjectBackend`. Scaffolding in progress —
this file will gain full setup/architecture docs once the app is built out.

## Stack

Vite · React 19 · TypeScript (strict) · React Router · TanStack Query · Zustand
· React Hook Form + Zod · Tailwind CSS v4 · Radix UI · Motion · Recharts ·
Vitest + Testing Library · oxlint (type-aware) · Prettier

## Scripts

```bash
npm run dev            # start the dev server
npm run build           # typecheck + production build
npm run typecheck       # tsc -b only
npm run lint             # oxlint (type-aware)
npm run format            # prettier --write
npm run test               # vitest (watch)
npm run test:run            # vitest (single run)
```

## Environment

Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` to point at a
running instance of `CouponProjectBackend` (default `http://localhost:8080`).
