  -- ============================================================================
  -- Reborn Unisex Salon & Academy (Mhow) — Idempotent PostgreSQL Schema & RLS
  -- ============================================================================

  create extension if not exists "pgcrypto";

  -- 1. SERVICES
  create table if not exists public.services (
    id uuid primary key default gen_random_uuid(),
    slug text unique,
    name text not null,
    category text not null check (
      category in (
        'Cuts & Styling',
        'Hair Colour',
        'Hair Treatments & Spa',
        'Facials & Skin Care',
        'Threading & Waxing',
        'Manicure & Pedicure',
        'Nail Extensions & Nail Art',
        'Makeup & Hairstyling',
        'Groom Services & Packages',
        'Bridal Services & Packages',
        'Mehndi',
        'Tattoos'
      )
    ),
    subcategory text not null default '',
    price_inr integer not null check (price_inr >= 0),
    price_qualifier text not null default 'fixed' check (
      price_qualifier in ('fixed', 'from', 'up_to', 'custom_quote')
    ),
    unit_label text not null default '',
    duration_mins integer not null check (duration_mins > 0),
    description text not null default '',
    image_url text not null default '',
    is_trending boolean not null default false,
    is_active boolean not null default true,
    created_at timestamptz not null default now()
  );

  -- Ensure columns & constraints stay up to date if `services` existed prior to this migration
  alter table public.services add column if not exists slug text;
  alter table public.services add column if not exists subcategory text not null default '';
  alter table public.services add column if not exists price_qualifier text not null default 'fixed';
  alter table public.services add column if not exists unit_label text not null default '';
  alter table public.services add column if not exists image_url text not null default '';

  do $$
  begin
    if not exists (
      select 1 from pg_constraint where conname = 'services_slug_key' and conrelid = 'public.services'::regclass
    ) then
      alter table public.services add constraint services_slug_key unique (slug);
    end if;
  end $$;

  alter table public.services drop constraint if exists services_category_check;

  -- Safely migrate any legacy category names if rows existed from an earlier schema
  update public.services set category = 'Cuts & Styling' where category in ('Haircut & Styling', 'Beard & Grooming');
  update public.services set category = 'Facials & Skin Care' where category = 'Facials & Skin';
  update public.services set category = 'Hair Treatments & Spa' where category = 'Hair Spa & Treatment';
  update public.services set category = 'Bridal Services & Packages' where category = 'Bridal & Packages';

  alter table public.services add constraint services_category_check check (
    category in (
      'Cuts & Styling',
      'Hair Colour',
      'Hair Treatments & Spa',
      'Facials & Skin Care',
      'Threading & Waxing',
      'Manicure & Pedicure',
      'Nail Extensions & Nail Art',
      'Makeup & Hairstyling',
      'Groom Services & Packages',
      'Bridal Services & Packages',
      'Mehndi',
      'Tattoos'
    )
  );

  alter table public.services drop constraint if exists services_price_qualifier_check;
  alter table public.services add constraint services_price_qualifier_check check (
    price_qualifier in ('fixed', 'from', 'up_to', 'custom_quote')
  );

  -- 2. STAFF
  create table if not exists public.staff (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    role text not null,
    specialty text not null,
    experience_years integer not null default 1 check (experience_years >= 0),
    avatar_url text not null default '',
    off_day text not null default 'Monday' check (
      off_day in ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'None')
    ),
    working_start time not null default '10:00',
    working_end time not null default '20:30',
    is_active boolean not null default true,
    created_at timestamptz not null default now()
  );

  -- 3. BOOKINGS
  create table if not exists public.bookings (
    id uuid primary key default gen_random_uuid(),
    booking_code text unique not null,
    customer_name text not null,
    customer_phone text not null,
    notes text not null default '',
    staff_id uuid references public.staff(id) on delete set null,
    service_ids uuid[] not null default '{}',
    total_price integer not null check (total_price >= 0),
    total_duration integer not null check (total_duration > 0),
    booking_date date not null,
    start_time time not null,
    end_time time not null,
    payment_mode text not null check (payment_mode in ('Pay at Salon', 'Online UPI/Card via Razorpay')),
    status text not null default 'Confirmed' check (
      status in ('Confirmed', 'Completed', 'Cancelled', 'No-Show')
    ),
    is_walk_in boolean not null default false,
    created_at timestamptz not null default now()
  );

  create index if not exists idx_bookings_date_staff on public.bookings (booking_date, staff_id);

  -- 4. GOOGLE REVIEWS (Cached from Google Places API)
  create table if not exists public.google_reviews (
    id uuid primary key default gen_random_uuid(),
    google_review_id text unique not null,
    author_name text not null,
    author_photo text not null default '',
    rating numeric(2,1) not null check (rating >= 1 and rating <= 5),
    text text not null default '',
    relative_time text not null default '',
    synced_at timestamptz not null default now()
  );

  -- 5. OFFERS & COMBO PACKAGES
  create table if not exists public.offers (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    description text not null default '',
    original_price integer not null default 0,
    discount_price integer not null check (discount_price >= 0),
    service_ids uuid[] not null default '{}',
    valid_till date not null,
    tag text not null default 'Seasonal Offer',
    is_active boolean not null default true,
    created_at timestamptz not null default now()
  );

  -- 6. SLOT BLOCKER (Salon holidays & staff custom time blocks)
  create table if not exists public.slot_blocks (
    id uuid primary key default gen_random_uuid(),
    block_date date not null,
    staff_id uuid references public.staff(id) on delete cascade,
    is_full_day boolean not null default true,
    start_time time,
    end_time time,
    reason text not null default 'Blocked by Admin',
    created_at timestamptz not null default now()
  );

  create index if not exists idx_slot_blocks_date on public.slot_blocks (block_date);

  -- 7. SALON SETTINGS (Google Place ID & Review Summary)
  create table if not exists public.salon_settings (
    id integer primary key default 1 check (id = 1),
    google_place_id text not null default '',
    overall_rating numeric(2,1) not null default 4.9,
    total_review_count integer not null default 342,
    last_reviews_sync timestamptz not null default now()
  );

  insert into public.salon_settings (id, google_place_id, overall_rating, total_review_count)
  values (1, '', 4.9, 342)
  on conflict (id) do nothing;

  -- ============================================================================
  -- ROW LEVEL SECURITY (RLS)
  -- ============================================================================

  alter table public.services enable row level security;
  alter table public.staff enable row level security;
  alter table public.bookings enable row level security;
  alter table public.google_reviews enable row level security;
  alter table public.offers enable row level security;
  alter table public.slot_blocks enable row level security;
  alter table public.salon_settings enable row level security;

  -- Public Read Policies
  drop policy if exists "Public can read active services" on public.services;
  create policy "Public can read active services"
    on public.services for select
    using (is_active = true or auth.role() = 'authenticated');

  drop policy if exists "Public can read active staff" on public.staff;
  create policy "Public can read active staff"
    on public.staff for select
    using (is_active = true or auth.role() = 'authenticated');

  drop policy if exists "Public can read cached google reviews" on public.google_reviews;
  create policy "Public can read cached google reviews"
    on public.google_reviews for select
    using (true);

  drop policy if exists "Public can read active offers" on public.offers;
  create policy "Public can read active offers"
    on public.offers for select
    using (is_active = true or auth.role() = 'authenticated');

  drop policy if exists "Public can read slot blocks for availability" on public.slot_blocks;
  create policy "Public can read slot blocks for availability"
    on public.slot_blocks for select
    using (true);

  drop policy if exists "Public can read booking slots for availability" on public.bookings;
  create policy "Public can read booking slots for availability"
    on public.bookings for select
    using (true);

  drop policy if exists "Public can read salon settings" on public.salon_settings;
  create policy "Public can read salon settings"
    on public.salon_settings for select
    using (true);

  -- Customer Self-Booking Policy
  drop policy if exists "Anyone can create a booking" on public.bookings;
  create policy "Anyone can create a booking"
    on public.bookings for insert
    with check (true);

  -- Authenticated Admin Full Access Policies
  drop policy if exists "Admins manage services" on public.services;
  create policy "Admins manage services"
    on public.services for all
    using (auth.role() = 'authenticated')
    with check (auth.role() = 'authenticated');

  drop policy if exists "Admins manage staff" on public.staff;
  create policy "Admins manage staff"
    on public.staff for all
    using (auth.role() = 'authenticated')
    with check (auth.role() = 'authenticated');

  drop policy if exists "Admins update or delete bookings" on public.bookings;
  create policy "Admins update or delete bookings"
    on public.bookings for update
    using (auth.role() = 'authenticated')
    with check (auth.role() = 'authenticated');

  drop policy if exists "Admins delete bookings" on public.bookings;
  create policy "Admins delete bookings"
    on public.bookings for delete
    using (auth.role() = 'authenticated');

  drop policy if exists "Admins manage google reviews" on public.google_reviews;
  create policy "Admins manage google reviews"
    on public.google_reviews for all
    using (auth.role() = 'authenticated')
    with check (auth.role() = 'authenticated');

  drop policy if exists "Admins manage offers" on public.offers;
  create policy "Admins manage offers"
    on public.offers for all
    using (auth.role() = 'authenticated')
    with check (auth.role() = 'authenticated');

  drop policy if exists "Admins manage slot blocks" on public.slot_blocks;
  create policy "Admins manage slot blocks"
    on public.slot_blocks for all
    using (auth.role() = 'authenticated')
    with check (auth.role() = 'authenticated');

  drop policy if exists "Admins manage salon settings" on public.salon_settings;
  create policy "Admins manage salon settings"
    on public.salon_settings for all
    using (auth.role() = 'authenticated')
    with check (auth.role() = 'authenticated');

  -- ============================================================================
  -- STORAGE BUCKET FOR STAFF PROFILE PHOTOS
  -- ============================================================================
  insert into storage.buckets (id, name, public)
  values ('staff-avatars', 'staff-avatars', true)
  on conflict (id) do nothing;

  drop policy if exists "Public read access for staff avatars" on storage.objects;
  create policy "Public read access for staff avatars"
    on storage.objects for select
    using (bucket_id = 'staff-avatars');

  drop policy if exists "Authenticated admins can upload staff avatars" on storage.objects;
  create policy "Authenticated admins can upload staff avatars"
    on storage.objects for insert
    with check (bucket_id = 'staff-avatars' and auth.role() = 'authenticated');

  drop policy if exists "Authenticated admins can update staff avatars" on storage.objects;
  create policy "Authenticated admins can update staff avatars"
    on storage.objects for update
    using (bucket_id = 'staff-avatars' and auth.role() = 'authenticated');

  drop policy if exists "Authenticated admins can delete staff avatars" on storage.objects;
  create policy "Authenticated admins can delete staff avatars"
    on storage.objects for delete
    using (bucket_id = 'staff-avatars' and auth.role() = 'authenticated');

  -- ============================================================================
  -- OPTIONAL DAILY CRON JOB FOR GOOGLE REVIEWS SYNC (pg_cron + pg_net)
  -- Enable pg_cron & pg_net in Supabase Dashboard -> Database -> Extensions
  -- ============================================================================
    -- select cron.schedule(
    --   'daily-google-reviews-sync',
    --   '0 3 * * *',
    --   $$
    --     select net.http_post(
    --       url := current_setting('app.settings.edge_function_url') || '/sync-google-reviews',
    --       headers := jsonb_build_object(
    --         'Content-Type', 'application/json',
    --         'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key')
    --       ),
    --       body := '{}'::jsonb
    --     );
    --   $$
    -- );
