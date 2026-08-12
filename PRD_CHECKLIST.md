# PRD Checklist — Skyxis E-Commerce Platform

Legend: ✅ done · ⚠️ partial · ❌ not built

Checked against the codebase as of `feat/full-stack-backend` (commit `51657ff`).

---

## 2. User Roles

### Customer
| Item | Status | Note |
|---|---|---|
| Register / Login | ✅ | JWT httpOnly cookie, bcrypt |
| Browse products | ✅ | |
| Search products | ✅ | Header search + `/products?search=` |
| Filter and sort products | ✅ | category, sub-category, brand, rating, availability, price, 5 sort orders |
| View product details | ✅ | |
| Add to wishlist | ✅ | requires login |
| Add to cart | ✅ | guest cart in localStorage |
| Apply coupons | ✅ | whole-order, category-, or product-scoped |
| Place orders | ✅ | |
| Make payments | ✅ | Razorpay (test-mode) + COD |
| Track orders | ✅ | |
| View order history | ✅ | Account > My Orders |
| Manage profile and addresses | ✅ | name/phone/password editable; email fixed (login identity), no profile picture |
| Submit reviews and ratings | ✅ | + images, purchase-gated |

### Admin
| Item | Status | Note |
|---|---|---|
| Login securely | ✅ | rate-limited |
| Manage dashboard | ✅ | |
| Manage products | ✅ | |
| Manage categories | ✅ | parent/child hierarchy |
| Manage inventory | ✅ | stock history ledger |
| Manage orders | ✅ | |
| Manage customers | ✅ | |
| Manage coupons | ✅ | |
| Manage offers | ⚠️ | no separate "Offers" entity — covered by Coupons + Banners |
| Manage banners | ✅ | |
| Manage reviews | ✅ | |
| Manage payments | ✅ | Admin > Payments ledger |
| Manage website content | ⚠️ | CMS pages + FAQ done; no drag-drop "homepage sections" builder |
| View reports and analytics | ⚠️ | see §14 below |

---

## 3. Homepage

| Item | Status | Note |
|---|---|---|
| Header: logo, nav, search, login/register, wishlist, cart | ✅ | |
| Hero banner | ✅ | hand-built (3D scene), not CMS text |
| Featured categories | ✅ | |
| Featured products | ✅ | |
| New arrivals | ✅ | |
| Best-selling products | ✅ | |
| Promotional banners | ✅ | admin-managed, DB-backed |
| Discount section | ❌ | no dedicated "on sale" homepage section |
| Customer reviews (homepage testimonials) | ❌ | reviews only shown on product pages |
| Brand/business information | ✅ | |
| Newsletter subscription | ✅ | persists to DB, admin can view subscribers |
| Footer | ✅ | |

---

## 4. Product Listing Page

| Item | Status |
|---|---|
| Grid, image, name, price, discount price, discount %, rating, stock status | ✅ |
| Add to Cart / Add to Wishlist | ✅ |
| Quick View | ✅ |
| Filter: category, sub-category, price range, brand, rating, availability | ✅ |
| Filter: attributes/variants (e.g. filter by color) | ❌ |
| Sort: popularity, latest, price asc/desc, highest rated | ✅ |

---

## 5. Product Details Page

| Item | Status | Note |
|---|---|---|
| Images / gallery | ✅ | |
| Name, category, short/full description | ✅ | |
| SKU shown to customer | ❌ | stored, used internally/admin only, not rendered on the page |
| Price / discount price / stock | ✅ | |
| Variants | ✅ | |
| Attributes / size / color / weight / specs | ✅ | via specs + variants |
| Ratings / reviews | ✅ | |
| Select variant / quantity | ✅ | |
| Add to Cart / Buy Now / Wishlist / Share | ✅ | |
| Description, specs, reviews, related products | ✅ | |
| Shipping information block | ⚠️ | delivery estimate shown; no full shipping-policy block on the page itself |
| Return policy block | ⚠️ | generic "30-day returns" card, not linked to the actual policy page |
| Frequently bought together | ❌ | not built |

---

## 6. Search System

| Item | Status |
|---|---|
| Search by name, SKU, category, brand, keywords | ✅ |
| Search by product attributes | ❌ |
| Search suggestions | ✅ |
| Recent searches | ✅ |
| Popular searches | ✅ |
| No-result suggestions | ✅ |

---

## 7. Shopping Cart

| Item | Status |
|---|---|
| Image, name, variant, price, qty, subtotal, remove, update qty | ✅ |
| Price summary: product total, discount, coupon discount, shipping, tax, grand total | ✅ |
| Continue Shopping / Apply Coupon / Proceed to Checkout | ✅ |

---

## 8. Checkout

