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

## Bonus fix #3 — Cloudinary confusion

I don't have Cloudinary credentials to give you — nothing was ever integrated (that's why it's still 🚫 above). You need to create a Cloudinary account yourself and send me the cloud name + API key + API secret from your dashboard.

## Bonus fix #4 — production Banner creation confirmed broken

While seeding data on prod (skysix-new-main.vercel.app) via the admin UI, creating a banner failed with a real `500` from `/api/upload` — confirmed via network log, not speculation. This is the local-disk storage limitation from #11/#26 actually triggering in production: Vercel's serverless filesystem is read-only outside `/tmp`, so every image upload on prod (banners, products, categories, reviews, logo) is currently broken until Cloudinary is wired in. This makes Cloudinary the highest-priority credential to send.

## Bonus fix #5 — search redesigned as a popover

The search overlay was a full-width bar spanning edge-to-edge under the navbar — redesigned as a centered floating popover (`components/shared/SearchOverlay.tsx`) matching the site's rounded/backdrop-blur look, with an entrance animation (`.animate-popover-in` in `globals.css`). Also fixed a real bug this introduced: the popover visibly jumped from the left edge to center on open — Tailwind v4 moved `-translate-x-1/2` to a separate `translate` CSS property from `transform`, and the animation keyframe was setting `transform: translate(-50%, ...)` too, so both applied simultaneously and briefly overshot to -100%. Fixed by keeping the keyframe on `transform` (Y-offset/scale only) and letting the Tailwind utility own horizontal centering.

## Bonus fix #6 — About page redesigned, made fully admin-editable

Redesigned end to end: hero (unchanged, CMS-driven), then alternating image/content story blocks (row 1: content left/image right, row 2 flipped, ...), a mission statement, and a values grid — all with GSAP scroll-reveal animation (reusing the already-installed library, no new dependency). New `AboutContent` model backs the mission text, story blocks (image/heading/text, reorderable), and values (icon/title/description) — admin UI at `/admin/about`. Real product photography used throughout (`/assets/skyxis-*.jpg`), verified they're genuine Skyxis assets before using them (there were some unrelated competitor-brand reference images sitting in `public/assets/image/` — did not use those).

## Bonus fix #7 — real RSC-serialization bug found and fixed (affects all future CMS fields)

Building the About page surfaced a genuine crash: `getHomepageContent()`/`getAboutContent()` returned live Mongoose documents, and passing their array fields (stats, benefits, story blocks) as props into a "use client" component made React's server-component serializer recurse into Mongoose's internal circular references until the stack overflowed. Fixed by returning plain objects (`.lean()`/`.toObject()`) instead.

That fix then surfaced a second, subtler bug: `.lean()` returns a document exactly as stored in MongoDB — it does **not** backfill Mongoose schema defaults for fields that didn't exist when the document was first created. Any doc saved before a new field was added would read that field back as `undefined` and crash the page. Fixed properly (not just for my local dev data) by merging a plain-object `FIELD_DEFAULTS` constant under whatever the database returns, in both `getHomepageContent()` and `getAboutContent()`. This is a real fragility class worth knowing about: it'll bite again if new fields get added to `Settings` or other singleton models later without the same defaults-merge pattern.

## Bonus fix #8 — Blog is now fully admin-managed

Blog posts were 100% hardcoded in `lib/blog.ts` (3 static posts, no database, no admin). Built: `BlogPost` model, public API routes (`/api/blog`, `/api/blog/[slug]`), and an admin editor at `/admin/blog` — reuses the same rich-HTML-with-sanitization + Insert Image + Preview pattern already built for CMS Pages. Migrated the 3 existing posts into the database with zero content loss, updated the storefront list/detail pages and the sitemap to read from the database, and deleted the old static file. Verified live: post list renders, individual post pages render sanitized HTML correctly, and the admin editor loads/edits a migrated post correctly.

## Still open / waiting on you

1. **Credentials** — Cloudinary (now confirmed actively broken on prod, see above), Shiprocket, SMTP. Send these and I'll wire all three in immediately.
2. **Clarification** — items #2, #3, #15, #19 (vague design/spacing complaints) need a specific page or screenshot.
