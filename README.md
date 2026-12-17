# ShopEzzy — Multi-Vendor E-Commerce Marketplace

A Next.js + TypeScript marketplace starter using PostgreSQL/Prisma, Firebase integration points, Razorpay integration points, OpenStreetMap/Leaflet and PWA manifest support.

## Current implementation status

This repository is a **working application scaffold / MVP foundation**, not a production-ready marketplace yet.

Implemented:
- Responsive marketplace landing page and product catalogue backed by PostgreSQL when configured, with demo fallback products.
- Product detail route.
- Vendor application form and pending vendor record creation.
- Vendor and admin dashboard preview pages.
- Prisma schema for marketplace identity, vendors, products, orders, payments, ledger and refunds.
- Product listing API.
- Razorpay order-creation example, payment signature verification and webhook signature validation.
- OpenStreetMap/Leaflet location picker demo.
- Firebase client initialization.
- PWA web manifest.

Not yet production-enabled:
- Real Firebase login/session exchange and authorization.
- Complete cart, checkout and transactional order creation.
- Payment/order state persistence and idempotent webhook event processing.
- Razorpay Route linked-account onboarding, transfers, reversals and reconciliation.
- COD fulfilment/cash collection operations.
- Admin CRUD and approval workflows.
- Complete vendor product and order management.
- Production service worker, push subscription flow and offline cache policy.
- Shipping provider integration, GST/tax rules, returns and invoice generation.

The demo role cookie is only a UI preview mechanism. It is not authentication and must never be used to protect production data. The order API intentionally returns HTTP 501 until a trusted server-side session and transactional checkout are implemented.

## Stack

- Next.js App Router, React, TypeScript
- PostgreSQL + Prisma
- Firebase client SDK / Firebase Admin integration point
- Razorpay Node SDK
- OpenStreetMap + Leaflet
- Zod validation

## Run locally

1. Install Node.js LTS and PostgreSQL.
2. Copy `.env.example` to `.env.local` and configure `DATABASE_URL`.
3. Install packages:

   ```bash
   npm install
   ```

4. Generate Prisma client and create database tables:

   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

5. Seed one demo vendor and product:

   ```bash
   npm run db:seed
   ```

6. Start development:

   ```bash
   npm run dev
   ```

Open http://localhost:3000.

## Preview routes

- `/` — storefront
- `/products` — catalogue
- `/products/[id]` — product detail
- `/vendor/register` — vendor application
- `/login` — demo portal selector (not production auth)
- `/vendor/dashboard` — vendor preview
- `/admin/dashboard` — admin preview
- `/location-demo` — Leaflet location picker
- `/api/products` — product listing endpoint

## Important production requirements

- Implement Firebase ID-token verification on the server and exchange it for secure, HTTP-only sessions.
- Derive customer identity from the verified session, never from request JSON.
- Calculate prices, discounts, commissions, tax and shipping on the server.
- Use database transactions for order creation, inventory reservation and ledger writes.
- Verify Razorpay signatures and webhooks; persist event IDs and process them idempotently.
- Do not trigger vendor payouts from unverified browser events.
- Configure Razorpay Route only after account/product approval.
- Keep KYC documents private and use server-authorized access.
- Use a production tile provider or self-host map tiles for traffic beyond public OSM tile policy.
- Configure a real service worker and test install/offline behavior.
- Add rate limits, audit logs, backups, monitoring and deployment secrets.

## PWA

`src/app/manifest.ts` provides the web app manifest. Add branded `public/icons/icon-192.png` and `public/icons/icon-512.png`. A production service worker and push subscription implementation still need to be configured. Never cache authenticated pages, checkout or payment data.

## Environment

See `.env.example`. Never commit real secrets. Firebase Admin and Razorpay secret credentials must only be used on the server.

## Project estimate reference