| Item | Status | Note |
|---|---|---|
| Select saved address | ✅ | |
| Add new address | ✅ | |
| Edit / delete address | ⚠️ | done in Account > Addresses; not inline mid-checkout |
| Address fields (name, mobile, house, street, city, state, country, PIN) | ✅ | |
| Order summary (products, qty, price, discount, coupon, shipping, tax, total) | ✅ | |
| UPI / Credit / Debit / Net Banking / Wallet | ✅ | bundled under one Razorpay checkout widget |
| Cash on Delivery | ✅ | |

---

## 9. Order Management (Customer)

| Item | Status |
|---|---|
| Order ID, date, products, amount, payment status, order status | ✅ |
| Order status flow (Placed → Confirmed → Processing → Packed → Shipped → Out for Delivery → Delivered) | ✅ |
| Track order | ✅ |
| Cancel order | ✅ |
| Request return | ✅ |
| Request replacement | ✅ |
| Download invoice | ✅ | printable HTML, browser print-to-PDF |

---

## 10. Customer Account

| Item | Status | Note |
|---|---|---|
| Profile | ✅ | |
| My Orders | ✅ | |
| Wishlist | ✅ | linked from account nav |
| Addresses | ✅ | |
| Coupons | ✅ | active/eligible coupons, one-tap copy |
| Reviews | ✅ | own submitted reviews + moderation status |
| Notifications | ❌ | excluded (tied to Notification System exclusion) |
| Account Settings | ✅ | password change |
| Profile: name | ✅ | |
| Profile: email | ⚠️ | not editable — it's the login identity |
| Profile: mobile | ✅ | |
| Profile: picture | ❌ | not built |
| Profile: password | ✅ | |

---

## 11. Wishlist

| Item | Status | Note |
|---|---|---|
| Add / remove products | ✅ | |
| Move product to cart | ⚠️ | can add to cart from wishlist grid; not an atomic "move" (remove-on-add) |
| View product availability | ✅ | stock status badge |
| Unavailable-product status | ✅ | |

---

## 12. Reviews & Ratings

| Item | Status |
|---|---|
| Star rating, written review, product images | ✅ |
| Admin: view / approve / reject / delete | ✅ |

---

## 13. Coupon & Discount System

| Item | Status |
|---|---|
| Code, min order amount, max discount, start/expiry date, usage limit, per-customer limit, active/inactive | ✅ |
| Percentage discount | ✅ |
| Fixed discount | ✅ |
| Product-specific discount | ✅ |
| Category-specific discount | ✅ |

---

## 14. Admin Dashboard

| Item | Status |
|---|---|
| Total/Today's Sales, Total/Pending/Completed/Cancelled Orders, Total Customers, Total Products, Low Stock, Revenue, Recent Orders | ✅ |
| Daily sales chart | ✅ | 14-day trend |
| Monthly sales chart | ❌ | |
| Yearly sales chart | ❌ | |
| Order statistics chart | ✅ | status breakdown |
| Product performance chart | ✅ | top products by revenue |
| Customer growth chart | ❌ | |

---

## 15. Product Management

| Item | Status |
|---|---|
| Add / edit / delete / activate-deactivate | ✅ |
| Manage stock, images, variants, attributes | ✅ |
| Fields: name, SKU, category, subcategory, brand, description, short description, images, price, discount price, stock, weight, dimensions, variants, attributes, SEO, status | ✅ |
| Field: tax (per-product override) | ❌ | only a store-wide tax rate exists (Admin > Shipping & Tax) |

---

## 16. Category Management

| Item | Status |
|---|---|
| Add / edit / delete / activate-deactivate | ✅ |
| Upload category image | ✅ | URL field, not a file-upload pipeline |
| Parent/child hierarchy (Electronics > Mobile / Laptop) | ✅ |

---

## 17. Inventory Management

| Item | Status |
|---|---|
| Current / low / out of stock, SKU | ✅ |
| Stock adjustment | ✅ |
| Stock history | ✅ |
| Automatic stock update on order | ✅ |
| Restore stock on cancel/return | ✅ |

---

## 18. Order Management (Admin)

| Item | Status | Note |
|---|---|---|
| View all / search / filter / view details | ✅ | |
| Update order status / payment status | ✅ | |
| Cancel orders / process returns / process replacements | ✅ | |
| Generate invoices | ✅ | |
| Filter: Order ID, Customer, Payment status, Order status | ✅ | |
| Filter: Date range, Amount range | ❌ | not built as explicit filter controls |

---

## 19. Customer Management

| Item | Status |
|---|---|
| Name, email, mobile, registration date, total orders, total spending, account status | ✅ |
| View details, activate/deactivate, view orders, view addresses | ✅ |

---

## 20. Banner Management

