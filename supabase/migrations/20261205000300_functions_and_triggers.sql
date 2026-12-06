-- =============================================================================
-- Author: Hardy Ahuja
-- Date: December 5, 2026
-- File: supabase/migrations/20261205000300_functions_and_triggers.sql
--
-- Description:
-- This migration adds the database functions and triggers that keep LittleSteps
-- correct when many people use it at the same time. Inputs are calls from the
-- Next.js API routes (through supabase.rpc) carrying application details,
-- application ids, waitlist positions, or child ids, plus new rows inserted into
-- auth.users when someone signs up. Processing runs each multi-step operation
-- inside a single transaction and takes row locks (SELECT ... FOR UPDATE) on the
-- affected program or waitlist so that concurrent requests are serialized:
-- capacity checks, waitlist numbering, approvals, reordering, and attendance
-- check-in/out can never interleave and corrupt data. The sign-up trigger only
-- allows accounts whose email the owner pre-registered, creates the matching
-- profile with the invited role, and links any invited children. Outputs are
-- the new or updated rows returned to the API, or a clear exception message.
-- =============================================================================

-- ---- Trigger: keep updated_at current ----
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger programs_touch      before update on public.programs      for each row execute function public.touch_updated_at();
create trigger attendance_touch    before update on public.attendance    for each row execute function public.touch_updated_at();
create trigger daily_reports_touch before update on public.daily_reports for each row execute function public.touch_updated_at();
create trigger announcements_touch before update on public.announcements for each row execute function public.touch_updated_at();
create trigger settings_touch      before update on public.site_settings for each row execute function public.touch_updated_at();

