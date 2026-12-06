-- =============================================================================
-- Author: Hardy Ahuja
-- Date: December 5, 2026
-- File: supabase/migrations/20261205000200_security_rls.sql
--
-- Description:
-- This migration enforces role-based access control inside the database using
-- PostgreSQL Row-Level Security (RLS). Its inputs are the authenticated user's
-- id from Supabase Auth (auth.uid()) and that user's role stored in the profiles
-- table (owner, staff, or parent); anonymous visitors have no id at all.
-- Processing creates small helper functions in a private schema that answer
-- "is this user the owner / staff / a parent of this child?", enables RLS on
-- every table, and attaches select/insert/update/delete policies so parents only
-- ever see their own linked children, staff can run daily operations, and the
-- owner can manage everything. The output is a database where even a direct
-- API call with a stolen anon key cannot read or change data outside the
-- caller's access level; table grants are also set explicitly for each role.
-- =============================================================================

-- ---- Private helper schema (not exposed through the Data API) ----
create schema if not exists private;
grant usage on schema private to anon, authenticated, service_role;

-- Returns the signed-in user's role, or null for anonymous visitors.
create or replace function private.app_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role from public.profiles p where p.id = (select auth.uid());
$$;

create or replace function private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select private.app_role()) = 'owner', false);
$$;

create or replace function private.is_staff_or_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select private.app_role()) in ('owner', 'staff'), false);
$$;

create or replace function private.is_parent_of(target_child uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.parent_children pc
    where pc.child_id = target_child
      and pc.parent_id = (select auth.uid())
  );
$$;

grant execute on all functions in schema private to anon, authenticated, service_role;

-- ---- Table grants (explicit; RLS below narrows them per row) ----
grant select on public.programs, public.faqs, public.site_settings to anon;
grant insert on public.contact_messages to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;

-- Users may only ever change their own name/phone, never their role or email.
revoke update on public.profiles from authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

-- ---- Enable RLS everywhere ----
alter table public.profiles                enable row level security;
alter table public.account_invites         enable row level security;
alter table public.programs                enable row level security;
alter table public.children                enable row level security;
alter table public.parent_children         enable row level security;
alter table public.enrollment_applications enable row level security;
alter table public.waitlist_entries        enable row level security;
alter table public.attendance              enable row level security;
alter table public.daily_reports           enable row level security;
alter table public.announcements           enable row level security;
alter table public.absence_notices         enable row level security;
alter table public.faqs                    enable row level security;
alter table public.site_settings           enable row level security;
alter table public.contact_messages        enable row level security;

-- ---- profiles ----
create policy "profiles: read self, staff/owner read all, everyone reads team"
  on public.profiles for select to authenticated
  using (
    id = (select auth.uid())
    or (select private.is_staff_or_owner())
    or role in ('owner', 'staff')
  );

create policy "profiles: update self or owner"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select private.is_owner()))
  with check (id = (select auth.uid()) or (select private.is_owner()));

create policy "profiles: owner deletes"
  on public.profiles for delete to authenticated
  using ((select private.is_owner()));

-- ---- account_invites (owner only) ----
create policy "invites: owner manages"
  on public.account_invites for all to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()));

-- ---- programs (public read of active programs; owner writes) ----
create policy "programs: anyone reads active"
  on public.programs for select to anon, authenticated
  using (is_active or (select private.is_owner()));

create policy "programs: owner inserts"
  on public.programs for insert to authenticated
  with check ((select private.is_owner()));

create policy "programs: owner updates"
  on public.programs for update to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()));

create policy "programs: owner deletes"
  on public.programs for delete to authenticated
  using ((select private.is_owner()));

-- ---- children ----
create policy "children: staff/owner or linked parent reads"
  on public.children for select to authenticated
  using ((select private.is_staff_or_owner()) or (select private.is_parent_of(id)));

create policy "children: owner inserts"
  on public.children for insert to authenticated
  with check ((select private.is_owner()));

create policy "children: owner updates"
  on public.children for update to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()));

create policy "children: owner deletes"
  on public.children for delete to authenticated
  using ((select private.is_owner()));

-- ---- parent_children ----
create policy "links: parent reads own, staff/owner read all"
  on public.parent_children for select to authenticated
  using (parent_id = (select auth.uid()) or (select private.is_staff_or_owner()));

create policy "links: owner manages"
  on public.parent_children for insert to authenticated
  with check ((select private.is_owner()));

create policy "links: owner deletes"
  on public.parent_children for delete to authenticated
  using ((select private.is_owner()));

