-- =============================================================================
-- Author: Hardy Ahuja
-- Date: December 5, 2026
-- File: supabase/migrations/20261205000400_program_availability.sql
--
-- Description:
-- This migration adds a read-only function that reports how full each program
-- is without exposing any child or family records. Its input is simply a call
-- from the public programs API or the owner dashboard; no parameters are needed.
-- Processing counts enrolled children, pending applications, and waitlist
-- entries per active program inside one SQL statement, running as the function
-- owner so anonymous visitors can see availability even though they cannot read
-- the underlying children or application tables. The output is one row per
-- program with its capacity, enrolled count, pending count, waitlist length,
-- and the number of open spots, which the website uses for "spots available"
-- and "waitlist only" badges.
-- =============================================================================

-- ---- Availability counts per active program ----
create or replace function public.program_availability()
returns table (
  program_id      uuid,
  capacity        integer,
  enrolled_count  integer,
  pending_count   integer,
  waitlist_count  integer,
  open_spots      integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id,
    p.capacity,
    coalesce(c.enrolled, 0)::integer,
    coalesce(a.pending, 0)::integer,
    coalesce(w.waiting, 0)::integer,
    greatest(p.capacity - coalesce(c.enrolled, 0) - coalesce(a.pending, 0), 0)::integer
  from public.programs p
  left join (
    select program_id, count(*) as enrolled from public.children where status = 'enrolled' group by program_id
  ) c on c.program_id = p.id
  left join (
    select program_id, count(*) as pending from public.enrollment_applications where status = 'pending' group by program_id
  ) a on a.program_id = p.id
  left join (
    select program_id, count(*) as waiting from public.waitlist_entries group by program_id
  ) w on w.program_id = p.id
  where p.is_active;
$$;

-- ---- Permissions: anyone may read the counts ----
revoke execute on function public.program_availability() from public;
grant execute on function public.program_availability() to anon, authenticated;
