-- 1) Роли в profiles (ошибка profiles_role_check)
-- Supabase Dashboard → SQL Editor → Run

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (
    role IS NULL
    OR role IN (
      'supplier',
      'manufacturer',
      'buyer',
      'recycler',
      'logistics',
      'admin'
    )
  );

-- 2) Bucket для фото объявлений (Storage → New bucket → name: listings, Public: ON)
-- Политики (SQL), если загрузка из клиента запрещена:

-- insert into storage.buckets (id, name, public)
-- values ('listings', 'listings', true)
-- on conflict (id) do nothing;

-- create policy "Public read listings"
-- on storage.objects for select
-- using (bucket_id = 'listings');

-- create policy "Auth upload listings"
-- on storage.objects for insert
-- to authenticated
-- with check (bucket_id = 'listings' and (storage.foldername(name))[1] = auth.uid()::text);

-- create policy "Auth update own listings"
-- on storage.objects for update
-- to authenticated
-- using (bucket_id = 'listings' and (storage.foldername(name))[1] = auth.uid()::text);
