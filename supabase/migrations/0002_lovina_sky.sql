-- Lovina Sky — villa cluster fields and brand defaults
-- Apply after 0001_init.sql.

-- Cluster fields shown on the home page table, cards and villa pages.
alter table public.properties
  add column if not exists land_size_from     boolean not null default false,
  add column if not exists building_size_note text,
  add column if not exists planned_units      smallint check (planned_units is null or planned_units >= 0),
  add column if not exists character          text;

-- Lovina Sky contact details replace the generic defaults inserted by 0001.
update public.site_settings set
  company_name     = 'Lovina Sky Villas & Residence',
  tagline          = 'Your home. Your holiday. Your investment.',
  nib              = '',
  founded_year     = 2009,
  whatsapp         = '6281226621965',
  email            = 'info@lovinasky.com',
  address          = 'Singaraja–Seririt Main Road, Lovina, Buleleng, Bali. Directly opposite Ikan Bakar Tanjung Alam.',
  service_hours    = '',
  response_promise = '',
  socials          = '{}'::jsonb
where id = 1;

-- Photos: images only, 10 MB each (the admin resizes before upload).
update storage.buckets
set file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg','image/png','image/webp']
where id = 'property-images';

-- Security advisor: pin the trigger function's search_path.
alter function public.touch_updated_at() set search_path = '';
