-- Run in Supabase SQL Editor.
-- 1) Links each lead to the signed-in customer who made it (null for guests).
-- 2) SECURITY FIX: the old policy let ANY signed-in user read ALL leads.
--    Now customers can only read their own bookings. You still see everything in the
--    Supabase dashboard (it bypasses RLS).
alter table leads add column if not exists user_id uuid default auth.uid();
create index if not exists leads_user_id_idx on leads (user_id);

drop policy if exists "Auth users can read leads" on leads;
drop policy if exists "Customers can read own leads" on leads;

create policy "Customers can read own leads"
  on leads for select
  using (
    user_id = auth.uid()
    or lower(email) = lower(auth.jwt() ->> 'email')
  );
