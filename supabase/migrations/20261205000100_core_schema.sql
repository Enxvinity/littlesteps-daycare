-- =============================================================================
-- Author: Hardy Ahuja
-- Date: December 5, 2026
-- File: supabase/migrations/20261205000100_core_schema.sql
--
-- Description:
-- This migration creates the core relational schema for the LittleSteps daycare
-- application in the Supabase PostgreSQL database. Its inputs are the Phase 1
-- outline's data requirements: families, staff, programs, enrollment applications,
-- waitlist entries, attendance, daily reports, announcements, absence notices,
-- FAQs, site settings, and contact messages. Processing defines enum types,
-- tables, foreign keys, check constraints, unique constraints, and indexes so
-- that invalid or duplicate data (for example two attendance rows for one child
-- on one day, or two families sharing a waitlist position) is rejected by the
-- database itself, even under concurrent requests. The output is an empty,
-- strongly-typed schema that the security (RLS) and function migrations build on.
-- =============================================================================

-- ---- Extensions ----
create extension if not exists pgcrypto with schema extensions;

-- ---- Enum types ----
create type public.user_role as enum ('owner', 'staff', 'parent');
create type public.application_status as enum ('pending', 'approved', 'declined', 'waitlisted');
create type public.child_status as enum ('enrolled', 'withdrawn');
create type public.notice_type as enum ('absence', 'early_pickup');
create type public.mood_type as enum ('happy', 'calm', 'tired', 'fussy', 'upset');

-- ---- Helper: "today" in Calgary time ----
-- Attendance and reports are keyed by the local calendar day, not UTC.
create or replace function public.calgary_today()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'America/Edmonton')::date;
$$;

-- ---- Profiles (one row per Supabase Auth user) ----
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null check (char_length(full_name) between 1 and 120),
  email       text not null,
  role        public.user_role not null default 'parent',
  phone       text check (phone is null or char_length(phone) <= 30),
  created_at  timestamptz not null default now()
);

-- ---- Account invites (owner pre-registers who may sign up) ----
create table public.account_invites (
  id          uuid primary key default gen_random_uuid(),
  email       text not null unique check (email = lower(email) and position('@' in email) > 1),
  full_name   text not null check (char_length(full_name) between 1 and 120),
  role        public.user_role not null,
  child_ids   uuid[] not null default '{}',
  invited_by  uuid references public.profiles (id) on delete set null,
  claimed_at  timestamptz,
  created_at  timestamptz not null default now()
);