-- ---- Trigger: invite-only sign-up ----
-- Every new auth user (from /activate sign-up OR the owner's create-account API)
-- must match an unclaimed invite. Otherwise the insert is rejected.
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  invite public.account_invites%rowtype;
  linked_child uuid;
begin
  select * into invite
  from public.account_invites
  where email = lower(new.email)
  for update;

  if not found then
    raise exception 'This email has not been invited by LittleSteps. Please contact the centre.';
  end if;

  if invite.claimed_at is not null then
    raise exception 'This invitation has already been used.';
  end if;

  insert into public.profiles (id, full_name, email, role)
  values (new.id, invite.full_name, lower(new.email), invite.role);

  -- Link pre-selected children for parent invites.
  if invite.role = 'parent' then
    foreach linked_child in array invite.child_ids loop
      insert into public.parent_children (parent_id, child_id)
      values (new.id, linked_child)
      on conflict do nothing;
    end loop;
  end if;

  update public.account_invites set claimed_at = now() where id = invite.id;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_auth_user();

-- ---- RPC: public enrollment submission (atomic capacity + waitlist) ----
create or replace function public.submit_enrollment_application(
  p_program_id uuid,
  p_child_first_name text,
  p_child_last_name text,
  p_child_date_of_birth date,
  p_guardian_name text,
  p_guardian_email text,
  p_guardian_phone text,
  p_preferred_start_date date,
  p_notes text default null
)
returns table (application_id uuid, application_status public.application_status, waitlist_position integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  program_capacity integer;
  enrolled_count   integer;
  pending_count    integer;
  new_application  uuid;
  next_position    integer;
begin
  -- Basic server-side validation (the API validates too).
  if p_child_date_of_birth > public.calgary_today() then
    raise exception 'Date of birth cannot be in the future.';
  end if;
  if p_preferred_start_date < public.calgary_today() then
    raise exception 'Preferred start date must be today or later.';
  end if;

  -- Lock the program row: concurrent submissions for the same program queue here.
  select capacity into program_capacity
  from public.programs
  where id = p_program_id and is_active
  for update;

  if not found then
    raise exception 'Program not found or not accepting applications.';
  end if;

  select count(*) into enrolled_count
  from public.children
  where program_id = p_program_id and status = 'enrolled';

  select count(*) into pending_count
  from public.enrollment_applications
  where program_id = p_program_id and status = 'pending';

  if enrolled_count + pending_count < program_capacity then
    -- A spot is open: application goes to the owner for review.
    insert into public.enrollment_applications (
      program_id, child_first_name, child_last_name, child_date_of_birth,
      guardian_name, guardian_email, guardian_phone, preferred_start_date, notes, status
    ) values (
      p_program_id, trim(p_child_first_name), trim(p_child_last_name), p_child_date_of_birth,
      trim(p_guardian_name), lower(trim(p_guardian_email)), trim(p_guardian_phone), p_preferred_start_date, p_notes, 'pending'
    ) returning id into new_application;

    return query select new_application, 'pending'::public.application_status, null::integer;
  else
    -- Program is full: application is waitlisted at the next free position.
    insert into public.enrollment_applications (
      program_id, child_first_name, child_last_name, child_date_of_birth,
      guardian_name, guardian_email, guardian_phone, preferred_start_date, notes, status
    ) values (
      p_program_id, trim(p_child_first_name), trim(p_child_last_name), p_child_date_of_birth,
      trim(p_guardian_name), lower(trim(p_guardian_email)), trim(p_guardian_phone), p_preferred_start_date, p_notes, 'waitlisted'
    ) returning id into new_application;

    select coalesce(max(w.position), 0) + 1 into next_position
    from public.waitlist_entries w
    where w.program_id = p_program_id;

    insert into public.waitlist_entries (application_id, program_id, position)
    values (new_application, p_program_id, next_position);

    return query select new_application, 'waitlisted'::public.application_status, next_position;
  end if;
end;
$$;

-- ---- Internal: remove a waitlist entry and close the gap ----
create or replace function private.remove_waitlist_entry(p_application_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  removed_program  uuid;
  removed_position integer;
begin
  delete from public.waitlist_entries
  where application_id = p_application_id
  returning program_id, position into removed_program, removed_position;

  if removed_program is not null then
    set constraints public.waitlist_program_position_key deferred;
    update public.waitlist_entries
    set position = position - 1
    where program_id = removed_program and position > removed_position;
  end if;
end;
$$;

-- ---- RPC: owner approves an application (creates the child record) ----
create or replace function public.approve_application(p_application_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  app             public.enrollment_applications%rowtype;
  program_capacity integer;
  enrolled_count  integer;
  new_child       uuid;
begin
  if not private.is_owner() then
    raise exception 'Only the owner can approve applications.';
  end if;

  select * into app from public.enrollment_applications where id = p_application_id for update;
  if not found then
    raise exception 'Application not found.';
  end if;
  if app.status not in ('pending', 'waitlisted') then
    raise exception 'Only pending or waitlisted applications can be approved.';
  end if;

  select capacity into program_capacity from public.programs where id = app.program_id for update;
  select count(*) into enrolled_count from public.children where program_id = app.program_id and status = 'enrolled';
  if enrolled_count >= program_capacity then
    raise exception 'This program is full. Increase capacity or wait for a spot to open.';
  end if;

  insert into public.children (first_name, last_name, date_of_birth, program_id, application_id)
  values (app.child_first_name, app.child_last_name, app.child_date_of_birth, app.program_id, app.id)
  returning id into new_child;

  update public.enrollment_applications
  set status = 'approved', reviewed_by = auth.uid(), reviewed_at = now()
  where id = app.id;

  perform private.remove_waitlist_entry(app.id);
  return new_child;
end;
$$;

-- ---- RPC: owner declines an application ----
create or replace function public.decline_application(p_application_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_status public.application_status;
begin
  if not private.is_owner() then
    raise exception 'Only the owner can decline applications.';
  end if;

  select status into current_status from public.enrollment_applications where id = p_application_id for update;
  if not found then
    raise exception 'Application not found.';
  end if;
  if current_status not in ('pending', 'waitlisted') then
    raise exception 'Only pending or waitlisted applications can be declined.';
  end if;

  update public.enrollment_applications
  set status = 'declined', reviewed_by = auth.uid(), reviewed_at = now()
  where id = p_application_id;

  perform private.remove_waitlist_entry(p_application_id);
end;
$$;

-- ---- RPC: owner removes a waitlist entry (application stays on file as declined) ----
create or replace function public.remove_from_waitlist(p_entry_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_application uuid;
  target_program uuid;
begin
  if not private.is_owner() then
    raise exception 'Only the owner can manage the waitlist.';
  end if;

  select application_id, program_id into target_application, target_program
  from public.waitlist_entries where id = p_entry_id;
  if not found then
    raise exception 'Waitlist entry not found.';
  end if;

  -- Lock every entry in this program before shifting positions.
  perform 1 from public.waitlist_entries where program_id = target_program for update;

  update public.enrollment_applications
  set status = 'declined', reviewed_by = auth.uid(), reviewed_at = now()
  where id = target_application;

  perform private.remove_waitlist_entry(target_application);
end;
$$;

-- ---- RPC: owner moves a waitlist entry to a new position ----
create or replace function public.move_waitlist_entry(p_entry_id uuid, p_new_position integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_program  uuid;
  old_position    integer;
  max_position    integer;
  final_position  integer;
begin
  if not private.is_owner() then
    raise exception 'Only the owner can reorder the waitlist.';
  end if;

  select program_id, position into target_program, old_position
  from public.waitlist_entries where id = p_entry_id;
  if not found then
    raise exception 'Waitlist entry not found.';
  end if;

  -- Lock all entries in this program so two reorders cannot interleave.
  perform 1 from public.waitlist_entries where program_id = target_program for update;
  select position into old_position from public.waitlist_entries where id = p_entry_id;
  select max(position) into max_position from public.waitlist_entries where program_id = target_program;

  final_position := greatest(1, least(p_new_position, max_position));
  if final_position = old_position then
    return;
  end if;

  set constraints public.waitlist_program_position_key deferred;

  if final_position < old_position then
    update public.waitlist_entries
    set position = position + 1
    where program_id = target_program and position >= final_position and position < old_position;
  else
    update public.waitlist_entries
    set position = position - 1
    where program_id = target_program and position > old_position and position <= final_position;
  end if;

  update public.waitlist_entries set position = final_position where id = p_entry_id;
end;
$$;

-- ---- RPC: idempotent check-in (RLS applies: security invoker) ----
create or replace function public.check_in_child(p_child_id uuid)
returns public.attendance
language plpgsql
security invoker
set search_path = ''
as $$
declare
  result public.attendance;
begin
  insert into public.attendance (child_id, attendance_date, check_in_at, recorded_by)
  values (p_child_id, public.calgary_today(), now(), auth.uid())
  on conflict (child_id, attendance_date)
  do update set
    check_in_at = coalesce(public.attendance.check_in_at, excluded.check_in_at),
    recorded_by = excluded.recorded_by
  returning * into result;
  return result;
end;
$$;

-- ---- RPC: idempotent check-out ----
create or replace function public.check_out_child(p_child_id uuid)
returns public.attendance
language plpgsql
security invoker
set search_path = ''
as $$
declare
  result public.attendance;
begin
  update public.attendance
  set check_out_at = coalesce(check_out_at, now()), recorded_by = auth.uid()
  where child_id = p_child_id
    and attendance_date = public.calgary_today()
    and check_in_at is not null
  returning * into result;

  if result.id is null then
    raise exception 'Child must be checked in before checking out.';
  end if;
  return result;
end;
$$;

-- ---- Function permissions ----
revoke execute on function public.submit_enrollment_application(uuid, text, text, date, text, text, text, date, text) from public;
grant execute on function public.submit_enrollment_application(uuid, text, text, date, text, text, text, date, text) to anon, authenticated;

revoke execute on function public.approve_application(uuid) from public, anon;
revoke execute on function public.decline_application(uuid) from public, anon;
revoke execute on function public.remove_from_waitlist(uuid) from public, anon;
revoke execute on function public.move_waitlist_entry(uuid, integer) from public, anon;
revoke execute on function public.check_in_child(uuid) from public, anon;
revoke execute on function public.check_out_child(uuid) from public, anon;
grant execute on function public.approve_application(uuid) to authenticated;
grant execute on function public.decline_application(uuid) to authenticated;
grant execute on function public.remove_from_waitlist(uuid) to authenticated;
grant execute on function public.move_waitlist_entry(uuid, integer) to authenticated;
grant execute on function public.check_in_child(uuid) to authenticated;
grant execute on function public.check_out_child(uuid) to authenticated;

revoke execute on function private.handle_new_auth_user() from public, anon, authenticated;
revoke execute on function private.remove_waitlist_entry(uuid) from public, anon, authenticated;
