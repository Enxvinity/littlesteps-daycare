-- =============================================================================
-- Author: [TEAMMATE PLACEHOLDER — Track B: Millie Julianne Padua OR Micah Grace Ramos]
-- Date: December 5, 2026
-- File: supabase/seed/02_track_b_demo_seed.sql
--
-- Description:
-- This script will grow the demo database to the size described in the Phase 1
-- outline: about 30 enrolled children, 5 staff members, and two weeks of
-- attendance and daily-report history. Its inputs are the fixed program ids and
-- demo accounts created by 01_base_seed.sql, plus the new families, children,
-- staff invitations, and history rows written in this file. Processing inserts
-- invitations before any auth users (the invite-only trigger rejects anything
-- else), adds children only to programs with free capacity, and generates
-- weekday history relative to public.calgary_today() so the demo always looks
-- current. The output is a realistic data set for testing pagination, the
-- attendance board, the parent feed, and the 10–20 concurrent user load test.
-- Run it once after 01_base_seed.sql (Supabase SQL editor).
-- =============================================================================

-- ---- Reference ids from 01_base_seed.sql (do not change) ----
--   Programs:  infant     11111111-1111-4111-8111-000000000001   capacity 4  (already FULL: 4 enrolled)
--              toddler    11111111-1111-4111-8111-000000000002   capacity 10 (1 enrolled)
--              preschool  11111111-1111-4111-8111-000000000003   capacity 12 (1 enrolled)
--              school-age 11111111-1111-4111-8111-000000000004   capacity 10 (1 enrolled)
--   Staff account (recorded_by / author_id):  a0000000-0000-4000-8000-000000000002
--   Existing children use ids c0000000-0000-4000-8000-00000000000[1-7]

-- ---- Rules ----
--   * Every uuid must be a valid version-4 format (third group starts with 4, fourth with 8/9/a/b),
--     e.g. c0000000-0000-4000-8000-000000000101, or use gen_random_uuid().
--   * Do NOT add more infants (the infant room demonstrates the waitlist).
--   * Keep enrolled + pending applications within each program's capacity.
--   * Use public.calgary_today() for dates, never hard-coded calendar dates.

-- TODO (Track B) 1: insert ~23 more children (toddler, preschool, school-age) → ~30 total.
-- insert into public.children (id, first_name, last_name, date_of_birth, program_id, allergies) values
--   ('c0000000-0000-4000-8000-000000000101', '...', '...', '2024-..-..', '11111111-1111-4111-8111-000000000002', null),
--   ...;

-- TODO (Track B) 2: add 3 more staff (to reach 5 staff including owner) as INVITES ONLY.
--   They can then sign up at /activate, which demonstrates the sign-up flow live.
-- insert into public.account_invites (email, full_name, role) values ('...', '...', 'staff');

-- TODO (Track B) 3: two weeks of weekday attendance for every enrolled child.
--   Pattern to adapt (see 01_base_seed.sql):
--   with days as (select d::date as day from generate_series(public.calgary_today() - 14, public.calgary_today() - 1, interval '1 day') d
--                 where extract(isodow from d) < 6)
--   insert into public.attendance (child_id, attendance_date, check_in_at, check_out_at, recorded_by)
--   select c.id, days.day, (days.day + time '07:45' + random() * interval '75 minutes') at time zone 'America/Edmonton', ...
--   from public.children c cross join days where c.status = 'enrolled'
--   on conflict (child_id, attendance_date) do nothing;

-- TODO (Track B) 4: daily reports for the same days (vary meals, nap_hours, mood with random()).
--   Remember: had_incident = true requires incident_details.

-- TODO (Track B) 5: a few more announcements and absence notices for upcoming weekdays.

-- ---- Verification (run after seeding) ----
-- select p.name, count(c.id) as enrolled, p.capacity
-- from public.programs p left join public.children c on c.program_id = p.id and c.status = 'enrolled'
-- group by p.name, p.capacity order by p.name;
