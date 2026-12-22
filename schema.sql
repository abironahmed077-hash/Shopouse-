-- ==========================================================
-- Supabase SQL Editor-এ পুরোটা পেস্ট করে RUN করুন
-- ==========================================================
-- ১. নিচের abdulmajedabir@gmail.com জায়গায় আপনার Gmail লিখুন (দুই জায়গায়)

-- ---------- টেবিল ----------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  created_at timestamptz default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric not null check (price >= 0),
  description text default '',
  category text default '',
  stock int not null default 0 check (stock >= 0),
  image_url text,
  created_at timestamptz default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  phone text not null,
  address text not null,
  total numeric not null,
  status text not null default 'pending'
    check (status in ('pending','confirmed','delivered','cancelled')),
  created_at timestamptz default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,
  price numeric not null,
  qty int not null check (qty > 0)
);

create table if not exists settings (
  key text primary key,
  value text
);

-- ---------- অ্যাডমিন চেক ----------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower('abdulmajedabir@gmail.com');
$$;

-- ---------- নতুন ইউজার হলে profile তৈরি ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into profiles (id, email, full_name, phone)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Row Level Security ----------
alter table profiles enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table settings enable row level security;

-- products: সবাই দেখতে পারবে, শুধু অ্যাডমিন বদলাতে পারবে
create policy "products_read_all" on products for select using (true);
create policy "products_admin_insert" on products for insert with check (is_admin());
create policy "products_admin_update" on products for update using (is_admin()) with check (is_admin());
create policy "products_admin_delete" on products for delete using (is_admin());

-- orders: যে কেউ অর্ডার দিতে পারবে; দেখতে পারবে অ্যাডমিন বা নিজের অর্ডার
create policy "orders_insert_anyone" on orders for insert with check (true);
create policy "orders_read_admin_or_owner" on orders for select
  using (is_admin() or user_id = auth.uid());
create policy "orders_admin_update" on orders for update using (is_admin()) with check (is_admin());
create policy "orders_admin_delete" on orders for delete using (is_admin());

-- order_items: অর্ডারের সাথে যোগ হবে, অ্যাডমিন বা অর্ডারের মালিক দেখতে পারবে
create policy "order_items_insert_anyone" on order_items for insert with check (true);
create policy "order_items_read_admin_or_owner" on order_items for select
  using (
    is_admin() or exists (
      select 1 from orders o where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );
create policy "order_items_admin_delete" on order_items for delete using (is_admin());

-- profiles: নিজেরটা বা অ্যাডমিন সবারটা দেখতে পারবে
create policy "profiles_read_own_or_admin" on profiles for select
  using (id = auth.uid() or is_admin());
create policy "profiles_update_own" on profiles for update
  using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles_insert_own" on profiles for insert
  with check (id = auth.uid());
create policy "profiles_admin_delete" on profiles for delete using (is_admin());

-- settings: সবাই পড়তে পারবে (ফোন নম্বর, ব্যানার), শুধু অ্যাডমিন বদলাবে
create policy "settings_read_all" on settings for select using (true);
create policy "settings_admin_write" on settings for insert with check (is_admin());
create policy "settings_admin_update" on settings for update using (is_admin()) with check (is_admin());
create policy "settings_admin_delete" on settings for delete using (is_admin());

-- ---------- ছবির Storage bucket ----------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "product_images_public_read" on storage.objects for select
  using (bucket_id = 'product-images');
create policy "product_images_admin_insert" on storage.objects for insert
  with check (bucket_id = 'product-images' and is_admin());
create policy "product_images_admin_update" on storage.objects for update
  using (bucket_id = 'product-images' and is_admin());
create policy "product_images_admin_delete" on storage.objects for delete
  using (bucket_id = 'product-images' and is_admin());

-- ---------- শুরুর সেটিংস ----------
insert into settings (key, value) values
  ('shop_name', 'shopouse'),
  ('shop_phone', ''),
  ('banner_url', ''),
  ('categories', 'বই,খাবার,কাপড়,IT ও টেক,সৌন্দর্য,ঘরের জিনিস,খেলনা')
on conflict (key) do nothing;
-- ==========================================================
-- বিক্রেতা (Facebook/Google লগইন) ও পণ্যের নতুন তথ্যের জন্য
-- আগে schema.sql চালিয়ে থাকলে শুধু এটা Supabase SQL Editor-এ RUN করুন
-- ==========================================================

alter table products add column if not exists owner_id uuid references auth.users(id) on delete set null;
alter table products add column if not exists shop_name text default '';
alter table products add column if not exists phone text default '';
alter table products add column if not exists whatsapp text default '';
alter table products add column if not exists facebook text default '';
alter table products add column if not exists instagram text default '';
alter table products add column if not exists image_urls text[] not null default '{}';

-- লগইন করা যে কেউ নিজের পণ্য যোগ করতে পারবে (owner_id = নিজের আইডি)
drop policy if exists "products_owner_insert" on products;
create policy "products_owner_insert" on products for insert
  with check (owner_id = auth.uid());

-- লগইন করা ইউজার নিজের ফোল্ডারে (ইউজার আইডি নামে) ছবি আপলোড করতে পারবে
drop policy if exists "product_images_owner_insert" on storage.objects;
create policy "product_images_owner_insert" on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text);