-- ---- Programs (age groups, fees, capacity) ----
create table public.programs (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name              text not null check (char_length(name) between 1 and 80),
  age_range         text not null,
  schedule          text not null,
  monthly_fee_cents integer not null check (monthly_fee_cents >= 0),
  capacity          integer not null check (capacity > 0),
  ratio             text,
  description       text not null default '',
  includes          text[] not null default '{}',
  sort_order        integer not null default 0,
  is_active         boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- ---- Children ----
create table public.children (
  id             uuid primary key default gen_random_uuid(),
  first_name     text not null check (char_length(first_name) between 1 and 60),
  last_name      text not null check (char_length(last_name) between 1 and 60),
  date_of_birth  date not null,
  program_id     uuid not null references public.programs (id) on delete restrict,
  status         public.child_status not null default 'enrolled',
  allergies      text,
  application_id uuid,
  created_at     timestamptz not null default now()
);
create index children_program_status_idx on public.children (program_id, status);

-- ---- Parent <-> child links ----
create table public.parent_children (
  parent_id    uuid not null references public.profiles (id) on delete cascade,
  child_id     uuid not null references public.children (id) on delete cascade,
  relationship text not null default 'Parent',
  created_at   timestamptz not null default now(),
  primary key (parent_id, child_id)
);
create index parent_children_child_idx on public.parent_children (child_id);

-- ---- Enrollment applications (public submissions) ----
create table public.enrollment_applications (
  id                   uuid primary key default gen_random_uuid(),
  program_id           uuid not null references public.programs (id) on delete restrict,
  child_first_name     text not null check (char_length(child_first_name) between 1 and 60),
  child_last_name      text not null check (char_length(child_last_name) between 1 and 60),
  child_date_of_birth  date not null,
  guardian_name        text not null check (char_length(guardian_name) between 1 and 120),
  guardian_email       text not null check (position('@' in guardian_email) > 1),
  guardian_phone       text not null check (char_length(guardian_phone) between 7 and 30),
  preferred_start_date date not null,
  notes                text check (notes is null or char_length(notes) <= 2000),
  status               public.application_status not null default 'pending',
  reviewed_by          uuid references public.profiles (id) on delete set null,
  reviewed_at          timestamptz,
  created_at           timestamptz not null default now()
);
create index applications_status_created_idx on public.enrollment_applications (status, created_at);

alter table public.children
  add constraint children_application_fk
  foreign key (application_id) references public.enrollment_applications (id) on delete set null;

-- ---- Waitlist (position is unique per program) ----
create table public.waitlist_entries (
  id             uuid primary key default gen_random_uuid(),
  application_id uuid not null unique references public.enrollment_applications (id) on delete cascade,
  program_id     uuid not null references public.programs (id) on delete cascade,
  position       integer not null check (position > 0),
  created_at     timestamptz not null default now(),
  constraint waitlist_program_position_key unique (program_id, position) deferrable initially immediate
);

-- ---- Attendance (one row per child per day) ----
create table public.attendance (
  id              uuid primary key default gen_random_uuid(),
  child_id        uuid not null references public.children (id) on delete cascade,
  attendance_date date not null default public.calgary_today(),
  check_in_at     timestamptz,
  check_out_at    timestamptz,
  recorded_by     uuid references public.profiles (id) on delete set null,
  notes           text check (notes is null or char_length(notes) <= 500),
  updated_at      timestamptz not null default now(),
  constraint attendance_child_date_key unique (child_id, attendance_date),
  constraint attendance_times_check check (check_out_at is null or (check_in_at is not null and check_out_at >= check_in_at))
);
create index attendance_date_idx on public.attendance (attendance_date);

-- ---- Daily reports (one per child per day) ----
create table public.daily_reports (
  id               uuid primary key default gen_random_uuid(),
  child_id         uuid not null references public.children (id) on delete cascade,
  report_date      date not null default public.calgary_today(),
  meals_eaten      smallint not null default 0 check (meals_eaten between 0 and 6),
  meal_notes       text check (meal_notes is null or char_length(meal_notes) <= 500),
  nap_hours        numeric(3, 1) not null default 0 check (nap_hours between 0 and 6),
  mood             public.mood_type not null default 'happy',
  activities       text check (activities is null or char_length(activities) <= 1000),
  toileting_notes  text check (toileting_notes is null or char_length(toileting_notes) <= 500),
  had_incident     boolean not null default false,
  incident_details text check (incident_details is null or char_length(incident_details) <= 1000),
  educator_note    text check (educator_note is null or char_length(educator_note) <= 1500),
  author_id        uuid references public.profiles (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint daily_reports_child_date_key unique (child_id, report_date),
  constraint daily_reports_incident_check check (had_incident = false or incident_details is not null)
);
create index daily_reports_child_date_idx on public.daily_reports (child_id, report_date desc);

-- ---- Announcements ----
create table public.announcements (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 1 and 140),
  body         text not null check (char_length(body) between 1 and 4000),
  is_pinned    boolean not null default false,
  author_id    uuid references public.profiles (id) on delete set null,
  published_at timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index announcements_published_idx on public.announcements (is_pinned desc, published_at desc);

-- ---- Absence / early-pickup notices (from parents) ----
create table public.absence_notices (
  id              uuid primary key default gen_random_uuid(),
  child_id        uuid not null references public.children (id) on delete cascade,
  parent_id       uuid not null references public.profiles (id) on delete cascade,
  notice_type     public.notice_type not null,
  notice_date     date not null,
  pickup_time     time,
  reason          text check (reason is null or char_length(reason) <= 500),
  acknowledged    boolean not null default false,
  acknowledged_by uuid references public.profiles (id) on delete set null,
  acknowledged_at timestamptz,
  created_at      timestamptz not null default now(),
  constraint absence_pickup_time_check check (notice_type = 'absence' or pickup_time is not null)
);
create index absence_notices_date_idx on public.absence_notices (notice_date);

-- ---- FAQs ----
create table public.faqs (
  id           uuid primary key default gen_random_uuid(),
  question     text not null check (char_length(question) between 1 and 300),
  answer       text not null check (char_length(answer) between 1 and 2000),
  sort_order   integer not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now()
);

-- ---- Site settings (single row) ----
create table public.site_settings (
  id             smallint primary key default 1 check (id = 1),
  center_name    text not null,
  phone          text not null,
  email          text not null,
  address_line   text not null,
  city           text not null,
  province       text not null,
  postal_code    text not null,
  hours          text not null,
  licence_note   text not null,
  updated_at     timestamptz not null default now()
);

-- ---- Contact messages (public contact form) ----
create table public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 120),
  email      text not null check (position('@' in email) > 1),
  phone      text check (phone is null or char_length(phone) <= 30),
  subject    text not null check (char_length(subject) between 1 and 150),
  message    text not null check (char_length(message) between 1 and 4000),
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);
create index contact_messages_created_idx on public.contact_messages (is_read, created_at desc);
