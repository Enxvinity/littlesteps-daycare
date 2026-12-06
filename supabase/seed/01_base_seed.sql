-- =============================================================================
-- Author: Hardy Ahuja
-- Date: December 5, 2026
-- File: supabase/seed/01_base_seed.sql
--
-- Description:
-- This script loads the core demo data that the owner dashboard, staff portal,
-- and login flow need in order to be graded. Its inputs are fixed, human-readable
-- demo values: four Calgary daycare programs with CAD fees and capacities, the
-- centre's contact settings, FAQs, three invited demo accounts (owner, staff,
-- parent), seven enrolled children, a few applications, and recent attendance
-- and daily reports. Processing inserts invites first so the invite-only sign-up
-- trigger accepts the three demo auth users, hashes their passwords with bcrypt,
-- and generates attendance/report dates relative to today in Calgary so the demo
-- always looks current. The output is a small but realistic data set; the larger
-- ~30-child history is loaded separately by the Track B seed script.
-- Run it once on an empty database (Supabase SQL editor or the CLI).
-- =============================================================================

-- ---- Site settings ----
insert into public.site_settings (id, center_name, phone, email, address_line, city, province, postal_code, hours, licence_note)
values (
  1,
  'LittleSteps Early Learning Centre',
  '(403) 555-0142',
  'hello@littlesteps-daycare.ca',
  '800 Macleod Trail SE',
  'Calgary',
  'AB',
  'T2P 2M5',
  'Monday to Friday, 7:00 a.m. – 6:00 p.m. Closed on Alberta statutory holidays.',
  'Licensed facility-based day care program under Alberta''s Early Learning and Child Care Act.'
);

-- ---- Programs (fixed ids so other seed scripts can reference them) ----
insert into public.programs (id, slug, name, age_range, schedule, monthly_fee_cents, capacity, ratio, description, includes, sort_order) values
  ('11111111-1111-4111-8111-000000000001', 'infant', 'Infant Care', '12 to 18 months', 'Full day, Monday to Friday, 7:00 a.m. – 6:00 p.m.', 145000, 4, '1 educator : 3 infants',
   'A calm, home-like room where our youngest learners follow their own sleep and feeding rhythms. Educators keep a written log of every bottle, meal, nap, and diaper change, shared with you each afternoon.',
   array['Individual sleep and feeding schedules', 'Daily written care log', 'Diapers and wipes', 'Morning and afternoon snacks plus a hot lunch'], 1),
  ('11111111-1111-4111-8111-000000000002', 'toddler', 'Toddler Program', '19 months to 3 years', 'Full day, Monday to Friday, 7:00 a.m. – 6:00 p.m.', 130000, 10, '1 educator : 6 toddlers',
   'Busy hands and big feelings are welcome here. Toddlers build language, independence, and friendships through sensory play, music, outdoor time, and gentle routines like toilet learning.',
   array['Play-based learning aligned with Flight, Alberta''s curriculum framework', 'Outdoor play twice a day', 'Toilet learning support', 'Two snacks and a hot lunch'], 2),
  ('11111111-1111-4111-8111-000000000003', 'preschool', 'Preschool', '3 to 5 years', 'Full day, Monday to Friday, 7:00 a.m. – 6:00 p.m.', 115000, 12, '1 educator : 8 children',
   'Our preschoolers get ready for kindergarten through early literacy, counting games, science projects, and lots of pretend play. We focus on confidence, curiosity, and getting along with others.',
   array['Kindergarten-readiness activities', 'Weekly library and nature walks', 'Learning stories shared with families', 'Two snacks and a hot lunch'], 3),
  ('11111111-1111-4111-8111-000000000004', 'school-age', 'Before & After School', 'Kindergarten to Grade 6', 'Before school 7:00 – 8:30 a.m. and after school 3:15 – 6:00 p.m.', 65000, 10, '1 educator : 15 children',
   'A relaxed place to land before and after the school bell. Children get a healthy snack, homework time, outdoor games, and clubs, with walking drop-off and pick-up for nearby schools.',
   array['Walking escort to and from nearby schools', 'Homework help', 'After-school snack', 'Full-day care on PD days (extra fee)'], 4);

-- ---- FAQs ----
insert into public.faqs (question, answer, sort_order) values
  ('What ages do you care for?', 'We care for children from 12 months to Grade 6, across Infant, Toddler, Preschool, and Before & After School programs.', 1),
  ('Do the fees include meals?', 'Yes. Full-day programs include a morning snack, a hot lunch, and an afternoon snack prepared on site. Before & After School includes an after-school snack.', 2),
  ('Are you eligible for Alberta child care affordability grants?', 'Yes. As a licensed facility-based program, eligible families receive provincial affordability funding, which lowers the amount you pay each month. We confirm your final parent fee when your enrollment is approved.', 3),
  ('What happens if the program I want is full?', 'Your application is automatically added to the waitlist for that program, and we contact families in waitlist order as spots open.', 4),
  ('How do I let you know my child will be away?', 'Enrolled families can submit an absence or early-pickup notice from the parent portal on their phone. Staff see it right away on the attendance screen.', 5),
  ('How will I know how my child''s day went?', 'Educators post a daily report in the parent portal with meals, naps, mood, activities, and a personal note.', 6),
  ('What is your sick policy?', 'Children with a fever, vomiting, or diarrhea need to stay home for 24 hours after symptoms end. We will call you to pick up if your child becomes unwell during the day.', 7),
  ('Where do I park for drop-off?', 'Short-term drop-off parking is available at the front entrance. Please walk your child inside and sign them in with an educator.', 8);

