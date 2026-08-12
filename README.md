# Skyxis — Single-Vendor E-Commerce Platform

Full-stack Next.js 16 (App Router) storefront + admin panel, backed by MongoDB. Built end to end
from the [Product Requirements Document](#) covering customer shopping, checkout, order tracking,
and a complete admin panel for products/orders/coupons/reviews/etc.

## Stack

- **Frontend**: Next.js 16 (App Router, React 19), Tailwind CSS 4, TypeScript
- **Backend**: Next.js Route Handlers (`app/api/**`), Mongoose / MongoDB
- **Auth**: JWT in an httpOnly cookie, bcrypt password hashing, role-based (`customer` / `admin`)
- **Payments**: Razorpay (test-mode ready — Cash on Delivery works with zero config)
- **Tooling**: Husky + lint-staged (pre-commit lint/format), commitlint (conventional commits), Prettier
- **Deployment**: Docker multi-stage build (`output: standalone`) + docker-compose (app + MongoDB)

## Getting Started (local, no Docker)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start a local MongoDB (or point `MONGODB_URI` at any Mongo instance — Atlas works too).
3. Copy the env template and fill in `MONGODB_URI` and `JWT_SECRET` at minimum:
   ```bash
   cp .env.example .env.local
   ```
4. Seed the catalogue + create the default admin user:
   ```bash
   npm run seed
   ```
   Prints the admin login (`admin@skyxis.com` / `Admin@12345` by default — **change the password
   after first login**, or set `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` before seeding).
5. Run the dev server:
   ```bash
   npm run dev
   ```
   Storefront at [http://localhost:3000](http://localhost:3000), admin panel at
   [http://localhost:3000/admin](http://localhost:3000/admin).

## Getting Started (Docker)

```bash
cp .env.example .env         # docker-compose reads JWT_SECRET etc. from .env
docker compose up --build
docker compose --profile seed run --rm seed   # one-time: seed catalogue + admin user
```

App on [http://localhost:3000](http://localhost:3000), MongoDB persisted in the `mongo-data` volume.

## Payments

Cash on Delivery works out of the box. To enable online payments, add test-mode keys from the
[Razorpay dashboard](https://dashboard.razorpay.com/app/keys) as `RAZORPAY_KEY_ID` /
`RAZORPAY_KEY_SECRET`. Without them, the storefront simply hides nothing and returns a clear
"temporarily unavailable, use COD" error if a customer picks online payment — no live keys are
ever required to run the app.

## Project Layout

```
app/                    Pages (customer storefront + /admin panel) and API routes (app/api/**)
components/              UI components, grouped by feature (product, cart, checkout, admin, auth...)
lib/                     Client-safe helpers + fetch wrappers (lib/api/**)
lib/server/              Server-only: DB connection, Mongoose models, auth, validation schemas
scripts/seed.ts          Seeds MongoDB with the product catalogue + an admin user
proxy.ts                 Early auth redirect for /account, /checkout, /admin (Next 16's
                         middleware-successor; real enforcement is requireUser()/requireAdmin()
                         in every protected page and API route)
```

## Quality Tooling

- `npm run lint` — ESLint
- `npm run typecheck` — `tsc --noEmit`
- `npm run format` — Prettier, writes in place
- Pre-commit: `lint-staged` runs ESLint + Prettier on staged files
- Commit messages: enforced [Conventional Commits](https://www.conventionalcommits.org/) via commitlint

## Scope Notes

A few PRD items were deliberately trimmed to ship a working, coherent slice rather than a wide
shallow one — flagged here rather than left silent:

- **Tax** is wired through the data model (`Order.tax`) but computed as 0; the storefront UI has
  no tax line today. Add a rate and it flows straight through.
- **Notifications** (email/SMS/WhatsApp) are not sent; there's no provider configured. The DB
  models and business events (order placed, shipped, etc.) are all in place to wire one in.
- **Guest cart** persists in `localStorage` (unauthenticated shoppers can browse/add-to-cart
  freely); checkout, wishlist, and order history require an account, matching how most stores
  handle guest vs. authenticated state.
- **Homepage banners**: the admin CRUD and public API (`/api/banners`) are fully built; the
  homepage promotional section is still the original static component, not yet reading from it.