-- ---- enrollment_applications (inserted only through the RPC; owner manages) ----
create policy "applications: owner reads"
  on public.enrollment_applications for select to authenticated
  using ((select private.is_owner()));

create policy "applications: owner updates"
  on public.enrollment_applications for update to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()));

create policy "applications: owner deletes"
  on public.enrollment_applications for delete to authenticated
  using ((select private.is_owner()));

-- ---- waitlist_entries (owner reads; changes go through RPCs) ----
create policy "waitlist: owner reads"
  on public.waitlist_entries for select to authenticated
  using ((select private.is_owner()));

create policy "waitlist: owner deletes"
  on public.waitlist_entries for delete to authenticated
  using ((select private.is_owner()));

-- ---- attendance ----
create policy "attendance: staff/owner or linked parent reads"
  on public.attendance for select to authenticated
  using ((select private.is_staff_or_owner()) or (select private.is_parent_of(child_id)));

create policy "attendance: staff/owner inserts"
  on public.attendance for insert to authenticated
  with check ((select private.is_staff_or_owner()));

create policy "attendance: staff/owner updates"
  on public.attendance for update to authenticated
  using ((select private.is_staff_or_owner()))
  with check ((select private.is_staff_or_owner()));

create policy "attendance: staff/owner deletes"
  on public.attendance for delete to authenticated
  using ((select private.is_staff_or_owner()));

-- ---- daily_reports ----
create policy "reports: staff/owner or linked parent reads"
  on public.daily_reports for select to authenticated
  using ((select private.is_staff_or_owner()) or (select private.is_parent_of(child_id)));

create policy "reports: staff/owner inserts"
  on public.daily_reports for insert to authenticated
  with check ((select private.is_staff_or_owner()));

create policy "reports: staff/owner updates"
  on public.daily_reports for update to authenticated
  using ((select private.is_staff_or_owner()))
  with check ((select private.is_staff_or_owner()));

create policy "reports: staff/owner deletes"
  on public.daily_reports for delete to authenticated
  using ((select private.is_staff_or_owner()));

-- ---- announcements ----
create policy "announcements: signed-in users read"
  on public.announcements for select to authenticated
  using (true);

create policy "announcements: staff/owner insert"
  on public.announcements for insert to authenticated
  with check ((select private.is_staff_or_owner()));

create policy "announcements: staff/owner update"
  on public.announcements for update to authenticated
  using ((select private.is_staff_or_owner()))
  with check ((select private.is_staff_or_owner()));

create policy "announcements: staff/owner delete"
  on public.announcements for delete to authenticated
  using ((select private.is_staff_or_owner()));

-- ---- absence_notices ----
create policy "absences: parent reads own, staff/owner read all"
  on public.absence_notices for select to authenticated
  using (parent_id = (select auth.uid()) or (select private.is_staff_or_owner()));

create policy "absences: parent submits for own child, today or later"
  on public.absence_notices for insert to authenticated
  with check (
    parent_id = (select auth.uid())
    and (select private.is_parent_of(child_id))
    and notice_date >= public.calgary_today()
    and acknowledged = false
  );

create policy "absences: staff/owner acknowledge"
  on public.absence_notices for update to authenticated
  using ((select private.is_staff_or_owner()))
  with check ((select private.is_staff_or_owner()));

create policy "absences: parent cancels own future unacknowledged, owner deletes any"
  on public.absence_notices for delete to authenticated
  using (
    (select private.is_owner())
    or (
      parent_id = (select auth.uid())
      and acknowledged = false
      and notice_date >= public.calgary_today()
    )
  );

-- ---- faqs ----
create policy "faqs: anyone reads published"
  on public.faqs for select to anon, authenticated
  using (is_published or (select private.is_owner()));

create policy "faqs: owner inserts"
  on public.faqs for insert to authenticated
  with check ((select private.is_owner()));

create policy "faqs: owner updates"
  on public.faqs for update to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()));

create policy "faqs: owner deletes"
  on public.faqs for delete to authenticated
  using ((select private.is_owner()));

-- ---- site_settings ----
create policy "settings: anyone reads"
  on public.site_settings for select to anon, authenticated
  using (true);

create policy "settings: owner updates"
  on public.site_settings for update to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()));

-- ---- contact_messages ----
create policy "messages: anyone submits an unread message"
  on public.contact_messages for insert to anon, authenticated
  with check (is_read = false);

create policy "messages: owner reads"
  on public.contact_messages for select to authenticated
  using ((select private.is_owner()));

create policy "messages: owner updates"
  on public.contact_messages for update to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()));

create policy "messages: owner deletes"
  on public.contact_messages for delete to authenticated
  using ((select private.is_owner()));
