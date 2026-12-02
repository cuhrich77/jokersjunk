-- Run in Supabase SQL Editor. Lets the admin page keep the HubSpot deal in step with each booking.
alter table leads add column if not exists hubspot_contact_id text;
alter table leads add column if not exists hubspot_deal_id text;
