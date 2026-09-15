# Issue Tracker — Client Feedback Doc

Source: Google Doc bug list. Status as of 2026-09-15.

Legend: ✅ Fixed &nbsp; ✔️ Verified already working (no code change needed) &nbsp; 🚫 Blocked (needs your input/credentials) &nbsp; ❓ Needs specifics from you

| # | Issue | Status | Notes |
|---|-------|--------|-------|
| 1 | Sections not fully responsive (mobile/tablet/desktop) | ✔️ | Checked Testimonials + Newsletter against 375/768/1280px — both already correct. No broken section found in what was checked. |
| 2 | Text alignment, spacing, font size, line height "not displaying properly" | ❓ | Too vague to act on — no page/screenshot named. Tell me which page and I'll fix it. |
| 3 | Card designs not modern/clean | ❓ | Subjective, no concrete direction given. Point me at a reference or specific card and I'll redesign it. |
| 4 | Newsletter image overlaps heading | ✅ | Already fixed in a prior commit (`576e1bf`) — component was redesigned, no image there anymore to overlap. |
| 5 | Testimonials not responsive | ✔️ | Verified: grid is `1 col → 2 col (sm) → 3 col (lg)`, no fixed widths, cards match height correctly. |
| 6 | Excessive empty/blank space in multiple sections | ✅ | Added `app/loading.tsx` so navigation shows a skeleton instead of blank space while data loads. Other sections checked (CustomerBenefits, CategoryShowcase, BrandStory) have no images/fixed-height gaps. |
| 7 | Layout shifting during content load | ✅ | `ProductCard` images use `aspect-square` + `fill`, verified no shift. Root `loading.tsx` avoids a full blank swap on navigation. |
| 8 | Scroll button appearance needs improvement | ✅ (assumption) | No "scroll button" existed anywhere in the code. Built a site-wide back-to-top button (`components/shared/BackToTop.tsx`). If you meant something else, tell me and I'll redo it. |
| 9 | Sections described as "static" needing dynamic functionality | ✅ | Footer (contact/social/links/copyright), site logo, Brand Story (heading/text/stats), and Customer Benefits (title/description ×3) are now all admin-editable via `/admin/settings` and `/admin/homepage`. |
| 10 | Section loads slowly, blank space during load | ✅ | Same `app/loading.tsx` fix — covers `/`, `/products`, `/specs`, `/about` (every force-dynamic route). |
| 11 | Images/assets causing slow load | ✔️ | Product images already use `next/image` with proper `sizes` and aspect-ratio containers. Cloudinary would help further once you provide credentials (see #26). |
| 12 | No smooth loading experience | ✅ | Same `app/loading.tsx` fix. |
| 13 | Optimize initial loading experience | ✅ (partial) | Loading skeleton added. Deeper fix (streaming individual sections instead of one blocking `Promise.all` of 8 queries) is a bigger refactor — flag if you want that too. |
| 14 | Buttons missing cursor-pointer | ✔️ | Already fixed globally before this round (`app/globals.css:53-58`). |
| 15 | Card designs lack modern/clean appearance | ❓ | Duplicate of #3 — same answer, need specifics. |
| 16 | Newsletter feels too empty | ✅ | Fixed by the same prior redesign as #4 — icon, decorative blur shapes, balanced layout already in place. |
| 17 | Order quick view and images not displaying | ✔️ | Placed a real test order and confirmed image renders correctly in the quick-view modal end to end. Was stale feedback (likely tested against an empty order table). |
| 18 | Product image display options missing | ✅ | Admin can now reorder product images and mark a cover image (`components/admin/ProductForm.tsx`). Storefront gallery/lightbox/variant-images were already fully built — no changes needed there. |
| 19 | Spacing/alignment issues at various screen sizes | ❓ | Duplicate of #2 — need a specific page. |
| 20 | Forgot password button missing | 🚫 | Needs an SMTP/email provider to actually send reset emails. Waiting on your SMTP host/port/user/pass/from-address. |
| 21 | OTP section not present | 🚫 | Same blocker as #20 — needs email (or SMS) sending credentials. |
| 22 | Subcategory creation/management | ✔️ | Already fully implemented — parent-category dropdown, nested tree display in `/admin/categories`. |
| 23 | Image upload for categories/subcategories | ✔️ | Already implemented (`ImageUploadField` wired into the category form). |
| 24 | Image upload missing in multiple sections | ✅ | Reviews support real photo upload (`components/product/ReviewsSection.tsx`). CMS pages (About/Privacy/Terms/etc.) now render real sanitized HTML instead of plain text — admin editor has an "Insert Image" button (uploads + inserts `<img>`) and a live preview toggle (`app/admin/pages/page.tsx`). Content is sanitized server-side on every write and every read (`lib/server/htmlContent.ts`, via `sanitize-html`): tested with a live `<script>`/`onerror`/`javascript:` payload — all stripped, safe HTML preserved. All 6 existing pages migrated from plain text to `<p>`-wrapped HTML with zero content loss. |
| 25 | Notifications section absent | ✔️ | Already fully implemented — bell icon in the admin header, backed by real data (pending reviews, new enquiries, low stock). Verified live. |
| 26 | Cloudinary integration | 🚫 | Waiting on cloud name + API key + API secret. |
| 27 | ShipRocket integration | 🚫 | Waiting on Shiprocket login email/password or API token. |
| 28 | Favicon missing | ✔️ | Already exists at `app/favicon.ico`, serves correctly (200). |
| 29 | Logo missing | ✅ | Files already existed and served fine; also made the logo admin-uploadable (`/admin/settings` → Branding & Footer) so it updates the navbar + footer without a redeploy. |

## Bonus fixes (not in the doc, found/reported separately)

| Issue | Status | Notes |
|-------|--------|-------|
| `npm run seed` failing | ✅ | Env-loading-order bug in `lib/server/db.ts` — `MONGODB_URI` was read at module import time, before `dotenv.config()` ran. |
| Homepage scroll-reveal boxes flash past unreadably | ✅ | GSAP timeline had no "hold" phase — added one in `components/ScrollContainer.tsx`. |
| Review "Helpful" button — anonymous vote spam | ✅ | Logged-out users could inflate the count with no dedup. Now requires login, same as review submission. |
| Review form had no real photo upload | ✅ | Was a URL-paste box. Now uploads via `/api/upload` (which was admin-only — loosened to any logged-in user, since it just returns a stored file URL). |

## Bonus fix #2 — broken images showing as blank boxes

You flagged a review's "Helpful (2)" button sitting under an empty gray box. The Helpful button itself is correct and working (see #17 above) — the bug was the image above it: local-disk uploaded files (see #11/#26) can go missing, and every place in the app that rendered one used a plain `<img>` with no error handling, so a missing file just showed as blank.

Built one shared component (`components/shared/FallbackImage.tsx`) that catches the load error and shows a small icon instead, and swapped it into every place in the codebase with the same gap: review photos (both the card and the write-review preview), the admin `ImageUploadField` used everywhere (banners/products/categories/settings/logo), admin product/inventory table thumbnails, admin order quick-view + order detail images, the promotional banner image, product variant swatch images, the site logo (navbar + footer), user avatars (navbar + account page), and product highlight images. Verified live with Playwright: created a real review with a deliberately broken image path, confirmed the fallback icon renders exactly where the blank box was, then deleted the test data.

## Still open / waiting on you

1. **Credentials** — Cloudinary, Shiprocket, SMTP. Send these and I'll wire all three in immediately.
2. **Clarification** — items #2, #3, #15, #19 (vague design/spacing complaints) need a specific page or screenshot.
