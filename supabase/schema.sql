-- BOCETIN DIGITAL WIDGET · Esquema de base de datos para Supabase
-- Ejecuta este archivo completo en Supabase → SQL Editor → New query → Run.

create extension if not exists pgcrypto;

-- Identificador público corto y difícil de adivinar para las URLs /w/<id>
create or replace function public.bocetin_public_id() returns text
language sql volatile as $$
  select lower(
    substr(encode(gen_random_bytes(16), 'hex'), 1, 8) || '-' ||
    substr(encode(gen_random_bytes(16), 'hex'), 1, 4) || '-' ||
    substr(encode(gen_random_bytes(16), 'hex'), 1, 4) || '-' ||
    substr(encode(gen_random_bytes(16), 'hex'), 1, 12)
  );
$$;

create table if not exists public.widgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  public_id text not null unique default public.bocetin_public_id(),
  type text not null check (type in ('raspa', 'locket', 'countdown')),
  name text not null default 'Mi widget' check (char_length(name) <= 120),
  config jsonb not null default '{}'::jsonb check (pg_column_size(config) < 200000),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists widgets_user_idx on public.widgets (user_id, updated_at desc);

create or replace function public.bocetin_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  new.user_id := old.user_id;      -- nadie puede cambiar el dueño
  new.public_id := old.public_id;  -- el enlace público es permanente
  return new;
end $$;

drop trigger if exists widgets_touch on public.widgets;
create trigger widgets_touch before update on public.widgets
for each row execute function public.bocetin_touch();

-- Seguridad a nivel de fila: cada usuaria solo ve y modifica lo suyo.
alter table public.widgets enable row level security;
-- Los proyectos nuevos de Supabase no dan acceso automático a las tablas.
grant select, insert, update, delete on public.widgets to authenticated;
revoke all on public.widgets from anon;

drop policy if exists "widgets_select_own" on public.widgets;
create policy "widgets_select_own" on public.widgets for select
  to authenticated using (user_id = auth.uid());

drop policy if exists "widgets_insert_own" on public.widgets;
create policy "widgets_insert_own" on public.widgets for insert
  to authenticated with check (user_id = auth.uid());

drop policy if exists "widgets_update_own" on public.widgets;
create policy "widgets_update_own" on public.widgets for update
  to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "widgets_delete_own" on public.widgets;
create policy "widgets_delete_own" on public.widgets for delete
  to authenticated using (user_id = auth.uid());

-- Lectura pública SOLO de widgets publicados y SOLO de los campos necesarios
-- (no expone user_id ni el id interno).
create or replace function public.get_published_widget(p_public_id text)
returns table (public_id text, type text, name text, config jsonb, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select w.public_id, w.type, w.name, w.config, w.updated_at
  from public.widgets w
  where w.public_id = p_public_id and w.is_published = true
  limit 1;
$$;

revoke all on function public.get_published_widget(text) from public;
grant execute on function public.get_published_widget(text) to anon, authenticated;

-- Almacenamiento de fotografías: bucket público de lectura (las fotos aparecen
-- en widgets publicados), escritura solo en la carpeta propia <user_id>/...
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('widget-images', 'widget-images', true, 6291456,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "images_insert_own" on storage.objects;
create policy "images_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id = 'widget-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "images_update_own" on storage.objects;
create policy "images_update_own" on storage.objects for update to authenticated
  using (bucket_id = 'widget-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "images_delete_own" on storage.objects;
create policy "images_delete_own" on storage.objects for delete to authenticated
  using (bucket_id = 'widget-images' and (storage.foldername(name))[1] = auth.uid()::text);
