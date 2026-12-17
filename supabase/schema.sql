-- Jalankan sekali di Supabase → SQL Editor.

-- 1. Tabel kado (isi kado disimpan sebagai JSON)
create table if not exists public.gifts (
  id         text primary key check (id ~ '^[a-z0-9]{8,16}$'),
  data       jsonb not null check (octet_length(data::text) < 30000),
  created_at timestamptz not null default now()
);

alter table public.gifts enable row level security;

-- Izin tingkat tabel (tidak semua project Supabase memberikannya otomatis)
grant usage on schema public to anon, authenticated;
grant insert on public.gifts to anon, authenticated;

-- Siapa pun boleh membuat kado (tanpa akun). Tidak ada policy SELECT/UPDATE/DELETE,
-- jadi isi tabel tidak bisa di-list atau diubah lewat API.
drop policy if exists "anyone can create gifts" on public.gifts;
create policy "anyone can create gifts" on public.gifts
  for insert to anon, authenticated with check (true);

-- Kado hanya bisa dibaca kalau tahu id-nya (lewat fungsi ini).
create or replace function public.get_gift(p_id text)
returns jsonb
language sql
security definer
set search_path = public
stable
as $$
  select data from public.gifts where id = p_id;
$$;

revoke all on function public.get_gift(text) from public;
grant execute on function public.get_gift(text) to anon, authenticated;

-- 2. Bucket foto (publik untuk dibaca lewat URL, tapi tidak bisa di-list)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gift-assets', 'gift-assets', true, 5242880, array['image/jpeg', 'audio/mpeg', 'audio/mp4'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "anyone can upload gift photos" on storage.objects;
create policy "anyone can upload gift photos" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'gift-assets');
