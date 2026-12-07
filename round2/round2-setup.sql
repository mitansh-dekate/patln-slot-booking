-- ROUND 2 setup: run once in Supabase -> SQL Editor (same project as Round 1).
-- It creates separate r2_ tables, so Round 1 data is not touched.
-- Needs the desk login from Round 1 (admin@patln.example.com) only if you use the desk page.

-- 1. Tables -----------------------------------------------------------
create table public.r2_slots (
  id         int generated always as identity primary key,
  label      text not null,
  is_booked  boolean not null default false
);

create table public.r2_bookings (
  id           int generated always as identity primary key,
  slot_id      int not null unique references public.r2_slots(id),
  name         text not null,
  phone        text not null,
  attended_at  timestamptz,
  created_at   timestamptz not null default now()
);

-- One slot per phone number (compares the last 10 digits)
create unique index r2_bookings_phone_unique
  on public.r2_bookings (right(regexp_replace(phone, '\D', '', 'g'), 10));

-- 2. Security ---------------------------------------------------------
alter table public.r2_slots    enable row level security;
alter table public.r2_bookings enable row level security;

create policy "Anyone can view round 2 slots"
  on public.r2_slots for select to anon, authenticated using (true);

revoke all on public.r2_bookings from anon, authenticated;
revoke insert, update, delete, truncate on public.r2_slots from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.r2_slots to anon, authenticated;

-- 3. Booking function (atomic: two people cannot get the same slot) ----
create or replace function public.r2_book_slot(
  p_slot_id int,
  p_name    text,
  p_phone   text
) returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id int;
begin
  if coalesce(trim(p_name), '') = '' or coalesce(trim(p_phone), '') = '' then
    return json_build_object('ok', false, 'error', 'missing_fields');
  end if;

  if length(regexp_replace(p_phone, '\D', '', 'g')) < 10 then
    return json_build_object('ok', false, 'error', 'invalid_phone');
  end if;

  update r2_slots set is_booked = true
   where id = p_slot_id and is_booked = false
  returning id into v_id;

  if v_id is null then
    return json_build_object('ok', false, 'error', 'slot_taken');
  end if;

  insert into r2_bookings (slot_id, name, phone)
  values (p_slot_id, left(trim(p_name), 100), left(trim(p_phone), 20));

  return json_build_object('ok', true);

exception when unique_violation then
  return json_build_object('ok', false, 'error', 'already_booked');
end;
$$;

revoke all on function public.r2_book_slot(int, text, text) from public;
grant execute on function public.r2_book_slot(int, text, text) to anon, authenticated;

-- 4. Registration desk access (same admin account as Round 1) ----------
create or replace function public.is_desk_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'admin@patln.example.com'
$$;

grant select, update (attended_at) on public.r2_bookings to authenticated;

create policy "Desk admin can view round 2 bookings"
  on public.r2_bookings for select to authenticated
  using (public.is_desk_admin());

create policy "Desk admin can mark round 2 attendance"
  on public.r2_bookings for update to authenticated
  using (public.is_desk_admin())
  with check (public.is_desk_admin());

-- 5. Live updates -------------------------------------------------------
alter publication supabase_realtime add table public.r2_slots, public.r2_bookings;

-- 6. Create the 6 slots (labels only, no times) --------------------------
insert into public.r2_slots (label)
select 'Slot ' || i from generate_series(1, 6) as i;

-- To clear test bookings before launch:
--   delete from public.r2_bookings;
--   update public.r2_slots set is_booked = false;
