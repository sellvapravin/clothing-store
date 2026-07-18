-- =========================================================
-- THREADHOUSE STORE — SUPABASE SCHEMA
-- Run this whole file in: Supabase Dashboard > SQL Editor
-- =========================================================

create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------
-- CATEGORIES
-- ---------------------------------------------------------
create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  slug text not null unique,
  image_url text,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------
-- PRODUCTS
-- ---------------------------------------------------------
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  category_id uuid references categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  price numeric(10,2) not null,
  compare_at_price numeric(10,2),
  images text[] default '{}',
  sizes text[] default '{}',          -- e.g. {S,M,L,XL,XXL}
  colors text[] default '{}',         -- e.g. {Black,Navy,Olive}
  stock int not null default 0,
  is_out_of_stock boolean generated always as (stock <= 0) stored,
  low_stock_threshold int default 5,
  is_active boolean default true,
  is_featured boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_products_category on products(category_id);
create index if not exists idx_products_active on products(is_active);
create index if not exists idx_products_name_search on products using gin (to_tsvector('english', name || ' ' || coalesce(description,'')));

-- ---------------------------------------------------------
-- CUSTOMERS (linked to Supabase auth.users for logged-in
-- shoppers; guest checkout also writes a row here)
-- ---------------------------------------------------------
create table if not exists customers (
  id uuid primary key default uuid_generate_v4(),
  auth_user_id uuid references auth.users(id) on delete set null,
  full_name text,
  email text,
  phone text,
  address_line text,
  city text,
  state text,
  pincode text,
  created_at timestamptz default now()
);

create index if not exists idx_customers_auth_user on customers(auth_user_id);

-- ---------------------------------------------------------
-- ORDERS
-- ---------------------------------------------------------
create type order_status as enum ('pending','processing','shipped','delivered','cancelled');
create type payment_status as enum ('created','paid','failed','refunded');

create table if not exists orders (
  id uuid primary key default uuid_generate_v4(),
  order_number text not null unique,
  customer_id uuid references customers(id) on delete set null,
  items jsonb not null,               -- snapshot: [{product_id,name,size,color,qty,price}]
  subtotal numeric(10,2) not null,
  shipping_fee numeric(10,2) default 0,
  total numeric(10,2) not null,
  shipping_address jsonb not null,    -- {full_name,phone,address_line,city,state,pincode}
  status order_status not null default 'pending',
  payment_status payment_status not null default 'created',
  razorpay_order_id text,
  razorpay_payment_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_orders_customer on orders(customer_id);
create index if not exists idx_orders_status on orders(status);
create index if not exists idx_orders_created on orders(created_at desc);

-- ---------------------------------------------------------
-- PAYMENTS (raw Razorpay event log, one row per attempt)
-- ---------------------------------------------------------
create table if not exists payments (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id) on delete cascade,
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  amount numeric(10,2),
  status payment_status not null default 'created',
  raw_response jsonb,
  created_at timestamptz default now()
);

create index if not exists idx_payments_order on payments(order_id);

-- ---------------------------------------------------------
-- ADMIN USERS
-- Only ever contains the one store-owner row. Login is done
-- via Supabase Auth (email+password); this table just flags
-- which auth user is allowed into /admin.
-- ---------------------------------------------------------
create table if not exists admin_users (
  id uuid primary key default uuid_generate_v4(),
  auth_user_id uuid not null references auth.users(id) on delete cascade unique,
  email text not null unique,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------
-- STORE SETTINGS (single row: banner, name, address, phone)
-- ---------------------------------------------------------
create table if not exists store_settings (
  id int primary key default 1,
  store_name text not null default 'ThreadHouse',
  store_address text default '',
  contact_number text default '',
  contact_email text default '',
  banner_heading text default 'New Season, New Streetwear',
  banner_subheading text default 'Premium fits, made for the everyday grind.',
  banner_image_url text,
  updated_at timestamptz default now(),
  constraint single_row check (id = 1)
);
insert into store_settings (id) values (1) on conflict (id) do nothing;

-- =========================================================
-- FUNCTION: atomically reduce stock after a paid order
-- Called from the server-side payment verification route
-- with the service-role key (bypasses RLS).
-- =========================================================
create or replace function decrement_stock(p_product_id uuid, p_qty int)
returns void as $$
begin
  update products
  set stock = greatest(stock - p_qty, 0),
      updated_at = now()
  where id = p_product_id;
end;
$$ language plpgsql security definer;

-- Auto-generate a human-readable order number
create or replace function generate_order_number()
returns trigger as $$
begin
  if new.order_number is null then
    new.order_number := 'TH' || to_char(now(),'YYMMDD') || '-' || lpad(floor(random()*10000)::text,4,'0');
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_order_number on orders;
create trigger trg_order_number
before insert on orders
for each row execute function generate_order_number();

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================
alter table categories enable row level security;
alter table products enable row level security;
alter table customers enable row level security;
alter table orders enable row level security;
alter table payments enable row level security;
alter table admin_users enable row level security;
alter table store_settings enable row level security;

-- Public (anon) can READ categories, active products, and settings
create policy "public read categories" on categories for select using (true);
create policy "public read active products" on products for select using (is_active = true);
create policy "public read settings" on store_settings for select using (true);

-- Helper: is the current auth user the admin?
create or replace function is_admin()
returns boolean as $$
  select exists (
    select 1 from admin_users where auth_user_id = auth.uid()
  );
$$ language sql stable security definer;

-- Admin full access to everything
create policy "admin manage categories" on categories for all using (is_admin()) with check (is_admin());
create policy "admin manage products" on products for all using (is_admin()) with check (is_admin());
create policy "admin manage settings" on store_settings for all using (is_admin()) with check (is_admin());
create policy "admin read all orders" on orders for select using (is_admin());
create policy "admin update orders" on orders for update using (is_admin());
create policy "admin read all customers" on customers for select using (is_admin());
create policy "admin read all payments" on payments for select using (is_admin());
create policy "admin read admin_users" on admin_users for select using (is_admin());

-- Customers can read/insert their own customer row & orders
create policy "customer read own row" on customers for select using (auth_user_id = auth.uid());
create policy "customer insert own row" on customers for insert with check (true);
create policy "customer read own orders" on orders for select using (
  customer_id in (select id from customers where auth_user_id = auth.uid())
);

-- Orders/payments are otherwise written only by the server
-- using the service-role key (checkout + webhook routes),
-- which bypasses RLS entirely, so no public insert policy
-- is needed on orders/payments.

-- =========================================================
-- SEED DATA: categories
-- =========================================================
insert into categories (name, slug, sort_order) values
  ('Sweatpants', 'sweatpants', 1),
  ('Shirts', 'shirts', 2),
  ('T-Shirts', 't-shirts', 3),
  ('Baggy Pants', 'baggy-pants', 4),
  ('Track Pants', 'track-pants', 5),
  ('Jeans', 'jeans', 6),
  ('Hoodies', 'hoodies', 7),
  ('Shorts', 'shorts', 8),
  ('Shoes', 'shoes', 9),
  ('Caps', 'caps', 10),
  ('Accessories', 'accessories', 11)
on conflict (slug) do nothing;

-- =========================================================
-- IMPORTANT — creating the one admin account:
-- 1. In Supabase Dashboard > Authentication > Users, click
--    "Add user" and create a user with the admin email +
--    password you want to use.
-- 2. Copy that user's UUID, then run:
--
--    insert into admin_users (auth_user_id, email)
--    values ('paste-uuid-here', 'admin@example.com');
--
-- Only rows present in admin_users can ever access /admin.
-- =========================================================
