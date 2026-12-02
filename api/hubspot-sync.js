const SUPABASE_URL = 'https://pfrwtxznrtohdlblhfbc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBmcnd0eHpucnRvaGRsYmxoZmJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2MzY2MTAsImV4cCI6MjA5MjIxMjYxMH0.wfPK2tIrS4o1R17VFNEnRrfEAcX_pdd81xgpO8aDpZc';

// Our booking status -> HubSpot default-pipeline deal stage
const STAGE = {
  new: 'appointmentscheduled',
  contacted: 'appointmentscheduled',
  booked: 'appointmentscheduled',
  completed: 'decisionmakerboughtin',
  invoiced: 'contractsent',
  paid: 'closedwon',
  lost: 'closedlost',
  cancelled: 'closedlost',
};

// Admin only: pushes a booking's current status (and amount) to its HubSpot deal.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const { leadId } = req.body || {};
  if (!token || !leadId) return res.status(400).json({ error: 'Bad request' });
  const h = { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  try {
    const adminRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/is_admin`, { method: 'POST', headers: h, body: '{}' });
    if (!adminRes.ok || (await adminRes.json()) !== true) return res.status(403).json({ error: 'Not allowed' });

    const r = await fetch(`${SUPABASE_URL}/rest/v1/leads?id=eq.${encodeURIComponent(leadId)}&select=*`, { headers: h });
    const b = (r.ok ? await r.json() : [])[0];
    if (!b) return res.status(404).json({ error: 'Booking not found' });
    if (!b.hubspot_deal_id) return res.status(200).json({ success: true, skipped: 'no HubSpot deal on this booking' });

    const stage = STAGE[b.status];
    if (!stage) return res.status(200).json({ success: true, skipped: 'no stage for status' });
    const properties = { dealstage: stage };
    if (b.final_price != null) properties.amount = String(b.final_price);
    if (b.status === 'paid') properties.closedate = new Date(b.paid_at || Date.now()).toISOString();

    const hs = await fetch(`https://api.hubapi.com/crm/v3/objects/deals/${encodeURIComponent(b.hubspot_deal_id)}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${process.env.HUBSPOT_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ properties }),
    });
    if (!hs.ok) return res.status(502).json({ error: 'HubSpot rejected the update' });
    return res.status(200).json({ success: true, stage });
  } catch (err) {
    console.error('hubspot-sync error:', err);
    return res.status(500).json({ error: 'Failed' });
  }
}