The proposed development with an estimated 8–10 week delivery timeline. Hosting, domain, third-party transaction fees, paid Firebase usage, map provider fees, shipping charges and external provider approvals are separate.

#Folder Architecture
## 📁 Project Folder Structure

```text
multivendor-marketplace/
│
├── public/
│   ├── icons/
│   ├── images/
│   ├── manifest.json
│   ├── favicon.ico
│   └── offline.html
│
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
│
├── src/
│   │
│   ├── app/
│   │   │
│   │   ├── (store)/
│   │   │   ├── page.tsx
│   │   │   ├── products/
│   │   │   ├── categories/
│   │   │   ├── vendors/
│   │   │   ├── cart/
│   │   │   ├── checkout/
│   │   │   ├── wishlist/
│   │   │   └── orders/
│   │   │
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   ├── forgot-password/
│   │   │   └── verify/
│   │   │
│   │   ├── vendor/
│   │   │   ├── dashboard/
│   │   │   ├── onboarding/
│   │   │   ├── kyc/
│   │   │   ├── products/
│   │   │   ├── inventory/
│   │   │   ├── orders/
│   │   │   ├── earnings/
│   │   │   ├── settlements/
│   │   │   └── settings/
│   │   │
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   ├── vendors/
│   │   │   ├── customers/
│   │   │   ├── products/
│   │   │   ├── categories/
│   │   │   ├── orders/
│   │   │   ├── payments/
│   │   │   ├── commissions/
│   │   │   ├── refunds/
│   │   │   ├── settlements/
│   │   │   ├── reports/
│   │   │   └── settings/
│   │   │
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── products/
│   │   │   ├── vendors/
│   │   │   ├── orders/
│   │   │   ├── inventory/
│   │   │   ├── payments/
│   │   │   │   ├── create-order/
│   │   │   │   ├── verify/
│   │   │   │   └── webhook/
│   │   │   ├── razorpay/
│   │   │   │   ├── linked-accounts/
│   │   │   │   ├── transfers/
│   │   │   │   └── refunds/
│   │   │   ├── notifications/
│   │   │   └── locations/
│   │   │
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── manifest.ts
│   │   └── not-found.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── storefront/
│   │   ├── vendor/
│   │   ├── admin/
│   │   ├── checkout/
│   │   ├── maps/
│   │   └── pwa/
│   │
│   ├── features/
│   │   ├── authentication/
│   │   ├── products/
│   │   ├── vendors/
│   │   ├── cart/
│   │   ├── orders/
│   │   ├── payments/
│   │   ├── commissions/
│   │   ├── inventory/
│   │   ├── shipping/
│   │   └── notifications/
│   │
│   ├── lib/
│   │   ├── validations/
│   │   ├── prisma.ts
│   │   ├── firebase-admin.ts
│   │   ├── firebase-client.ts
│   │   ├── razorpay.ts
│   │   ├── maps.ts
│   │   ├── auth.ts
│   │   ├── permissions.ts
│   │   └── utils.ts
│   │
│   ├── services/
│   │   ├── order.service.ts
│   │   ├── vendor.service.ts
│   │   ├── payment.service.ts
│   │   ├── commission.service.ts
│   │   ├── settlement.service.ts
│   │   ├── inventory.service.ts
│   │   └── notification.service.ts
│   │
│   ├── hooks/
│   ├── types/
│   ├── constants/
│   └── middleware.ts
│
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```
# updated version after implement the vendor functionality
# Shopezzy: Multi-Vendor E-Commerce Marketplace

A Next.js + TypeScript marketplace using PostgreSQL/Prisma, Razorpay, OpenStreetMap/Leaflet and a PWA manifest, with Firebase integration points.

## Current implementation status

This is a **working MVP foundation, not production-ready**. The main shopping, vendor and admin flows work in development using a demo identity (see "Demo identity" below).

### Implemented

