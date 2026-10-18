-- Villa Krisna Agung — initial schema (PRD §12)
-- Apply with: supabase db push   (or paste into the SQL editor)

create extension if not exists pgcrypto;

create type property_type   as enum ('villa','land','house');
create type listing_type    as enum ('sale','rent','leasehold');
create type property_status as enum ('draft','published','sold','archived');
create type ownership_type  as enum ('freehold_shm','leasehold','hgb','hak_pakai');
create type inquiry_intent  as enum ('viewing','legal_docs','negotiate','general');
create type inquiry_status  as enum ('new','contacted','viewing_scheduled','negotiating','closed','lost','spam');

-- ---------------------------------------------------------------- tables

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'admin' check (role in ('admin','owner','editor'))
);

create table public.areas (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  cover_path text,
  to_airport_minutes smallint,
  to_beach_minutes smallint,
  sort_order int not null default 0
);

create table public.properties (
  id                uuid primary key default gen_random_uuid(),
  slug              text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title             text not null,
  summary           text,
  description       text,
  property_type     property_type not null,
  listing_type      listing_type  not null,
  status            property_status not null default 'draft',
  is_featured       boolean not null default false,
  sort_order        int not null default 0,

  price_idr         bigint check (price_idr is null or price_idr > 0),
  price_period      text not null default 'total' check (price_period in ('total','per_month','per_year')),
  is_negotiable     boolean not null default false,

  bedrooms          smallint,
  bathrooms         smallint,
  building_size_m2  numeric,
  land_size_m2      numeric,
  year_built        smallint,
  furnishing        text check (furnishing in ('furnished','semi','unfurnished')),
  amenities         text[] not null default '{}',
  video_url         text,

  ownership           ownership_type,
  lease_years_left    smallint,
  lease_extendable    boolean,
  foreign_eligibility text,

  legal_docs   jsonb not null default '[]',

  area_id    uuid references public.areas(id) on delete set null,
  address    text,
  lat double precision,
  lng double precision,
  show_exact_location boolean not null default false,
  nearby     jsonb not null default '[]',

  extra_costs jsonb not null default '[]',

  rental_nightly_idr   bigint,
  rental_occupancy_pct smallint check (rental_occupancy_pct between 0 and 100),
  rental_source_note   text,

  available_from  date,
  minimum_stay    text,
  included        text[] not null default '{}',

  seo_title text,
  seo_description text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  storage_path text not null,
  alt text,
  sort_order int not null default 0,
  is_cover boolean not null default false,
  width int,
  height int,
  taken_at date
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade,
  category text not null check (category in ('ownership_legal','costs_tax','process','rental','after_purchase')),
  question text not null,
  answer text not null,
  show_on_home boolean not null default false,
  sort_order int not null default 0,
  is_published boolean not null default true
);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete set null,
  intent inquiry_intent not null default 'general',
  name text not null,
  email text not null,
  phone text,
  country text,
  message text not null check (char_length(message) <= 3000),
  budget_range text,
  purchase_timeline text check (purchase_timeline in ('<3m','3-6m','>6m')),
  preferred_date date,
  viewing_mode text check (viewing_mode in ('onsite','video')),
  visitor_timezone text,
  source text,
  status inquiry_status not null default 'new',
  consent boolean not null,
  created_at timestamptz not null default now()
);

create table public.site_settings (
  id int primary key default 1 check (id = 1),
  company_name text,
  tagline text,
  nib text,
  founded_year smallint,
  whatsapp text,
  email text,
  address text,
  service_hours text,
  response_promise text,
  fx_rates jsonb,
  socials jsonb,
  hero jsonb
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text,
  content text,
  cover_path text,
  category text,
  reading_minutes smallint,
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create index on public.properties (status, listing_type, property_type);
create index on public.properties (price_idr);
create index on public.properties (area_id);
create index on public.property_images (property_id, sort_order);
create index on public.faqs (property_id);
create index on public.inquiries (status, intent, created_at desc);

-- keep updated_at fresh
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

create trigger properties_touch before update on public.properties
for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- auth helper

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin','owner','editor')
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------- RLS

alter table public.profiles        enable row level security;
alter table public.areas           enable row level security;
alter table public.properties      enable row level security;
alter table public.property_images enable row level security;
alter table public.faqs            enable row level security;
alter table public.inquiries       enable row level security;
alter table public.site_settings   enable row level security;
alter table public.posts           enable row level security;

-- profiles: an admin can read their own row; managed by the owner in the dashboard
create policy "profiles self read" on public.profiles for select to authenticated using (id = auth.uid());

-- areas & settings: public read, admin write
create policy "areas public read"   on public.areas for select using (true);
create policy "areas admin write"   on public.areas for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "settings public read" on public.site_settings for select using (true);
create policy "settings admin write" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- properties: public sees published + sold only
create policy "properties public read" on public.properties for select
  using (status in ('published','sold') or public.is_admin());
create policy "properties admin write" on public.properties for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "images public read" on public.property_images for select using (
  public.is_admin() or exists (
    select 1 from public.properties p where p.id = property_id and p.status in ('published','sold')
  )
);
create policy "images admin write" on public.property_images for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "faqs public read" on public.faqs for select using (
  public.is_admin() or (
    is_published and (
      property_id is null or exists (
        select 1 from public.properties p where p.id = property_id and p.status in ('published','sold')
      )
    )
  )
);
create policy "faqs admin write" on public.faqs for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- inquiries: NO public access. Inserts come from the server action with the service role.
create policy "inquiries admin read"   on public.inquiries for select to authenticated using (public.is_admin());
create policy "inquiries admin update" on public.inquiries for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "posts public read" on public.posts for select using (status = 'published' or public.is_admin());
create policy "posts admin write" on public.posts for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- storage

insert into storage.buckets (id, name, public) values ('property-images', 'property-images', true)
on conflict (id) do nothing;

create policy "property images admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'property-images' and public.is_admin());
create policy "property images admin update" on storage.objects for update to authenticated
  using (bucket_id = 'property-images' and public.is_admin());
create policy "property images admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'property-images' and public.is_admin());

-- ---------------------------------------------------------------- defaults

insert into public.site_settings (id, company_name, tagline, whatsapp, email, service_hours, response_promise, fx_rates)
values (1, 'Villa Krisna Agung', 'Villas and land in North Bali, explained clearly.', '6281234567890',
        'hello@villakrisnaagung.com', '08:00–20:00 WITA, every day', 'Usually replies within 2 hours',
        '{"EUR":0.0000565,"USD":0.0000615,"AUD":0.0000935,"updatedAt":"2026-10-12"}')
on conflict (id) do nothing;

-- To make a user an admin after they sign up in Supabase Auth:
--   insert into public.profiles (id, full_name, role) values ('<auth user uuid>', 'Owner', 'owner');