| Item | Status |
|---|---|
| Image, title, subtitle, CTA text, CTA URL, start/end date, status | ✅ |

---

## 21. Shipping Management

| Item | Status | Note |
|---|---|---|
| Shipping charges, free shipping threshold | ✅ | |
| Delivery zones | ✅ | by PIN prefix |
| PIN/ZIP availability | ⚠️ | zones give an estimate, don't hard-block checkout by PIN |
| Estimated delivery time | ✅ | |
| 3rd-party courier/shipping API, AWB generation | ❌ | explicitly optional in PRD |

---

## 22. Tax Management

| Item | Status | Note |
|---|---|---|
| Configurable tax | ✅ | single store-wide percentage, not per-category/per-product |

---

## 23. Payment Management

| Item | Status |
|---|---|
| Payment ID, Order ID, Customer, method, amount, status, date | ✅ |
| Pending / Successful / Failed / Refunded / Partially Refunded | ✅ |

---

## 24. Notification System

| Item | Status |
|---|---|
| Email / SMS / WhatsApp / in-app notifications | ❌ | **explicitly excluded per instruction** — DB events all exist to wire a provider in later |

---

## 25. CMS / Website Content

| Item | Status |
|---|---|
| About Us | ✅ | title + intro paragraph editable |
| Contact Us | ✅ | form + admin enquiry inbox |
| Privacy Policy / Terms & Conditions / Shipping Policy / Return & Refund Policy | ✅ | |
| FAQ | ✅ | full CRUD |
| Homepage sections (drag-drop builder) | ❌ | homepage stays hand-built React beyond the banner + about text |

---

## 26. Contact Us

| Item | Status |
|---|---|
| Name, email, phone, subject, message | ✅ |
| Admin view/manage enquiries | ✅ |

---

## 27. SEO Features

| Item | Status |
|---|---|
| SEO-friendly URLs | ✅ |
| Meta title / description / keywords | ✅ |
| Open Graph metadata | ✅ |
| Product structured data (JSON-LD) | ✅ |
| Sitemap | ✅ |
| Robots.txt | ✅ |
| Canonical URLs | ✅ |
| Image alt text | ✅ |

---

## 28. Security Requirements

| Item | Status | Note |
|---|---|---|
| Secure authentication | ✅ | |
| Password hashing | ✅ | bcrypt |
| Role-based access control | ✅ | customer/admin |
| HTTPS | ⚠️ | deployment concern, not app code — terminate TLS at the host/proxy |
| API authentication | ✅ | |
| Input validation | ✅ | zod on every route |
| Secure payment integration | ✅ | Razorpay signature verified server-side |
| Rate limiting | ✅ | login, register, change-password, contact |
| Admin session management | ✅ | JWT expiry |
| Database security | ✅ | parameterized via Mongoose, no raw string queries |
| Secure file upload validation | ⚠️ | N/A — no file-upload pipeline; images are URL fields |

---

## 29. Responsive Design

| Item | Status |
|---|---|
| Desktop / laptop / tablet / mobile | ✅ |
| Clean layout, fast nav, mobile-friendly menus, product-focused UI | ✅ |

---

## 30. Technology Stack

| Recommended | Used | Note |
|---|---|---|
| React.js / Next.js | ✅ Next.js 16 | |
| Tailwind CSS | ✅ | |
| Node.js / Express.js | ⚠️ | Next.js Route Handlers serve as the backend instead of a separate Express app — same Node runtime, no Express framework |
| MongoDB | ✅ | |
| JWT + password hashing | ✅ | |
| Razorpay | ✅ | test-mode ready |
| Cloudinary / AWS S3 | ❌ | not integrated — images are URL fields |
| Docker / cloud deployment | ✅ | multi-stage Dockerfile + docker-compose |

---

## 31. Database Modules

| Collection | Status | Note |
|---|---|---|
| Users | ✅ | |
| Products | ✅ | |
| Categories | ✅ | |
| SubCategories | ⚠️ | field on Product, not a separate collection |
| ProductVariants | ✅ | embedded in Product |
| Attributes | ✅ | modeled as Product.specs |
| Cart | ❌ | client-side localStorage by design, not a DB collection |
| Wishlist | ✅ | |
| Orders / OrderItems | ✅ | OrderItems embedded in Order |
| Payments | ⚠️ | projected from Order fields, no separate collection |
| Coupons | ✅ | |
| Reviews | ✅ | |
| Addresses | ✅ | embedded in User |
| Banners | ✅ | |
| Notifications | ❌ | excluded |
| Contacts | ✅ | |
| Settings | ✅ | |

---

## 32. Business Rules