**Storefront**
- Landing page with approved products from approved vendors, real product images and a quantity selector.
- Product detail route and catalogue.
- Cart saved in the browser, with quantity changes and removal.
- Checkout with a delivery address, plus an optional map location saved on the order.
- Cash on delivery and online payment through Razorpay.
- "My orders" page with items, payment status and a delivery progress bar.

**Checkout and payments**
- Prices, totals, commission and stock are calculated on the server inside a database transaction.
- Razorpay orders are created on the server, and payments are verified by signature and by checking the payment with Razorpay.
- Webhook (`/api/payments/webhook`) validates the signature, ignores repeats, and records events in `PaymentEvent`.
- Failed payment starts cancel the order and restore stock.

**Vendor area** (`/vendor/*`)
- Overview with sales chart, recent orders and low-stock list.
- Products: add, edit, publish for review, archive and restore, update stock, image preview, and add new categories.
- Orders: move an order forward from confirmed to delivered. Online orders can be updated only after payment.
- Earnings: delivered sales, commission and recorded payouts.
- Store settings: name, description and GSTIN.

**Admin area** (`/admin/*`)
- Dashboard with charts for orders, vendors and products.
- Vendor approval, rejection and suspension.
- Product approval, rejection and take-down.
- Every moderation action is written to `AuditLog`.

**Other**
- Prisma schema for users, vendors, products, orders, payments, ledger and refunds.
- OpenStreetMap/Leaflet location picker with "Use my location".
- Firebase client initialisation and PWA manifest.

### Not yet production-enabled

- **Real login.** Firebase sign-in, server-verified sessions and per-user authorization.
- Admin pages for customers, categories, orders, payments, commissions, refunds, settlements and reports.
- Razorpay Route: linked accounts, vendor transfers, refunds and reconciliation.
- Releasing stock held by unpaid online orders (needs a scheduled job).
- Order cancellation, returns and invoices.
- Vendor onboarding and KYC document upload with private storage.
- Product image upload (images are currently pasted links).
- Cash collection tracking for COD, and writing ledger entries on delivery.
- Shipping charges, GST and tax rules, and shipping provider integration.
- Production service worker, push notifications and offline policy.

## Demo identity (development only)

The app has no real authentication yet.

- `demo-role` cookie: set to `CUSTOMER`, `VENDOR` or `ADMIN` to open the matching area. Anyone can change it, so it protects nothing.
- Vendor pages use the vendor linked to `vendor@demo.local`.
- Checkout and "My orders" use the customer `customer@demo.local`.
- In production (`NODE_ENV=production`) checkout, admin actions and the demo vendor lookup are **blocked on purpose**, until real login replaces them.

## Stack

- Next.js App Router, React, TypeScript
- PostgreSQL + Prisma
- Razorpay (REST API, no SDK required)
- OpenStreetMap + Leaflet
- Firebase client SDK (Admin integration point)

## Run locally

1. Install Node.js LTS and PostgreSQL.
2. Copy `.env.example` to `.env.local` and fill in the values below.
3. Install packages:

   ```bash
   npm install
   ```

4. Create the database tables:

   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

5. Add demo data (vendor, customer and a category):

   ```bash
   npx tsx prisma/seed-demo.ts
   ```

6. Start development:

   ```bash
   npm run dev
   ```

Open http://localhost:3000.

### Environment variables

```env
DATABASE_URL="postgresql://..."
RAZORPAY_KEY_ID="rzp_test_..."
RAZORPAY_KEY_SECRET="..."
RAZORPAY_WEBHOOK_SECRET="..."
```

Use Razorpay **Test Mode** keys and turn on automatic payment capture. Create a webhook for `payment.captured` and `order.paid` pointing to `/api/payments/webhook`. Razorpay cannot reach `localhost`, so use a tunnel to test it. Never commit real secrets, and keep secret keys on the server only.

## Routes

