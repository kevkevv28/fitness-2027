-- FORM Life OS / LO-02.3
-- Local development first. This migration creates only owned profile tables.
-- No personal or synthetic records are inserted by this migration.

begin;

create schema if not exists form_private;
revoke all on schema form_private from public, anon, authenticated;

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 160),
  locale text not null default 'en-PH' check (locale = 'en-PH'),
  timezone text not null default 'Asia/Manila' check (timezone = 'Asia/Manila'),
  currency text not null default 'PHP' check (currency = 'PHP'),
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  version bigint not null default 1 check (version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Numeric limits mirror the existing v1 browser journal validator.
-- These are input bounds, not health or nutrition recommendations.
-- NULL represents a missing optional value and is distinct from zero.
create table public.fitness_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  age numeric check (age between 18 and 120),
  height_cm numeric check (height_cm between 80 and 250),
  start_weight_kg numeric check (start_weight_kg between 20 and 350),
  goal text not null default '' check (char_length(goal) <= 160),
  experience text not null default '' check (char_length(experience) <= 160),
  equipment text not null default '' check (char_length(equipment) <= 160),
  calories numeric check (calories between 0 and 12000),
  protein numeric check (protein between 0 and 500),
  carbs numeric check (carbs between 0 and 1500),
  fat numeric check (fat between 0 and 500),
  version bigint not null default 1 check (version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is
  'Private per-user settings; phase 2 initial locale, currency and timezone are fixed.';
comment on table public.fitness_profiles is
  'Private optional fitness baseline; NULL means not recorded.';

-- Server-managed metadata. Keep the function outside the exposed API schema.
-- No SECURITY DEFINER is needed for this trigger.
create function form_private.bump_profile_version()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  if new.user_id is distinct from old.user_id then
    raise exception 'Profile owner cannot be changed' using errcode = '42501';
  end if;
  new.created_at := old.created_at;
  new.updated_at := pg_catalog.clock_timestamp();
  new.version := old.version + 1;
  return new;
end;
$function$;

revoke all on function form_private.bump_profile_version() from public, anon, authenticated;

create trigger profiles_version_on_update
before update on public.profiles
for each row execute function form_private.bump_profile_version();

create trigger fitness_profiles_version_on_update
before update on public.fitness_profiles
for each row execute function form_private.bump_profile_version();

-- Begin with explicit least-privilege grants.
-- SELECT is owner-filtered by RLS; INSERT/UPDATE use column grants so
-- a browser cannot set an owner on UPDATE or forge versions/timestamps.
-- Hard deletion is intentionally deferred to the privacy/purge workflow.
revoke all on public.profiles, public.fitness_profiles from public, anon, authenticated;
grant usage on schema public to authenticated;
grant select on public.profiles, public.fitness_profiles to authenticated;

grant insert (user_id, display_name, locale, timezone, currency, theme)
on public.profiles to authenticated;
grant update (display_name, locale, timezone, currency, theme)
on public.profiles to authenticated;

grant insert (
  user_id, age, height_cm, start_weight_kg, goal, experience, equipment,
  calories, protein, carbs, fat
) on public.fitness_profiles to authenticated;
grant update (
  age, height_cm, start_weight_kg, goal, experience, equipment,
  calories, protein, carbs, fat
) on public.fitness_profiles to authenticated;

-- Enable RLS on both tables before allowing any actual app data.
alter table public.profiles enable row level security;
alter table public.fitness_profiles enable row level security;

create policy profiles_select_own
on public.profiles for select to authenticated
using ((select auth.uid()) = user_id);

create policy profiles_insert_own
on public.profiles for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy profiles_update_own
on public.profiles for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy fitness_profiles_select_own
on public.fitness_profiles for select to authenticated
using ((select auth.uid()) = user_id);

create policy fitness_profiles_insert_own
on public.fitness_profiles for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy fitness_profiles_update_own
on public.fitness_profiles for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

commit;