-- ---- Account invites (must exist before auth users are created) ----
insert into public.account_invites (email, full_name, role, child_ids) values
  ('owner@owner.com', 'Priya Sandhu', 'owner', '{}'),
  ('staff@staff.com', 'Jordan Lee', 'staff', '{}'),
  ('parent@parent.com', 'Sarah Thompson', 'parent', '{}');

-- ---- Demo auth users (passwords: owner123 / staff123 / parent123) ----
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) values
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'owner@owner.com',
   extensions.crypt('owner123', extensions.gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Priya Sandhu"}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'staff@staff.com',
   extensions.crypt('staff123', extensions.gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Jordan Lee"}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-4000-8000-000000000003', 'authenticated', 'authenticated', 'parent@parent.com',
   extensions.crypt('parent123', extensions.gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Sarah Thompson"}', now(), now(), '', '', '', '');

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at) values
  (gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001',
   '{"sub":"a0000000-0000-4000-8000-000000000001","email":"owner@owner.com","email_verified":true}', 'email', now(), now(), now()),
  (gen_random_uuid(), 'a0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000002',
   '{"sub":"a0000000-0000-4000-8000-000000000002","email":"staff@staff.com","email_verified":true}', 'email', now(), now(), now()),
  (gen_random_uuid(), 'a0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000003',
   '{"sub":"a0000000-0000-4000-8000-000000000003","email":"parent@parent.com","email_verified":true}', 'email', now(), now(), now());

update public.profiles set phone = '(403) 555-0100' where id = 'a0000000-0000-4000-8000-000000000001';
update public.profiles set phone = '(403) 555-0177' where id = 'a0000000-0000-4000-8000-000000000003';

-- ---- Base children (infant room is intentionally full: 4 of 4) ----
insert into public.children (id, first_name, last_name, date_of_birth, program_id, allergies) values
  ('c0000000-0000-4000-8000-000000000001', 'Mila',   'Chen',      '2025-06-18', '11111111-1111-4111-8111-000000000001', null),
  ('c0000000-0000-4000-8000-000000000002', 'Arjun',  'Patel',     '2025-04-02', '11111111-1111-4111-8111-000000000001', 'Dairy'),
  ('c0000000-0000-4000-8000-000000000003', 'Elodie', 'Martin',    '2025-08-27', '11111111-1111-4111-8111-000000000001', null),
  ('c0000000-0000-4000-8000-000000000004', 'Kai',    'Nakamura',  '2025-05-09', '11111111-1111-4111-8111-000000000001', null),
  ('c0000000-0000-4000-8000-000000000005', 'Ava',    'Thompson',  '2024-08-14', '11111111-1111-4111-8111-000000000002', 'Peanuts'),
  ('c0000000-0000-4000-8000-000000000006', 'Noah',   'Thompson',  '2022-03-02', '11111111-1111-4111-8111-000000000003', null),
  ('c0000000-0000-4000-8000-000000000007', 'Liam',   'Okafor',    '2019-11-20', '11111111-1111-4111-8111-000000000004', null);

-- Sarah Thompson (parent@parent.com) is linked to Ava and Noah only.
insert into public.parent_children (parent_id, child_id, relationship) values
  ('a0000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000005', 'Mother'),
  ('a0000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000006', 'Mother');

-- ---- Enrollment applications (2 pending, 1 waitlisted for the full infant room) ----
insert into public.enrollment_applications (id, program_id, child_first_name, child_last_name, child_date_of_birth, guardian_name, guardian_email, guardian_phone, preferred_start_date, notes, status, created_at) values
  ('e0000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-000000000002', 'Olivia', 'Brooks', '2024-05-11', 'Daniel Brooks', 'daniel.brooks@example.com', '(403) 555-0191', public.calgary_today() + 30, 'Olivia is shy at first but loves music and dancing.', 'pending', now() - interval '2 days'),
  ('e0000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-000000000003', 'Ethan', 'Nguyen', '2022-10-03', 'Linh Nguyen', 'linh.nguyen@example.com', '(587) 555-0123', public.calgary_today() + 14, null, 'pending', now() - interval '1 day'),
  ('e0000000-0000-4000-8000-000000000003', '11111111-1111-4111-8111-000000000001', 'Zara', 'Ahmed', '2025-09-30', 'Fatima Ahmed', 'fatima.ahmed@example.com', '(403) 555-0168', public.calgary_today() + 60, 'Returning to work in February.', 'waitlisted', now() - interval '5 days');

insert into public.waitlist_entries (application_id, program_id, position) values
  ('e0000000-0000-4000-8000-000000000003', '11111111-1111-4111-8111-000000000001', 1);

-- ---- Recent attendance + daily reports for the parent's children (last 5 weekdays) ----
with recent_days as (
  select d::date as day
  from generate_series(public.calgary_today() - 7, public.calgary_today() - 1, interval '1 day') d
  where extract(isodow from d) < 6
  order by d desc
  limit 5
)
insert into public.attendance (child_id, attendance_date, check_in_at, check_out_at, recorded_by)
select c.id, r.day,
       (r.day + time '08:05') at time zone 'America/Edmonton',
       (r.day + time '16:45') at time zone 'America/Edmonton',
       'a0000000-0000-4000-8000-000000000002'
from recent_days r
cross join (values ('c0000000-0000-4000-8000-000000000005'::uuid), ('c0000000-0000-4000-8000-000000000006'::uuid)) as c(id);

with recent_days as (
  select d::date as day, row_number() over (order by d desc) as n
  from generate_series(public.calgary_today() - 7, public.calgary_today() - 1, interval '1 day') d
  where extract(isodow from d) < 6
)
insert into public.daily_reports (child_id, report_date, meals_eaten, meal_notes, nap_hours, mood, activities, toileting_notes, had_incident, incident_details, educator_note, author_id)
select 'c0000000-0000-4000-8000-000000000005'::uuid, day,
       case when n % 2 = 0 then 3 else 2 end,
       case when n % 2 = 0 then 'Oatmeal with berries, chicken and rice, apple slices.' else 'Ate most of her pasta; skipped the afternoon crackers.' end,
       case when n % 2 = 0 then 2.0 else 1.5 end,
       case when n = 1 then 'happy'::public.mood_type when n = 2 then 'tired'::public.mood_type else 'calm'::public.mood_type end,
       'Water table play, finger painting, and a long walk to the park.',
       'Two wet diapers, one BM. Tried the potty after lunch!',
       n = 2,
       case when n = 2 then 'Small bump on the knee while running outside. Cleaned, ice pack applied, back to playing within minutes.' end,
       'Ava sang the whole "Wheels on the Bus" song at circle time today. So proud of her!',
       'a0000000-0000-4000-8000-000000000002'::uuid
from recent_days where n <= 5
union all
select 'c0000000-0000-4000-8000-000000000006'::uuid, day, 3,
       'Toast and yogurt, turkey wrap, veggies and hummus.',
       1.0, 'happy'::public.mood_type,
       'Built a cardboard rocket with friends, practised writing his name, outdoor soccer.',
       null, false, null,
       'Noah helped a younger friend zip up their jacket without being asked.',
       'a0000000-0000-4000-8000-000000000002'::uuid
from recent_days where n <= 5;

-- ---- Announcements ----
insert into public.announcements (title, body, is_pinned, author_id, published_at) values
  ('Winter outdoor play reminder', 'We go outside every day unless it is colder than -20°C with the wind chill. Please send snow pants, a warm hat, mittens, and an extra pair of socks labelled with your child''s name.', true, 'a0000000-0000-4000-8000-000000000001', now() - interval '3 days'),
  ('Holiday closure dates', 'LittleSteps will be closed December 25, December 26, and January 1. Regular hours resume on January 2.', false, 'a0000000-0000-4000-8000-000000000001', now() - interval '2 days'),
  ('Pajama Day this Friday', 'Children are welcome to wear cozy pajamas on Friday. We will have a special story time and hot cocoa (dairy-free option available).', false, 'a0000000-0000-4000-8000-000000000002', now() - interval '1 day');

-- ---- Upcoming early-pickup notice from the parent ----
insert into public.absence_notices (child_id, parent_id, notice_type, notice_date, pickup_time, reason)
values ('c0000000-0000-4000-8000-000000000006', 'a0000000-0000-4000-8000-000000000003', 'early_pickup',
        public.calgary_today() + case extract(isodow from public.calgary_today())::int when 5 then 3 when 6 then 2 else 1 end,
        '14:30', 'Dentist appointment.');

-- ---- Contact messages ----
insert into public.contact_messages (name, email, phone, subject, message, created_at) values
  ('Megan Clarke', 'megan.clarke@example.com', '(403) 555-0110', 'Tour request', 'Hi! We are moving to the Beltline in January and would love to tour the toddler room. Are weekday mornings possible?', now() - interval '6 hours'),
  ('Tom Rivera', 'tom.rivera@example.com', null, 'Before & After School question', 'Do you walk children to Connaught School? Thanks!', now() - interval '1 day');
