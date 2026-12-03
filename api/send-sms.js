const SUPABASE_URL = 'https://pfrwtxznrtohdlblhfbc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBmcnd0eHpucnRvaGRsYmxoZmJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2MzY2MTAsImV4cCI6MjA5MjIxMjYxMH0.wfPK2tIrS4o1R17VFNEnRrfEAcX_pdd81xgpO8aDpZc';

// US numbers only -> E.164
function toE164(raw) {
  const d = String(raw || '').replace(/\D/g, '');
  if (d.length === 10) return '+1' + d;
  if (d.length === 11 && d[0] === '1') return '+' + d;
  return null;
}

// Admin only: texts a customer "on my way" or a pickup reminder via Twilio.
// Needs env: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_MESSAGING_SERVICE_SID or TWILIO_FROM.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const { leadId, kind } = req.body || {};
  if (!token || !leadId || !['onmyway', 'reminder'].includes(kind)) return res.status(400).json({ error: 'Bad request' });

  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: auth, TWILIO_MESSAGING_SERVICE_SID: svc, TWILIO_FROM: from } = process.env;
  if (!sid || !auth || !(svc || from)) return res.status(503).json({ error: 'Texting is not set up yet (Twilio keys missing)' });

  const h = { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  try {
    const adminRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/is_admin`, { method: 'POST', headers: h, body: '{}' });
    if (!adminRes.ok || (await adminRes.json()) !== true) return res.status(403).json({ error: 'Not allowed' });

    const r = await fetch(`${SUPABASE_URL}/rest/v1/leads?id=eq.${encodeURIComponent(leadId)}&select=*`, { headers: h });
    const b = (r.ok ? await r.json() : [])[0];
    if (!b) return res.status(404).json({ error: 'Booking not found' });
    const to = toE164(b.phone);
    if (!to) return res.status(400).json({ error: 'No valid US phone number on this booking' });

    const name = String(b.first_name || '').trim() || 'there';
    const body = kind === 'onmyway'
      ? `Jokers Junk Removal: Hi ${name}, your crew is on the way! Booking ${b.booking_number || ''}. Questions? Call (904) 334-1521. Reply STOP to opt out.`
      : `Jokers Junk Removal: Hi ${name}, reminder of your pickup: ${b.scheduled_for || 'soon'}. Booking ${b.booking_number || ''}. Need to change it? Call (904) 334-1521. Reply STOP to opt out.`;

    const form = new URLSearchParams({ To: to, Body: body.replace(/\s+/g, ' ') });
    if (svc) form.set('MessagingServiceSid', svc); else form.set('From', from);
    const tw = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: { Authorization: 'Basic ' + Buffer.from(`${sid}:${auth}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
    });
    if (!tw.ok) {
      const j = await tw.json().catch(() => ({}));
      console.error('Twilio error:', j);
      return res.status(502).json({ error: j.message || 'Twilio rejected the text' });
    }
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('send-sms error:', err);
    return res.status(500).json({ error: 'Failed' });
  }
}
