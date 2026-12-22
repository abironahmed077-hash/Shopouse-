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
