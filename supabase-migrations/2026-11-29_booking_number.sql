-- Run in Supabase SQL Editor. Adds sequential booking numbers like JJ-1001.
create sequence if not exists booking_number_seq start 1001;

alter table leads add column if not exists booking_number text;
create unique index if not exists leads_booking_number_key on leads (booking_number);

-- Anon users can't read from leads (RLS), so the site asks this function for the next number
-- right before inserting the lead.
create or replace function next_booking_number()
returns text
language sql
security definer
set search_path = public
as $$ select 'JJ-' || nextval('booking_number_seq')::text $$;

grant execute on function next_booking_number() to anon, authenticated;
