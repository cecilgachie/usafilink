-- =====================================================================
-- Usafilink · Migration 0001 · Foundation
-- Markets (currency/locale), profiles + roles, service catalogue, zones,
-- configurable commission rules, and Row Level Security.
-- Money convention (all later tables): bigint MINOR units + currency_code.
-- =====================================================================

create type public.user_role as enum ('customer', 'provider', 'admin');

-- ---------- Markets: multi-country from day one ----------
create table public.markets (
  id                 uuid primary key default gen_random_uuid(),
  code               text not null unique check (code ~ '^[A-Z]{2}$'),      -- ISO 3166-1 alpha-2
  name               text not null,
  currency_code      text not null check (currency_code ~ '^[A-Z]{3}$'),    -- ISO 4217
  default_locale     text not null default 'en',
  supported_locales  text[] not null default array['en'],
  timezone           text not null,                                          -- IANA tz
  phone_country_code text not null,
  is_active          boolean not null default true,
  created_at         timestamptz not null default now()
);

-- ---------- Profiles (1:1 with auth.users) ----------
create table public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  role             public.user_role not null default 'customer',
  full_name        text not null default '',
  phone            text,
  market_id        uuid not null references public.markets(id),
  preferred_locale text not null default 'en',
  avatar_url       text,
  is_suspended     boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index profiles_role_idx on public.profiles(role);

-- ---------- Service catalogue and zones ----------
create table public.service_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  description text,
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table public.zones (
  id         uuid primary key default gen_random_uuid(),
  market_id  uuid not null references public.markets(id),
  slug       text not null,
  name       text not null,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  unique (market_id, slug)
);

-- ---------- Commission rules: rates are DATA, not code ----------
-- rate_bps: basis points (1200 = 12.00%).
-- Rules are append-only (no update/delete) so history is auditable.
create table public.commission_rules (
  id                  uuid primary key default gen_random_uuid(),
  market_id           uuid references public.markets(id),             -- null = all markets
  service_category_id uuid references public.service_categories(id),  -- null = all categories
  rate_bps            int not null check (rate_bps between 0 and 10000),
  effective_from      timestamptz not null default now(),
  notes               text,
  created_by          uuid references public.profiles(id),
  created_at          timestamptz not null default now()
);
create index commission_rules_lookup_idx on public.commission_rules(market_id, service_category_id, effective_from desc);

-- ---------- Helper functions ----------
create function public.app_role() returns public.user_role
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'admin' and not is_suspended from public.profiles where id = auth.uid()), false)
$$;

-- Most specific applicable rule wins: (category+market) > category > market > global,
-- then the latest effective_from. Bookings must SNAPSHOT this value when created.
create function public.resolve_commission_bps(p_market uuid, p_category uuid, p_at timestamptz default now())
returns int language sql stable security definer set search_path = public as $$
  select rate_bps
  from public.commission_rules
  where effective_from <= p_at
    and (market_id is null or market_id = p_market)
    and (service_category_id is null or service_category_id = p_category)
  order by (service_category_id is not null) desc, (market_id is not null) desc, effective_from desc
  limit 1
$$;

create function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------- New user -> profile. Role is ALWAYS 'customer' here. ----------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_market uuid;
begin
  select id into v_market from public.markets
   where code = upper(coalesce(new.raw_user_meta_data->>'market_code', 'KE')) and is_active;
  if v_market is null then
    select id into v_market from public.markets where code = 'KE';
  end if;

  insert into public.profiles (id, full_name, phone, market_id)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', ''),
          nullif(new.raw_user_meta_data->>'phone', ''),
          v_market);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Block privilege escalation on profiles ----------
-- Users may edit their own name/phone/locale/avatar, never role, suspension or market.
-- auth.uid() is null for the SQL editor / service role, which stays allowed.
create function public.guard_profile_update() returns trigger language plpgsql as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.role is distinct from old.role
       or new.is_suspended is distinct from old.is_suspended
       or new.market_id is distinct from old.market_id
       or new.id is distinct from old.id then
      raise exception 'You are not allowed to change role, suspension or market';
    end if;
  end if;
  return new;
end $$;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ---------- Row Level Security ----------
alter table public.markets            enable row level security;
alter table public.profiles           enable row level security;
alter table public.service_categories enable row level security;
alter table public.zones              enable row level security;
alter table public.commission_rules   enable row level security;

-- profiles: own row or admin. No insert policy (trigger only) and no delete policy.
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_update_admin on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- catalogue/reference data: public read of active rows, admin writes
create policy markets_read on public.markets for select to anon, authenticated using (is_active or public.is_admin());
create policy markets_admin on public.markets for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy categories_read on public.service_categories for select to anon, authenticated using (is_active or public.is_admin());
create policy categories_admin on public.service_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy zones_read on public.zones for select to anon, authenticated using (is_active or public.is_admin());
create policy zones_admin on public.zones for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- commission rules: readable when signed in, append-only for admins
create policy commission_read on public.commission_rules for select to authenticated using (true);
create policy commission_insert_admin on public.commission_rules for insert to authenticated
  with check (public.is_admin() and created_by = auth.uid());

-- ---------- Seed data ----------
insert into public.markets (code, name, currency_code, default_locale, supported_locales, timezone, phone_country_code)
values ('KE', 'Kenya', 'KES', 'en-KE', array['en-KE', 'sw-KE'], 'Africa/Nairobi', '+254');

insert into public.service_categories (slug, name, sort_order) values
  ('laundry',            'Laundry',                   1),
  ('house-cleaning',     'House cleaning',            2),
  ('ironing',            'Ironing',                   3),
  ('kitchen-assistance', 'Kitchen assistance',        4),
  ('compound-garden',    'Compound and garden care',  5),
  ('deep-cleaning',      'Deep cleaning',             6),
  ('move-in-out',        'Move-in and move-out cleaning', 7),
  ('post-event',         'Post-event cleaning',       8);

insert into public.zones (market_id, slug, name)
select id, z.slug, z.name from public.markets m
cross join (values ('narok-town', 'Narok Town'), ('maasai-mara-university', 'Maasai Mara University area')) as z(slug, name)
where m.code = 'KE';

-- Global default: 12% (hypothesis). Change by INSERTING a newer rule, not by editing code.
insert into public.commission_rules (rate_bps, notes) values (1200, 'Pilot hypothesis: 12% platform commission');

-- ---------- Bootstrap your first admin (run once in the SQL editor) ----------
-- update public.profiles set role = 'admin' where id = '<your-auth-user-uuid>';
