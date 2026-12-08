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

-- =============================================================================
-- 1. 23 more children → about 30 enrolled in total
--    toddler +7 (8/10), preschool +9 (10/12), school-age +7 (8/10)
--    Each program keeps 2 open spots so pending applications still fit.
--    No new infants (the infant room stays full for the waitlist demo).
-- =============================================================================
insert into public.children (id, first_name, last_name, date_of_birth, program_id, allergies) values
  -- Toddler (11111111-...-000000000002)
  ('c0000000-0000-4000-8000-000000000101', 'Liam',    'Nguyen',    '2024-09-14', '11111111-1111-4111-8111-000000000002', null),
  ('c0000000-0000-4000-8000-000000000102', 'Olivia',  'Patel',     '2024-06-02', '11111111-1111-4111-8111-000000000002', 'Peanuts'),
  ('c0000000-0000-4000-8000-000000000103', 'Mateo',   'Garcia',    '2024-11-21', '11111111-1111-4111-8111-000000000002', null),
  ('c0000000-0000-4000-8000-000000000104', 'Chloe',   'Martin',    '2024-03-30', '11111111-1111-4111-8111-000000000002', null),
  ('c0000000-0000-4000-8000-000000000105', 'Ethan',   'Wilson',    '2025-01-08', '11111111-1111-4111-8111-000000000002', 'Dairy'),
  ('c0000000-0000-4000-8000-000000000106', 'Emilia',  'MacDonald',     '2024-07-19', '11111111-1111-4111-8111-000000000002', null),
  ('c0000000-0000-4000-8000-000000000107', 'Lucas',   'Tremblay',  '2024-10-05', '11111111-1111-4111-8111-000000000002', null),
  -- Preschool (11111111-...-000000000003)
  ('c0000000-0000-4000-8000-000000000108', 'Sophia',  'Nguyen',    '2022-04-11', '11111111-1111-4111-8111-000000000003', null),
  ('c0000000-0000-4000-8000-000000000109', 'Jack',    'Brown',     '2022-08-27', '11111111-1111-4111-8111-000000000003', null),
  ('c0000000-0000-4000-8000-000000000110', 'Isla',    'MacDonald', '2021-12-03', '11111111-1111-4111-8111-000000000003', 'Eggs'),
  ('c0000000-0000-4000-8000-000000000111', 'Noor',    'Ahmed',     '2022-02-16', '11111111-1111-4111-8111-000000000003', null),
  ('c0000000-0000-4000-8000-000000000112', 'Noah',     'Lee',       '2022-10-09', '11111111-1111-4111-8111-000000000003', null),
  ('c0000000-0000-4000-8000-000000000113', 'Emma',    'Roy',       '2021-09-22', '11111111-1111-4111-8111-000000000003', null),
  ('c0000000-0000-4000-8000-000000000114', 'Aiden',   'Kowalski',  '2022-06-14', '11111111-1111-4111-8111-000000000003', 'Tree nuts'),
  ('c0000000-0000-4000-8000-000000000115', 'Maya',    'Santos',    '2021-11-28', '11111111-1111-4111-8111-000000000003', null),
  ('c0000000-0000-4000-8000-000000000116', 'Leo',     'Martin',    '2022-01-07', '11111111-1111-4111-8111-000000000003', null),
  -- School-age (11111111-...-000000000004)
  ('c0000000-0000-4000-8000-000000000117', 'Hannah',  'Patel',     '2018-05-19', '11111111-1111-4111-8111-000000000004', null),
  ('c0000000-0000-4000-8000-000000000118', 'Owen',    'Wilson',    '2019-03-02', '11111111-1111-4111-8111-000000000004', null),
  ('c0000000-0000-4000-8000-000000000119', 'Zara',    'Ahmed',     '2017-10-25', '11111111-1111-4111-8111-000000000004', 'Shellfish'),
  ('c0000000-0000-4000-8000-000000000120', 'Daniel',  'Garcia',    '2018-12-12', '11111111-1111-4111-8111-000000000004', null),
  ('c0000000-0000-4000-8000-000000000121', 'Grace',   'Lee',       '2019-07-30', '11111111-1111-4111-8111-000000000004', null),
  ('c0000000-0000-4000-8000-000000000122', 'Elijah',  'Brown',     '2017-04-08', '11111111-1111-4111-8111-000000000004', null),
  ('c0000000-0000-4000-8000-000000000123', 'Eliana',  'Tremblay',  '2018-08-17', '11111111-1111-4111-8111-000000000004', null)
on conflict (id) do nothing;
 
-- =============================================================================
-- 2. Invitations: 3 more staff (5 staff in total with the owner and base staff),
--    plus 2 parent families linked to their children. They sign up at /activate.
-- =============================================================================
insert into public.account_invites (email, full_name, role) values
  ('priya.staff@littlesteps.test',  'Priya Sharma',  'staff'),
  ('marcus.staff@littlesteps.test', 'Marcus Chen',   'staff'),
  ('julie.staff@littlesteps.test',  'Julie Gagnon',  'staff')
on conflict do nothing;
 
insert into public.account_invites (email, full_name, role, child_ids) values
  ('linh.nguyen@littlesteps.test', 'Linh Nguyen', 'parent',
     array['c0000000-0000-4000-8000-000000000101', 'c0000000-0000-4000-8000-000000000108']::uuid[]),
  ('raj.patel@littlesteps.test',   'Raj Patel',   'parent',
     array['c0000000-0000-4000-8000-000000000102', 'c0000000-0000-4000-8000-000000000117']::uuid[])
on conflict do nothing;
 
