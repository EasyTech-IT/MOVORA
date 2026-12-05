-- ==============================================================================
-- MOVORA: Core Platform Database Schema & Security Architecture
-- Migration: 20260302000000_movora_core_schema.sql
-- ==============================================================================

-- 1. PROFILES (Extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) between 2 and 60),
  avatar_url text,
  bio text check (char_length(bio) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

revoke update on public.profiles from anon, authenticated;
grant update (display_name, avatar_url, bio) on public.profiles to authenticated;

-- 2. TRANSPORT MODES / CATEGORIES
create table if not exists public.transport_modes (
  id serial primary key,
  code text unique not null check (code in ('train_long', 'train_regional', 'bus_long', 'bus_regional', 'taxi', 'ridepooling')),
  label_de text not null,
  description_de text,
  icon_name text,
  created_at timestamptz not null default now()
);

alter table public.transport_modes enable row level security;

create policy "Transport modes are viewable by everyone"
  on public.transport_modes for select using (true);

-- Pre-seed default categories
insert into public.transport_modes (code, label_de, description_de, icon_name)
values
  ('train_long', 'Bahn Fernverkehr', 'ICE, Intercity und EuroCity Verbindungen', 'train'),
  ('train_regional', 'Bahn Regionalverkehr', 'Regional-Express, Regionalbahn und S-Bahn Netze', 'train-front'),
  ('bus_long', 'Fernbus', 'Überregionale und internationale Buslinien', 'bus'),
  ('bus_regional', 'Regionalbus & ÖPNV', 'Städtische Buslinien und Überlandnetze', 'bus-front'),
  ('taxi', 'Taxi', 'Konzessionierte Taxiunternehmen in Städten und Landkreisen', 'car-taxi'),
  ('ridepooling', 'Ridepooling & On-Demand', 'Geteilte Fahrten und Shuttle-Dienste', 'users')
on conflict (code) do nothing;

-- 3. COMPANIES / ORGANIZATIONS
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  slug text unique not null,
  mode_id int references public.transport_modes(id) on delete set null,
  headquarters_city text,
  website_url text,
  logo_url text,
  description text,
  is_verified boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.companies enable row level security;

create policy "Companies are viewable by everyone"
  on public.companies for select using (true);

-- 4. COMPANY MEMBERS (B2B Permissions)
create table if not exists public.company_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'manager' check (role in ('owner', 'manager', 'analyst')),
  created_at timestamptz not null default now(),
  unique(company_id, user_id)
);

alter table public.company_members enable row level security;

create policy "Users can view their own company memberships"
  on public.company_members for select
  using (user_id = auth.uid());

-- 5. COMPANY CLAIMS (Profile Ownership Verification)
create table if not exists public.company_claims (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  business_email text not null,
  phone text,
  proof_document_url text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.company_claims enable row level security;

create policy "Users can view their own claims"
  on public.company_claims for select using (user_id = auth.uid());

create policy "Users can submit claims"
  on public.company_claims for insert with check (
    user_id = auth.uid()
    and status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
    and notes is null
  );

-- 6. TRANSPORT ROUTES / LINES
create table if not exists public.routes (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  mode_id int references public.transport_modes(id) on delete set null,
  line_number text not null,
  origin text not null,
  destination text not null,
  via_stops text[],
  created_at timestamptz not null default now()
);

alter table public.routes enable row level security;

create policy "Routes are viewable by everyone"
  on public.routes for select using (true);

-- 7. REVIEWS (Fahrgastbewertungen)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  route_id uuid references public.routes(id) on delete set null,
  title text not null check (char_length(title) between 3 and 120),
  comment text not null check (char_length(comment) between 10 and 3000),
  rating_punctuality smallint not null check (rating_punctuality between 1 and 5),
  rating_service smallint not null check (rating_service between 1 and 5),
  rating_cleanliness smallint not null check (rating_cleanliness between 1 and 5),
  rating_value smallint not null check (rating_value between 1 and 5),
  travel_date date not null default current_date,
  is_verified_traveler boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'published', 'flagged', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

create policy "Published reviews are viewable by everyone"
  on public.reviews for select using (status = 'published' or user_id = auth.uid());

create policy "Authenticated users can submit reviews"
  on public.reviews for insert with check (
    auth.uid() = user_id
    and status = 'pending'
    and is_verified_traveler = false
  );

create policy "Users can update their own reviews"
  on public.reviews for update
  using (auth.uid() = user_id and status = 'pending')
  with check (
    auth.uid() = user_id
    and status = 'pending'
    and is_verified_traveler = false
  );

-- 8. REVIEW REPLIES (Official Responses by Companies)
create table if not exists public.review_replies (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reply_text text not null check (char_length(reply_text) between 5 and 2000),
  created_at timestamptz not null default now(),
  unique(review_id)
);

alter table public.review_replies enable row level security;

create policy "Review replies are viewable by everyone"
  on public.review_replies for select using (true);

create policy "Company members can reply to reviews of their company"
  on public.review_replies for insert with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.company_members cm
      where cm.company_id = review_replies.company_id and cm.user_id = auth.uid()
    )
  );

-- 9. FAVORITES / BOOKMARKS
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, company_id)
);

alter table public.favorites enable row level security;

create policy "Users manage their own favorites"
  on public.favorites for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 10. DATA SOURCES & AUDIT LOGS
create table if not exists public.data_sources (
  id serial primary key,
  name text unique not null,
  type text not null check (type in ('gtfs', 'bnetza', 'mobilithek', 'user_reviews', 'manual')),
  url text,
  license text,
  last_imported_at timestamptz,
  status text not null default 'offline' check (status in ('active', 'degraded', 'offline')),
  created_at timestamptz not null default now()
);

alter table public.data_sources enable row level security;

create policy "Data sources are viewable by everyone"
  on public.data_sources for select using (true);

-- 11. AD PLACEMENTS (Managed Advertising Slots)
create table if not exists public.ad_placements (
  id serial primary key,
  position_code text unique not null,
  title text not null,
  advertiser_name text,
  target_url text,
  banner_image_url text,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.ad_placements enable row level security;

create policy "Active ads are viewable by everyone"
  on public.ad_placements for select using (is_active = true);
