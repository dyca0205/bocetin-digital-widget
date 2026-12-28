-- BOCETIN DIGITAL · Sitio: productos, textos, archivos privados y administración
-- Ejecuta primero schema.sql y después este archivo completo en Supabase → SQL Editor → Run.
-- Se puede volver a ejecutar sin perder datos.

-- Quién administra. Nadie puede agregarse desde la web: solo desde el SQL Editor.
create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.site_admins enable row level security;
revoke all on public.site_admins from anon, authenticated;

create or replace function public.is_site_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.site_admins a where a.user_id = auth.uid());
$$;
revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to anon, authenticated;

-- Textos y datos de contacto (una sola fila)
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 100000)
);

-- Productos. No guardar aquí nada privado: los publicados los puede leer cualquiera.
create table if not exists public.products (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(id) <= 60),
  name text not null check (char_length(name) between 1 and 120),
  kind text not null default 'plantilla' check (kind in ('plantilla', 'pdf', 'clase')),
  summary text not null default '' check (char_length(summary) <= 600),
  includes text[] not null default '{}',
  image_url text not null default '',
  video_url text not null default '' check (video_url = '' or video_url like 'https://%'),
  price_pen numeric(10, 2) check (price_pen >= 0),
  price_usd numeric(10, 2) check (price_usd >= 0),
  hotmart_url text not null default '' check (hotmart_url = '' or hotmart_url like 'https://%'),
  paypal_url text not null default '' check (paypal_url = '' or paypal_url like 'https://%'),
  is_published boolean not null default false,
  position int not null default 0
);

-- Entrega: enlace de la plantilla o clase y notas. Solo administración.
create table if not exists public.product_delivery (
  product_id text primary key references public.products(id) on delete cascade,
  link text not null default '' check (link = '' or link like 'https://%'),
  notes text not null default '' check (char_length(notes) <= 4000)
);

alter table public.site_settings enable row level security;
alter table public.products enable row level security;
alter table public.product_delivery enable row level security;

grant select on public.site_settings, public.products to anon, authenticated;
grant insert, update, delete on public.site_settings, public.products to authenticated;
revoke all on public.product_delivery from anon;
grant select, insert, update, delete on public.product_delivery to authenticated;

drop policy if exists "settings_read" on public.site_settings;
create policy "settings_read" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "settings_admin" on public.site_settings;
create policy "settings_admin" on public.site_settings for all to authenticated
  using (public.is_site_admin()) with check (public.is_site_admin());

drop policy if exists "products_read" on public.products;
create policy "products_read" on public.products for select to anon, authenticated
  using (is_published or public.is_site_admin());
drop policy if exists "products_admin" on public.products;
create policy "products_admin" on public.products for all to authenticated
  using (public.is_site_admin()) with check (public.is_site_admin());

drop policy if exists "delivery_admin" on public.product_delivery;
create policy "delivery_admin" on public.product_delivery for all to authenticated
  using (public.is_site_admin()) with check (public.is_site_admin());

-- site-images: portadas, lectura pública. product-files: archivos vendidos, PRIVADO.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 6291456, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
insert into storage.buckets (id, name, public, file_size_limit)
values ('product-files', 'product-files', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;

drop policy if exists "site_files_admin" on storage.objects;
create policy "site_files_admin" on storage.objects for all to authenticated
  using (bucket_id in ('site-images', 'product-files') and public.is_site_admin())
  with check (bucket_id in ('site-images', 'product-files') and public.is_site_admin());

-- Contraseña compartida para crear y editar widgets. Se guarda cifrada y nadie puede leerla:
-- solo se usa a través de las funciones de abajo.
create table if not exists public.widget_access (
  id int primary key default 1 check (id = 1),
  password_hash text not null,
  pass uuid not null default gen_random_uuid()
);
alter table public.widget_access enable row level security;
revoke all on public.widget_access from anon, authenticated;

create or replace function public.widget_password_is_set() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.widget_access);
$$;

-- Devuelve el pase si la contraseña es correcta; si no, null.
create or replace function public.widget_access_enter(p_password text) returns uuid
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select a.pass from public.widget_access a
  where octet_length(p_password) <= 72 and a.password_hash = crypt(p_password, a.password_hash);
$$;

create or replace function public.widget_access_valid(p_pass uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.widget_access a where a.pass = p_pass);
$$;

-- Cambiar la contraseña renueva el pase y cierra los accesos anteriores.
create or replace function public.set_widget_password(p_password text) returns void
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  if not public.is_site_admin() then raise exception 'permission denied'; end if;
  if char_length(p_password) < 8 or octet_length(p_password) > 72 then
    raise exception 'La contraseña debe tener entre 8 y 72 caracteres.';
  end if;
  insert into public.widget_access (id, password_hash) values (1, crypt(p_password, gen_salt('bf', 10)))
  on conflict (id) do update set password_hash = excluded.password_hash, pass = gen_random_uuid();
end $$;

revoke all on function public.widget_password_is_set(), public.widget_access_enter(text), public.widget_access_valid(uuid), public.set_widget_password(text) from public, anon, authenticated;
grant execute on function public.widget_password_is_set(), public.widget_access_enter(text), public.widget_access_valid(uuid) to anon, authenticated;
grant execute on function public.set_widget_password(text) to authenticated;

-- ÚLTIMO PASO: crea tu cuenta en la web (Entrar → Crear cuenta nueva), confirma el correo,
-- cambia el correo de abajo y ejecuta solo estas líneas sin los guiones:
-- insert into public.site_admins (user_id)
-- select id from auth.users where email = 'TU-CORREO' and email_confirmed_at is not null
-- on conflict do nothing;