| Rule | Status |
|---|---|
| Only Admin creates/manages products | ✅ |
| Customers cannot sell | ✅ |
| Stock updates on successful order | ✅ |
| Only purchasers can review | ✅ |
| Expired coupons rejected | ✅ |
| Out-of-stock blocks purchase | ✅ |
| Payment verified before confirming prepaid orders | ✅ | Razorpay signature check |
| Cancellation/refund follows configured policy | ⚠️ | cancel/return flow works; refund is a manual admin status flip, not an automated Razorpay refund API call |
| Admin has full visibility of orders/customers/inventory/revenue | ✅ |

---

## 33. Future Scope

Correctly out of scope for this build (Android/iOS apps, AI features, WhatsApp commerce, loyalty/referral/membership, abandoned-cart recovery, multi-language/currency, advanced shipping integrations). Not evaluated here.

---

## 34–35. Core User Journey & Deliverables

Full journey (browse → search/filter → product → variant → cart → checkout → address → coupon → payment → confirmation → tracking → review) works end to end. Deliverables checklist matches the sections above.

---

## Summary of what's NOT done

Everything below was closed end-to-end in the Aug 12, 2026 follow-up pass, except items 1 and 12, which were explicitly excluded from that pass.

1. **Notifications** (email/SMS/WhatsApp/in-app) — excluded per explicit instruction. Still not built.
2. ~~Homepage: dedicated discount section, homepage customer-review testimonials.~~ **Done** — `Deals` product showcase (`getDealsProducts`, products with `originalPrice > price`) and a `Testimonials` section (`getTopTestimonials`, top-rated approved reviews) added to the homepage, both toggleable from the CMS below.
3. ~~Product listing: filter by attribute/variant (e.g. color).~~ **Done** — `ProductFilters`/`ShopPageClient` derive every variant group (e.g. "Color") present in the catalogue and expose a dropdown per group.
4. ~~Product detail page: SKU not shown to customer, no "frequently bought together", shipping/return info are generic cards not linked to real policy content.~~ **Done** — SKU shown under the title; `FrequentlyBoughtTogether` (order co-occurrence aggregation, `getFrequentlyBoughtTogether`) added below the buy box; Delivery/Returns cards now link to `/policies/shipping` and `/policies/return`.
5. ~~Search: no attribute-based search.~~ **Done** — the product text index now covers `variants.options.label`, so a color/attribute name (e.g. "Graphite") matches via `/api/products?search=`; the client-side shop-page search also matches variant labels.
6. ~~Checkout: address edit/delete only from Account, not inline mid-checkout.~~ **Done** — `CheckoutForm` now supports inline edit (reuses `AddressForm`) and delete (with confirmation) for saved addresses.
7. ~~Wishlist: no atomic "move to cart" (add + separate remove).~~ **Done** — wishlist page renders products in `wishlistMode`, swapping "Add to Cart" for "Move to Cart" (adds to cart + removes from wishlist in one action).
8. ~~Admin dashboard: no monthly/yearly sales chart, no customer growth chart.~~ **Done** — `getDashboardStats` now aggregates monthly (12mo) and yearly (5yr) sales plus monthly new-customer counts; `SalesTrendChart` generalized (`valueKind`, `dateFormat`, `periodLabel`) and reused for all three new charts.
9. ~~Admin orders: no date-range/amount-range filter controls.~~ **Done** — `/api/orders?admin=true` accepts `dateFrom`/`dateTo`/`amountMin`/`amountMax`; the admin Orders page exposes matching filter inputs.
10. ~~Per-product tax override (only a store-wide rate exists).~~ **Done** — `Product.tax` exposed in admin form + public API; order creation computes tax per line item at the product's own rate (falling back to the store rate), apportioning discount across lines by subtotal share.
11. ~~PIN/ZIP availability is informational (delivery estimate), not a hard checkout gate.~~ **Done** — order creation now rejects (`400`) addresses whose PIN doesn't match a configured delivery zone, whenever zones are configured; unconfigured (empty) zones stay fully permissive.
12. Cloudinary/S3 file uploads — excluded per explicit instruction. Images remain URL fields.
13. ~~Refunds are a manual admin status change, not an automated gateway refund call.~~ **Done** — `refundRazorpayPayment()` is called automatically on order cancellation and on approved return requests (falls back to a manual "refunded" status flip for COD orders; gateway failures are logged and don't block the cancellation/return itself).
14. ~~Homepage-section drag-and-drop CMS builder.~~ **Scoped down, done** — a `HomepageContent` singleton (hero title/subtitle, typographic statement, and a show/hide toggle per optional section) is editable from `/admin/homepage` and wired into the homepage. True drag-and-drop reordering of the hand-built 3D/scroll-animated sections was deliberately not attempted — reordering that bespoke layout freely would risk breaking the existing polished homepage design for a low-value gain in a single-vendor store; toggle + copy editing covers the realistic admin need.
