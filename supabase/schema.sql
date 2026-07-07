-- ============================================================================
-- AI Room Planner — Supabase / Postgres schema + Row Level Security
-- Run this in the Supabase SQL Editor (or as a migration) on a fresh project.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. PROFILES  (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  name       text,
  email      text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. ROOMS
-- ---------------------------------------------------------------------------
create table if not exists public.rooms (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  name              text not null,
  room_type         text not null,           -- bedroom | living_room | kitchen | office | study | dining_room | kids_room
  length            numeric not null,
  width             numeric not null,
  unit              text not null default 'ft',  -- 'ft' | 'm'
  style_preference  text,                     -- modern | minimalist | traditional | contemporary
  preferences       text,                     -- free-text preferences
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists rooms_user_id_idx on public.rooms (user_id);

-- ---------------------------------------------------------------------------
-- 3. LAYOUTS
--   furniture_items: jsonb array of
--   { id, type, label, x, y, width, height, rotation, color }
-- ---------------------------------------------------------------------------
create table if not exists public.layouts (
  id              uuid primary key default gen_random_uuid(),
  room_id         uuid not null references public.rooms (id) on delete cascade,
  furniture_items jsonb not null default '[]'::jsonb,
  source          text not null default 'manual',  -- ai_generated | manual | photo_scan
  rationale       text,                             -- optional AI explanation
  created_at      timestamptz not null default now()
);
create index if not exists layouts_room_id_idx on public.layouts (room_id);
create index if not exists layouts_created_at_idx on public.layouts (created_at desc);

-- ---------------------------------------------------------------------------
-- 4. ROOM PHOTOS
-- ---------------------------------------------------------------------------
create table if not exists public.room_photos (
  id             uuid primary key default gen_random_uuid(),
  room_id        uuid not null references public.rooms (id) on delete cascade,
  photo_url      text not null,                       -- Supabase Storage path
  ai_suggestions jsonb,                               -- structured suggestions from Claude vision
  created_at     timestamptz not null default now()
);
create index if not exists room_photos_room_id_idx on public.room_photos (room_id);

-- ---------------------------------------------------------------------------
-- 5. updated_at trigger for rooms
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists rooms_set_updated_at on public.rooms;
create trigger rooms_set_updated_at
  before update on public.rooms
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 6. Auto-create a profile row when a new auth user signs up
--    (works alongside the client-side insert; on conflict it is a no-op)
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
alter table public.profiles    enable row level security;
alter table public.rooms       enable row level security;
alter table public.layouts     enable row level security;
alter table public.room_photos enable row level security;

-- ---- profiles: a user manages only their own profile ----
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- ---- rooms: owner-only CRUD ----
drop policy if exists "rooms_all_own" on public.rooms;
create policy "rooms_all_own" on public.rooms
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---- layouts: accessible only if the parent room belongs to the user ----
drop policy if exists "layouts_all_own" on public.layouts;
create policy "layouts_all_own" on public.layouts
  for all using (
    exists (select 1 from public.rooms r where r.id = layouts.room_id and r.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.rooms r where r.id = layouts.room_id and r.user_id = auth.uid())
  );

-- ---- room_photos: accessible only if the parent room belongs to the user ----
drop policy if exists "room_photos_all_own" on public.room_photos;
create policy "room_photos_all_own" on public.room_photos
  for all using (
    exists (select 1 from public.rooms r where r.id = room_photos.room_id and r.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.rooms r where r.id = room_photos.room_id and r.user_id = auth.uid())
  );

-- ============================================================================
-- STORAGE  — bucket "room-photos"
-- Create the bucket in Dashboard > Storage (name: room-photos) OR uncomment:
-- insert into storage.buckets (id, name, public) values ('room-photos','room-photos', true)
--   on conflict (id) do nothing;
--
-- The policies below scope objects to a per-user folder: <auth.uid()>/<file>
-- ============================================================================
drop policy if exists "room_photos_storage_select" on storage.objects;
create policy "room_photos_storage_select" on storage.objects
  for select using (
    bucket_id = 'room-photos' and (auth.uid())::text = (storage.foldername(name))[1]
  );

drop policy if exists "room_photos_storage_insert" on storage.objects;
create policy "room_photos_storage_insert" on storage.objects
  for insert with check (
    bucket_id = 'room-photos' and (auth.uid())::text = (storage.foldername(name))[1]
  );

drop policy if exists "room_photos_storage_delete" on storage.objects;
create policy "room_photos_storage_delete" on storage.objects
  for delete using (
    bucket_id = 'room-photos' and (auth.uid())::text = (storage.foldername(name))[1]
  );