| Route | Purpose |
|---|---|
| `/` | Storefront |
| `/products`, `/products/[id]` | Catalogue and product detail |
| `/cart` | Cart and checkout |
| `/orders` | Customer order history |
| `/location-demo` | Delivery location picker |
| `/login` | Demo portal selector (not real auth) |
| `/vendor/register` | Vendor application |
| `/vendor/dashboard`, `/vendor/products`, `/vendor/orders`, `/vendor/earnings`, `/vendor/settings` | Vendor area |
| `/admin/dashboard`, `/admin/vendors`, `/admin/products` | Admin area |
| `/api/payments/webhook` | Razorpay webhook |

## Where the main code lives

| Path | What it does |
|---|---|
| `src/features/cart/actions.ts` | Checkout: validation, stock, order and payment creation |
| `src/features/payments/` | Razorpay helpers and payment confirmation |
| `src/features/products/actions.ts` | Vendor product actions and categories |
| `src/features/vendors/` | Current vendor lookup, order flow and settings |
| `src/features/admin/actions.ts` | Vendor and product moderation with audit log |
| `src/components/vendor/ProductForm.tsx` | Product form with image preview |
| `src/components/admin/` | Charts and admin styles |
| `src/components/maps/` | Leaflet map components |

## Important production requirements

- Verify Firebase ID tokens on the server and exchange them for secure, HTTP-only sessions.
- Take customer and vendor identity from the verified session, never from request data or cookies a user can edit.
- Keep calculating prices, commission, tax and shipping on the server.
- Expire unpaid online orders, after confirming with Razorpay that no payment arrived.
- Do not start vendor payouts from unverified browser events.
- Configure Razorpay Route only after account and product approval.
- Keep KYC documents private, with server-authorised access.
- Use a production map tile provider for traffic beyond the public OpenStreetMap policy.
- Add rate limits, audit logs, backups, monitoring and deployment secrets.

## PWA

`src/app/manifest.ts` provides the web app manifest. Add branded `public/icons/icon-192.png` and `public/icons/icon-512.png`. A production service worker and push notifications still need to be configured. Never cache authenticated pages, checkout or payment data.

## Folder architecture

```text
multivendor-marketplace/
├── public/
│   ├── icons/
│   ├── images/
│   ├── manifest.json
│   ├── favicon.ico
│   └── offline.html
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   ├── seed.ts
│   └── seed-demo.ts
├── src/
│   ├── app/
│   │   ├── (store)/        page, products, categories, vendors, cart, checkout, wishlist, orders
│   │   ├── (auth)/         login, register, forgot-password, verify
│   │   ├── vendor/         dashboard, onboarding, kyc, products, inventory, orders, earnings, settlements, settings
│   │   ├── admin/          dashboard, vendors, customers, products, categories, orders, payments,
│   │   │                   commissions, refunds, settlements, reports, settings
│   │   ├── api/            auth, products, vendors, orders, inventory, payments (webhook), razorpay,
│   │   │                   notifications, locations
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── manifest.ts
│   │   └── not-found.tsx
│   ├── components/         ui, layout, storefront, vendor, admin, checkout, maps, pwa
│   ├── features/           authentication, products, vendors, admin, cart, orders, payments,
│   │                       commissions, inventory, shipping, notifications
│   ├── lib/                validations, prisma.ts, firebase-admin.ts, firebase-client.ts, razorpay.ts,
│   │                       maps.ts, auth.ts, permissions.ts, money.ts, utils.ts
│   ├── services/           order, vendor, payment, commission, settlement, inventory, notification
│   ├── hooks/
│   ├── types/
│   ├── constants/
│   └── middleware.ts
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

Folders in the plan that have no code yet (for example `services/` and `permissions.ts`) are placeholders for the pending work above.

## Project estimate reference

The proposed development has an estimated delivery timeline of 8 to 10 weeks. Hosting, domain, third-party transaction fees, paid Firebase usage, map provider fees, shipping charges and external provider approvals are separate.
