# Skyxis — Security & Feature Audit

_Code-level review of the whole app (auth, authorization, payments, uploads, injection, secrets) plus an essential-feature completeness check. Date: 2026-11-27._

## Verdict

**Feature completeness: strong.** Every essential e-commerce capability is present and the authorization model is solid (every admin route enforces `requireAdmin`; orders, invoices and warranty claims all scope by owner — no IDOR found).

**Security: good architecture, but there are a few pre-production blockers that must be fixed before this is public.** The top three are account-takeover-class issues. None are deep design flaws — all have small, well-scoped fixes.

---

## Remediation status (fixed 2026-11-27)

All findings below have been addressed in code and verified (`tsc` + eslint clean; app boots; headers, auth, and the reset-code flow checked at runtime). **One action remains yours:** rotating the exposed secrets — code can't do that.

| # | Finding | Status |
|---|---------|--------|
| 1 | Secrets in git | ✅ `.env` untracked (`git rm --cached`), `.gitignore` now blocks `.env`/`.env.*`. **⚠️ You must still rotate every secret** (JWT, Mongo, Cashfree, Cloudinary, admin password) and purge git history if the repo was shared. |
| 2 | Reset code in response | ✅ Emailed via `sendEmail`; never returned in production (dev-only, `NODE_ENV`-gated). Responses now identical for known/unknown emails (closes #13 enumeration). |
| 3 | Register OTP in response | ✅ Same fix — emailed, prod-gated. |
| 4 | SVG upload XSS | ✅ SVG removed from allowlist; uploads now also validated by magic bytes, not the client MIME. |
| 5 | Upload open to abuse | ✅ Per-client rate limit added (30/min). Kept `requireUser` since customer review/claim images legitimately use it. |
| 6 | `requireUser` dev bypass | ✅ Removed — unauthenticated always 401 now. |
| 7 | Weak OTP (`Math.random`) | ✅ Now `crypto.randomInt`. |
| 8 | Regex search ReDoS | ✅ Input escaped in both admin searches. (Correction: this was **admin-only** — public search uses the safe `$text` index — so the live risk was lower than first stated.) |
| 9 | Missing security headers | ✅ Added `X-Frame-Options`, `nosniff`, `Referrer-Policy`, HSTS, `Permissions-Policy`. **CSP intentionally deferred** — a strict CSP needs per-request nonces or it breaks Next's inline/3D scripts; do it as a dedicated task. |
| 10 | Unsanitized HTML | ✅ Mostly a false positive — blog, policies, FAQ and About already run through `sanitizePageHtml` on read/write. Hardened the product JSON-LD against `</script>` breakout. Admin live-preview panes remain unsanitized (admin-only, self-XSS). |
| 11 | 500 error leakage | ✅ Generic client message; detail logged server-side only. |
| 12 | Admin status PATCH | ✅ Now sends the customer notification email on status change. |
| 13 | User enumeration | ✅ Closed by #2. |
| 14 | In-memory rate limiter | ℹ️ Left as-is (fine for single-instance; already documented). Needs Redis + trusted-proxy handling only if horizontally scaled. |

---

---

## Security findings (most severe first)

### 🔴 CRITICAL

**1. Live secrets are committed to git.**
`.env` is tracked in the repository and `.gitignore`'s `.env*` rule is commented out (`# .env*`). `HEAD:.env` contains `JWT_SECRET`, `MONGODB_URI` (with DB credentials), `CASHFREE_SECRET_KEY`, `CLOUDINARY_API_SECRET`, and `SEED_ADMIN_PASSWORD`.
- **Impact:** Anyone with repo access (or any future leak/fork) gets the DB connection string and — critically — `JWT_SECRET`, which lets them **forge a session cookie for any user with `role: "admin"`**, bypassing all authentication. Payment and media keys are also exposed.
- **Fix:** Stop tracking it (`git rm --cached .env`), uncomment `.env*` in `.gitignore`, and **rotate every secret** (JWT secret, Mongo password, Cashfree key, Cloudinary secret, admin password) — assume all are burned. Purge from history if the repo is shared (`git filter-repo` / BFG).

**2. Password-reset code is returned in the API response.**
`app/api/auth/forgot-password/route.ts` returns `{ ok: true, devCode: code }` — the reset code itself — with **no environment guard** (the "dev-mode" comment doesn't match the code).
- **Impact:** Anyone can `POST /api/auth/forgot-password` for *any* email (including `admin@skyxis.com`), read `devCode` from the response, then `POST /api/auth/reset-password` with it → **full account takeover of any account**.
- **Fix:** Never return the code. Deliver it via the email sender that now exists (`lib/server/email.ts`), and return only `{ ok: true }`. (Rate limiting here is irrelevant — one request leaks the code.)

### 🟠 HIGH

**3. Registration OTP is returned in the response.**
`app/api/auth/register/route.ts` returns `devOtp` unconditionally (same pattern as #2).
- **Impact:** Email verification is defeated; an attacker can register/verify an address they don't own (account pre-emption; victim is then blocked with "already exists").
- **Fix:** Email the OTP instead of returning it; return only `{ ok: true }`.

**4. SVG upload → stored XSS.**
`app/api/upload/route.ts` allows `image/svg+xml`. When Cloudinary isn't configured it falls back to writing the file to `public/uploads/*.svg`, served **same-origin**. SVGs can contain `<script>`.
- **Impact:** Any logged-in user uploads a malicious SVG, sends the `/uploads/...svg` link to a victim; opening it runs script on the Skyxis origin (session theft, admin actions).
- **Fix:** Drop `image/svg+xml` from `ALLOWED_TYPES` (or sanitize with DOMPurify and serve with `Content-Disposition: attachment` / `Content-Security-Policy`). Validate real bytes (magic numbers), not just the client-supplied `file.type`.

### 🟡 MEDIUM

**5. Upload endpoint is open to any authenticated user.** It uses `requireUser()`, not `requireAdmin()` (`app/api/upload/route.ts:51`). Combined with the dev bypass (#6), unauthenticated in dev. Enables storage abuse / arbitrary-file hosting on your domain/Cloudinary. If only admins and review/claim-image flows need it, gate accordingly (or keep `requireUser` but add per-user rate limits + the SVG fix).

**6. `requireUser()` returns a fake empty user in development.** `lib/server/auth.ts:106` — `if (!user && process.env.NODE_ENV !== "development") throw 401; return user || ({} as HydratedUser)`. If `NODE_ENV` is ever not `"production"` on a live host, auth silently degrades. Remove the dev carve-out (or guard it behind an explicit, off-by-default flag).

**7. Weak code generation.** `generateOtp()` uses `Math.random()` (`lib/server/auth.ts:35`), which is not cryptographically secure, for reset and verification codes. Use `crypto.randomInt(100000, 1000000)`.

**8. ReDoS / regex injection in public product search.** `app/api/products/route.ts:18` builds `new RegExp(search, "i")` from the unauthenticated `search` param. A crafted input can cause catastrophic backtracking (DoS). Escape the input, or rely on the `$text` index already present on line 29 and drop the `$or` regex.

**9. No security headers.** `next.config.ts` sets none. Add `headers()` with `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (clickjacking), `Referrer-Policy`, `Strict-Transport-Security`, and a baseline `Content-Security-Policy`.

**10. Unsanitized `dangerouslySetInnerHTML`.** Used for admin-authored HTML in blog, CMS pages, policies and product description (e.g. `app/products/[slug]/page.tsx`, `app/blog/[slug]/page.tsx`). Admin-trusted, but a compromised/over-permissioned admin, or any future path that lets non-admin text reach these fields, becomes stored XSS. Sanitize on render (DOMPurify / `sanitize-html`).

### 🔵 LOW

- **11. Error detail leakage.** `withApiHandler` returns `String(err.message)` on unhandled 500s (`lib/server/api-helpers.ts:37`) — can expose internal/driver details. Return a generic message; log the detail server-side only.
- **12. Admin manual status PATCH.** `PATCH /api/orders/[orderNumber]` lets an admin set *any* status with no forward-only guard and **no notification email** (the email hooks I added cover the shipment/payment flows, not this manual override). Minor, but worth wiring to `notifyOrderStatusChange` and validating transitions.
- **13. User enumeration** via forgot-password response shape (presence of `devCode`) — resolved once #2 is fixed, but keep responses identical for found/not-found.
- **14. Rate limiter** is in-memory per-process and trusts `x-forwarded-for` (spoofable unless a trusted proxy sets it). Fine for single-instance; needs a shared store (Redis) + trusted-proxy handling if scaled.

---

## Essential e-commerce features — completeness

All core flows are present and (per my end-to-end run) working: **auth, product browse/search/filter/sort, cart, wishlist, coupons, checkout (Cashfree + COD), orders, order tracking, cancel/return/replacement, invoices, purchase-gated reviews, addresses**, and a full **admin suite** (products, categories, inventory + ledger, orders, customers, coupons, banners, reviews, payments, CMS, dashboard with charts), plus **shipping zones, tax, SEO, responsive design**.

`PRD_CHECKLIST.md` is a good map but **now stale** vs. the code:
- It lists **Razorpay**; the app has since migrated to **Cashfree** (`lib/server/cashfree.ts`, verified webhook + server-side amount check — good).
- It says "no file-upload pipeline"; a **Cloudinary upload route now exists** (`app/api/upload/route.ts`) — see findings #4/#5.
- It marks **Notifications ❌ (excluded)**; that gap is now **partially closed** — the customer **email notifications** added in this session cover confirm/dispatch/transit/delivery/cancel/refund/return.

**No essential feature is missing.** Remaining gaps are non-essential or now addressed: SMS/WhatsApp notifications (optional, needs a paid provider), homepage drag-drop CMS builder (deliberately scoped down), monthly/yearly charts and a few polish items (already marked done in the checklist's follow-up pass).

---

## Recommended fix order

1. **#1 (rotate + untrack secrets)** and **#2 (remove `devCode`)** — do these before any public exposure; they're account-takeover-class.
2. **#3 (`devOtp`)**, **#4 (SVG upload)** — close the remaining takeover/XSS vectors.
3. **#5–#10** — hardening pass (upload scope, dev bypass, crypto OTP, search ReDoS, headers, HTML sanitization).
4. **#11–#14** — polish.
