-- Run in Supabase SQL Editor.
-- Adds invoice fields, an site_admins list, and admin-only read/update access to all leads.

alter table leads add column if not exists final_price numeric;
alter table leads add column if not exists invoice_id text;
alter table leads add column if not exists invoice_sent_at timestamptz;
alter table leads add column if not exists payment_method text;
alter table leads add column if not exists paid_at timestamptz;
alter table leads add column if not exists admin_notes text;

alter table leads drop constraint if exists leads_status_check;
alter table leads add constraint leads_status_check
  check (status in ('new','contacted','booked','completed','invoiced','paid','lost','cancelled'));

-- Who counts as an admin (matched by the email on their login)
create table if not exists site_admins (email text primary key);
alter table site_admins enable row level security;
drop policy if exists "Site admins can see their own row" on site_admins;
create policy "Site admins can see their own row" on site_admins for select
  using (lower(email) = lower(auth.jwt() ->> 'email'));

create or replace function is_admin() returns boolean
language sql security definer set search_path = public stable
as $$ select exists (select 1 from site_admins where lower(email) = lower(auth.jwt() ->> 'email')) $$;
grant execute on function is_admin() to anon, authenticated;

drop policy if exists "Site admins read all leads" on leads;
create policy "Site admins read all leads" on leads for select using (is_admin());
drop policy if exists "Site admins update leads" on leads;
create policy "Site admins update leads" on leads for update using (is_admin()) with check (is_admin());

-- >>> REPLACE with the email you sign in to the website with, then run:
-- insert into site_admins (email) values ('your-login-email@example.com');
