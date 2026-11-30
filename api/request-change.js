const SUPABASE_URL = 'https://pfrwtxznrtohdlblhfbc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBmcnd0eHpucnRvaGRsYmxoZmJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2MzY2MTAsImV4cCI6MjA5MjIxMjYxMH0.wfPK2tIrS4o1R17VFNEnRrfEAcX_pdd81xgpO8aDpZc';

const esc = v => String(v || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function sendEmail(apiKey, payload) {
  return fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: 'Jokers Junk Removal <hello@jokersjunk.com>', ...payload }),
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const { leadId, kind, note } = req.body || {};
  if (!token || !leadId || !['reschedule', 'cancel'].includes(kind)) return res.status(400).json({ error: 'Bad request' });

  try {
    // Look the booking up AS the customer. Row-level security only returns it if it's theirs.
    const r = await fetch(`${SUPABASE_URL}/rest/v1/leads?id=eq.${encodeURIComponent(leadId)}&select=*`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
    });
    const rows = r.ok ? await r.json() : [];
    const b = rows[0];
    if (!b) return res.status(404).json({ error: 'Booking not found' });

    const apiKey = process.env.RESEND_API_KEY;
    const bNo = esc(b.booking_number || 'Booking');
    const label = kind === 'cancel' ? 'Cancel' : 'Reschedule';
    const tel = String(b.phone || '').replace(/[^\d+]/g, '');

    await sendEmail(apiKey, {
      to: ['cuhrich77@gmail.com'],
      subject: `${kind === 'cancel' ? '❌' : '📅'} ${label} request ${String(b.booking_number || '').replace(/[^\w-]/g, '')}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
        <h2 style="color:#7b2d8b;margin-top:0;">${label} request — ${bNo}</h2>
        <p><strong>${esc(b.first_name)} ${esc(b.last_name)}</strong> · <a href="tel:${tel}">${esc(b.phone)}</a> · ${esc(b.email)}</p>
        <p>Service: ${esc(b.service_type)}<br>Currently: ${esc(b.scheduled_for)}<br>Address: ${esc(b.address)}</p>
        <p style="background:#f4f8f4;padding:12px;border-radius:8px;"><strong>Customer note:</strong><br>${esc(note) || 'None'}</p>
        <p style="color:#999;font-size:12px;">Nothing has been changed automatically. Reach out to confirm.</p></div>`,
    });

    const custEmail = String(b.email || '').trim();
    if (custEmail) {
      await sendEmail(apiKey, {
        to: [custEmail],
        reply_to: 'hello@jokersjunk.com',
        subject: `We got your ${kind} request (${String(b.booking_number || '').replace(/[^\w-]/g, '')})`,
        html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#333;">
          <h2 style="color:#2d7a3a;margin-top:0;">We got your request</h2>
          <p>Hi ${esc(b.first_name)}, we received your request to <strong>${kind}</strong> booking <strong>${bNo}</strong>. We'll reach out shortly to confirm. Nothing is changed until we do.</p>
          <p>Need it sooner? Call or text <a href="tel:9043341521" style="color:#2d7a3a;font-weight:bold;">(904) 334-1521</a>.</p></div>`,
      });
    }
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('request-change error:', err);
    return res.status(500).json({ error: 'Failed' });
  }
}