-- =============================================================================
-- 3. Two weeks of weekday attendance for every enrolled child.
--    About 1 in 12 days is skipped at random so it looks like real absences.
-- =============================================================================
with days as (
  select d::date as day
  from generate_series(public.calgary_today() - 14, public.calgary_today() - 1, interval '1 day') d
  where extract(isodow from d) < 6            -- Monday to Friday only
)
insert into public.attendance (child_id, attendance_date, check_in_at, check_out_at, recorded_by)
select
  c.id,
  days.day,
  (days.day + time '07:45' + random() * interval '75 minutes') at time zone 'America/Edmonton',  -- 7:45–9:00 a.m.
  (days.day + time '15:30' + random() * interval '90 minutes') at time zone 'America/Edmonton',  -- 3:30–5:00 p.m.
  'a0000000-0000-4000-8000-000000000002'
from public.children c
cross join days
where c.status = 'enrolled'
  and random() > 0.08
on conflict (child_id, attendance_date) do nothing;
 
-- =============================================================================
-- 4. Daily reports for every day a child attended (and has no report yet).
--    Everyone starts as "happy"; step 4b changes some moods and adds incidents.
-- =============================================================================
insert into public.daily_reports
  (child_id, report_date, meals_eaten, meal_notes, nap_hours, mood,
   activities, toileting_notes, had_incident, incident_details, educator_note, author_id)
select
  a.child_id,
  a.attendance_date,
  1 + floor(random() * 3)::int,                                         -- 1 to 3 meals
  (array['Ate everything', 'Tried the new soup', 'Only wanted fruit', 'Asked for seconds'])[1 + floor(random() * 4)::int],
  round((0.5 + random() * 2)::numeric, 1),                              -- 0.5 to 2.5 hours
  'happy',
  (array['Painting and outdoor play', 'Story time and blocks', 'Music and movement',
         'Sand table and puzzles', 'Nature walk and crafts'])[1 + floor(random() * 5)::int],
  (array['No concerns', 'Two diaper changes', 'Used the potty twice', 'Had a small accident, changed clothes'])[1 + floor(random() * 4)::int],
  false,
  null,
  (array['Had a great day with friends!', 'Loved helping tidy up today.',
         'Very curious about the snow outside.', 'Shared toys nicely all day.'])[1 + floor(random() * 4)::int],
  'a0000000-0000-4000-8000-000000000002'
from public.attendance a
where a.attendance_date between public.calgary_today() - 14 and public.calgary_today() - 1
  and not exists (
    select 1 from public.daily_reports r
    where r.child_id = a.child_id and r.report_date = a.attendance_date
  );
 
-- 4b. Vary moods for the new children's reports (about 40% change).
update public.daily_reports set mood = 'calm'
  where child_id::text like 'c0000000-0000-4000-8000-0000000001%' and random() < 0.20;
update public.daily_reports set mood = 'tired'
  where child_id::text like 'c0000000-0000-4000-8000-0000000001%' and mood = 'happy' and random() < 0.15;
update public.daily_reports set mood = 'fussy'
  where child_id::text like 'c0000000-0000-4000-8000-0000000001%' and mood = 'happy' and random() < 0.07;
 
-- 4c. A few incidents (had_incident = true always comes with incident_details).
update public.daily_reports
  set had_incident = true,
      incident_details = 'Bumped knee on the playground. Ice pack applied and comforted; no further concerns.'
  where child_id::text like 'c0000000-0000-4000-8000-0000000001%' and random() < 0.03;
 
-- =============================================================================
-- 5. More announcements and absence notices for upcoming weekdays.
-- =============================================================================
insert into public.announcements (title, body, is_pinned, author_id, published_at) values
  ('Winter closure dates',
   E'LittleSteps will be closed December 24 to January 1.\nWe reopen Monday, January 4 at 7:30 a.m.',
   true, 'a0000000-0000-4000-8000-000000000002', now() - interval '2 days'),
  ('Pyjama day this Friday',
   E'Children are welcome to wear pyjamas on Friday.\nPlease still pack warm outdoor clothes!',
   false, 'a0000000-0000-4000-8000-000000000002', now() - interval '1 day'),
  ('Label your mittens',
   E'We have a growing pile of mittens in lost and found.\nPlease label your child\'s winter gear.',
   false, 'a0000000-0000-4000-8000-000000000002', now() - interval '5 days');
 
-- Absence / early-pickup notices for the next two weekdays, using existing parent links.
-- (Two separate inserts so the 'absence' / '14:30' values match their column types.)
insert into public.absence_notices (child_id, parent_id, notice_type, notice_date, pickup_time, reason)
select pc.child_id, pc.parent_id, 'absence',
       (select min(d)::date from generate_series(public.calgary_today() + 1, public.calgary_today() + 7, interval '1 day') d
        where extract(isodow from d) < 6),
       null, 'Doctor appointment in the morning.'
from public.parent_children pc
order by pc.child_id
limit 1
on conflict do nothing;
 
insert into public.absence_notices (child_id, parent_id, notice_type, notice_date, pickup_time, reason)
select pc.child_id, pc.parent_id, 'early_pickup',
       (select min(d)::date from generate_series(public.calgary_today() + 2, public.calgary_today() + 8, interval '1 day') d
        where extract(isodow from d) < 6),
       '14:30', 'Family dinner in Banff.'
from public.parent_children pc
order by pc.child_id desc
limit 1
on conflict do nothing;
 
-- ---- Verification (run after seeding) ----
-- select p.name, count(c.id) as enrolled, p.capacity
-- from public.programs p left join public.children c on c.program_id = p.id and c.status = 'enrolled'
-- group by p.name, p.capacity order by p.name;