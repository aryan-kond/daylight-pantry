-- Daylight Pantry database. Safe to run again: it only creates what is missing.

create table if not exists users (
  id serial primary key,
  name text not null,
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id text primary key,
  name text not null,
  category text not null,
  description text not null,
  net_weight text not null,
  price integer not null check (price >= 0),
  sort_order integer not null default 0
);

create table if not exists promo_codes (
  code text primary key,
  percent_off integer not null check (percent_off between 1 and 100),
  active boolean not null default true
);

-- Order numbers look like DP-100001, DP-100002 ...
create sequence if not exists order_number_seq start 100001;

create table if not exists orders (
  id serial primary key,
  order_number text not null unique default ('DP-' || nextval('order_number_seq')),
  user_id integer references users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  address_line text not null,
  city text not null,
  state text not null,
  pincode text not null,
  payment_method text not null check (payment_method in ('online', 'cod')),
  payment_status text not null check (payment_status in ('paid', 'pending')),
  promo_code text,
  subtotal integer not null,
  discount integer not null,
  delivery_fee integer not null,
  total integer not null,
  status text not null default 'confirmed',
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id serial primary key,
  order_id integer not null references orders(id) on delete cascade,
  product_id text not null references products(id),
  product_name text not null,
  unit_price integer not null,
  quantity integer not null check (quantity between 1 and 99)
);

create table if not exists contact_messages (
  id serial primary key,
  name text not null,
  email text not null,
  phone text,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists newsletter_subscribers (
  id serial primary key,
  email text not null unique,
  created_at timestamptz not null default now()
);

create index if not exists orders_user_id_idx on orders (user_id);