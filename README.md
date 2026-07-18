# ThreadHouse — Premium Clothing Store (India)

A production-ready e-commerce storefront + hidden admin dashboard, built with:

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS**
- **Supabase** (Postgres database + Auth + Storage)
- **Razorpay** (payments, settles directly into your own account)

---

## 1. What's included

**Storefront** (`/`)
- Home page with editable banner, category grid, latest arrivals
- Category pages for all 11 categories (Sweatpants, Shirts, T-Shirts, Baggy
  Pants, Track Pants, Jeans, Hoodies, Shorts, Shoes, Caps, Accessories)
- Product detail page — images, sizes, colours, live stock, Add to Cart /
  Buy Now
- Search
- Cart with quantity editing
- Checkout with Razorpay Checkout (UPI, cards, netbanking, wallets)
- Contact page (pulls address/phone/email from Store Settings)
- Fully responsive

**Admin dashboard** (`/admin`) — completely separate layout, no link to it
anywhere on the storefront
- `/admin/login` is the ONLY page a signed-out visitor can see; every other
  `/admin/*` route is hard-blocked by middleware and bounced to login
- Only the one account you create in `admin_users` can ever get in — a
  normal Supabase Auth login that isn't in that table is signed straight
  back out
- Products: add / edit / delete, multi-image upload, price, stock, mark
  out-of-stock, low-stock threshold
- Categories: create / delete
- Orders: view all orders, customer details, payment status, update order
  status (pending → processing → shipped → delivered / cancelled)
- Store Settings: store name, address, contact number/email, homepage
  banner text + image
- Analytics: total orders, total revenue, today/week/month sales, best
  sellers, low-stock and out-of-stock alerts

**Payments**
- `/api/razorpay/create-order` re-checks stock and re-prices from the
  database (never trusts the client), then creates a Razorpay order
- Razorpay Checkout collects payment straight into **your** Razorpay
  account — there is no split/marketplace routing, because the API keys
  used are your own
- `/api/razorpay/verify` verifies the HMAC signature Razorpay returns,
  then — and only then — saves the order and decrements stock
  (`decrement_stock` Postgres function)

---

## 2. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the entire contents of
   [`supabase/schema.sql`](./supabase/schema.sql). This creates every
   table, RLS policy, the stock-decrement function, and seeds the 11
   categories.
3. Create a **Storage bucket** named `product-images` (Storage → New
   bucket) and make it **public** (so product photos load on the
   storefront). No extra policy is needed for public read; the admin
   upload calls run with the logged-in admin's session.
4. Create your one admin login:
   - Go to **Authentication → Users → Add user**, enter the admin email
     and password you want to log in with.
   - Copy that user's UUID.
   - Back in the SQL Editor, run:
     ```sql
     insert into admin_users (auth_user_id, email)
     values ('f8194540-be58-4c1c-9b7b-14764a7d50a4', 'sellvapravincs@gmail.com');
     ```
   - That's it — only this one row can ever access `/admin`.
5. Grab your project's API keys from **Settings → API**:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret —
     server-only, never exposed to the browser)

---

## 3. Razorpay setup

1. Create/log into your [Razorpay](https://razorpay.com) account (this
   should be the **business owner's own account** — payments go straight
   here, nowhere else).
2. Go to **Settings → API Keys** and generate a key pair.
   - Use **Test Mode** keys first to verify the full flow, then switch to
     **Live Mode** keys before launch.
3. Set:
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID` = your Key ID
   - `RAZORPAY_KEY_SECRET` = your Key Secret (server-only)
4. No webhook is required for the basic flow — payment is verified
   synchronously via signature check in `/api/razorpay/verify`. If you
   want extra protection against a browser tab closing mid-payment, add a
   Razorpay webhook pointed at a new `/api/razorpay/webhook` route later.

---

## 4. Environment variables

Copy `.env.example` to `.env.local` and fill in every value:

```bash
cp .env.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

NEXT_PUBLIC_RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

NEXT_PUBLIC_SITE_URL=
```

---

## 5. Run locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` for the store and
`http://localhost:3000/admin` for the dashboard.

---

## 6. Deploy

### Vercel (recommended)
1. Push this repo to GitHub.
2. Import it in [vercel.com/new](https://vercel.com/new).
3. Add all the environment variables from `.env.example` in the Vercel
   project settings.
4. Deploy. Update `NEXT_PUBLIC_SITE_URL` to your production domain.

### Netlify
1. Push to GitHub, then **Add new site → Import an existing project**.
2. Build command: `npm run build` — Netlify's Next.js runtime plugin
   handles the rest automatically.
3. Add the same environment variables under **Site settings → Environment
   variables**.

---

## 7. Notes on security

- `/admin` is protected two ways: `middleware.ts` blocks every request to
  `/admin/*` (except `/admin/login`) unless there's a valid Supabase
  session **and** that user has a row in `admin_users`; Postgres RLS
  enforces the same rule at the database level via the `is_admin()`
  function, so even a direct API call can't bypass it.
- The storefront never links to `/admin` anywhere — no nav item, no
  footer link, nothing crawlable.
- `SUPABASE_SERVICE_ROLE_KEY` is only read inside server-side API routes
  (`/api/razorpay/*`) and is never sent to the browser.
- Stock and price are always re-verified server-side before a Razorpay
  order is created — a tampered client-side cart can't under-charge or
  oversell.

---

## 8. Project structure

```
app/
  (store)/            storefront pages — home, categories, products, search, cart, checkout, contact
  admin/
    login/             the only page visible when signed out
    (dashboard)/        sidebar-wrapped admin pages (protected)
  api/razorpay/         create-order + verify routes
components/
  admin/               admin-only UI (forms, sidebar, order rows)
  *.tsx                storefront UI (navbar, footer, product card, cart actions)
lib/
  supabase/            browser / server / service-role Supabase clients
  cart-store.ts        zustand cart (persisted to localStorage)
  razorpay.ts          server-side Razorpay SDK instance
supabase/schema.sql    full DB schema, RLS policies, seed categories
middleware.ts          hard-protects every /admin route
```
