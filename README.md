# Skyxis — Single-Vendor E-Commerce Platform

Full-stack Next.js 16 (App Router) storefront + admin panel, backed by MongoDB. Built end to end
from the [Product Requirements Document](#) covering customer shopping, checkout, order tracking,
and a complete admin panel for products/orders/coupons/reviews/etc.

## Stack

- **Frontend**: Next.js 16 (App Router, React 19), Tailwind CSS 4, TypeScript
- **Backend**: Next.js Route Handlers (`app/api/**`), Mongoose / MongoDB
- **Auth**: JWT in an httpOnly cookie, bcrypt password hashing, role-based (`customer` / `admin`)
- **Payments**: Cashfree (sandbox-ready — Cash on Delivery works with zero config)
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

Cash on Delivery works out of the box. Online payments use [Cashfree](https://www.cashfree.com/):
add sandbox (test-mode) credentials from the Cashfree dashboard (Developers → API Keys) as
`CASHFREE_APP_ID` / `CASHFREE_SECRET_KEY`, with `CASHFREE_ENV=sandbox`. The same secret key verifies
webhooks (point `/api/payments/cashfree/webhook` at it in the dashboard). Without the keys, picking
online payment returns a clear "temporarily unavailable, use COD" error — no live keys are ever
required to run the app.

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

## What's implemented

Beyond the core storefront/checkout/admin loop:

- **Shipping & Tax** (Admin > Shipping & Tax): shipping fee, free-shipping threshold, delivery
  zones by PIN prefix, and tax rate are all admin-configurable and flow through cart totals,
  checkout, and the final order — nothing hardcoded.
- **Inventory** (Admin > Inventory): stock levels with low/out filters, manual stock adjustments,
  and a full stock-history ledger (every order, cancellation, and manual change is logged).
- **CMS** (Admin > CMS Pages): About/Shipping/Return/Privacy/Terms/Warranty policy pages and FAQs
  are DB-backed and admin-editable, seeded with the original copy so nothing regressed.
- **Analytics**: the admin dashboard has a 14-day sales trend, order-status breakdown, and
  top-products-by-revenue chart, in addition to the summary stat tiles.
- **Search**: header search with live suggestions, recent searches, popular products, and a
  no-results state with category shortcuts.
- **Full listing filters**: category, sub-category, brand, rating, availability, price, and all
  five PRD sort orders (including Highest Rated).
- **Product page**: Buy Now, Share (native share sheet with clipboard fallback), and Quick View
  from the product grid.
- **Order lifecycle**: customer-facing cancel, separate return and replacement requests (admin
  approve/reject — an approved return also flips the order to `returned`), and a printable
  invoice (`/orders/[orderNumber]/invoice`, browser print-to-PDF — no PDF dependency).
- **SEO**: `sitemap.xml`, `robots.txt`, canonical URLs, Open Graph tags, meta keywords, and
  JSON-LD Product structured data on every product page — all admin-editable per product.
- **Homepage banners**: admin-managed banners (Admin > Banners) render on the homepage promo
  section automatically when active ones exist, falling back to a default promo otherwise.
- **Payments ledger** (Admin > Payments): every order's payment attempt — ID, method, amount,
  status, date — searchable and filterable, independent of the Orders table.
- **Category hierarchy**: categories can nest under a parent (Admin > Categories), matching the
  Electronics > Mobile / Laptop example in the PRD.
- **Scoped coupons**: percentage/fixed discounts can target the whole order, a single category, or
  a single product — the discount is computed only against matching line items.
- **Account > My Reviews / Coupons**: customers see their own submitted reviews (with moderation
  status) and every coupon they're currently eligible to use, with one-tap copy.
- **Newsletter**: subscriptions are stored (Admin > Enquiries shows the subscriber list), not just
  a UI success message.
- **Rate limiting**: login, register, change-password, and the contact form are throttled per-IP
  (in-memory, single-instance — see `lib/server/rate-limit.ts` for the multi-instance note).

## Scope Notes

Deliberately out of scope, flagged rather than left silent:

- **Notifications** (email/SMS/WhatsApp) — explicitly excluded from this pass per instruction. The
  DB models and business events (order placed, shipped, replacement approved, etc.) are all in
  place to wire a provider in later.
- **Guest cart** persists in `localStorage` (unauthenticated shoppers can browse/add-to-cart
  freely); checkout, wishlist, and order history require an account, matching how most stores
  handle guest vs. authenticated state.
- **Review/CMS images** are URL fields, not a file-upload pipeline — no Cloudinary/S3 is wired up,
  so admins/customers paste an already-hosted image URL rather than uploading a file directly.
- **"Homepage sections" CMS**: the hero/3D scene and feature sections stay hand-built React, not a
  drag-and-drop page builder — the PRD's textual content pages (About, policies, FAQ) are the part
  that's admin-editable.
