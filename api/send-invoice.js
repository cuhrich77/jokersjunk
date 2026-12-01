const SUPABASE_URL = 'https://pfrwtxznrtohdlblhfbc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBmcnd0eHpucnRvaGRsYmxoZmJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2MzY2MTAsImV4cCI6MjA5MjIxMjYxMH0.wfPK2tIrS4o1R17VFNEnRrfEAcX_pdd81xgpO8aDpZc';
const esc = v => String(v || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Emails the customer an invoice or a receipt. Admin only: the caller's login must be in the site_admins table.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const { leadId, kind } = req.body || {};
  if (!token || !leadId || !['invoice', 'receipt'].includes(kind)) return res.status(400).json({ error: 'Bad request' });
  const h = { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  try {
    const adminRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/is_admin`, { method: 'POST', headers: h, body: '{}' });
    if (!adminRes.ok || (await adminRes.json()) !== true) return res.status(403).json({ error: 'Not allowed' });

    const r = await fetch(`${SUPABASE_URL}/rest/v1/leads?id=eq.${encodeURIComponent(leadId)}&select=*`, { headers: h });
    const b = (r.ok ? await r.json() : [])[0];
    if (!b || !b.email) return res.status(404).json({ error: 'Booking or customer email not found' });
    if (b.final_price == null) return res.status(400).json({ error: 'Set a final price first' });

    const num = esc(b.invoice_id || b.booking_number);
    const price = '$' + Number(b.final_price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const isReceipt = kind === 'receipt';
    const row = (l, v) => v ? `<tr><td style="padding:10px 0;border-bottom:1px solid #e8e8e8;font-weight:bold;color:#555;width:130px;">${l}</td><td style="padding:10px 0;border-bottom:1px solid #e8e8e8;">${esc(v)}</td></tr>` : '';

    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Jokers Junk Removal <hello@jokersjunk.com>',
        reply_to: 'hello@jokersjunk.com',
        to: [b.email],
        subject: `${isReceipt ? 'Receipt' : 'Invoice'} ${String(b.invoice_id || b.booking_number || '').replace(/[^\w-]/g, '')} from Jokers Junk Removal`,
        html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#333;">
          <div style="background:#2d7a3a;padding:24px;border-radius:12px 12px 0 0;text-align:center;"><h1 style="color:#fff;margin:0;font-size:24px;">${isReceipt ? 'Payment received' : 'Your invoice'}</h1><p style="color:#f0f9f2;margin:8px 0 0;">Jokers Junk Removal</p></div>
          <div style="background:#f9f9f9;padding:24px;border-radius:0 0 12px 12px;border:1px solid #e8e8e8;">
            <p style="margin-top:0;">Hi ${esc(b.first_name)}, ${isReceipt ? 'thanks, we received your payment.' : 'thanks for choosing us. Here is your invoice.'}</p>
            <table style="width:100%;border-collapse:collapse;">
              ${row(isReceipt ? 'Receipt #' : 'Invoice #', b.invoice_id || b.booking_number)}
              ${row('Booking #', b.booking_number)}
              ${row('Service', b.service_type)}
              ${row('Address', b.address)}
              ${row(isReceipt ? 'Amount paid' : 'Amount due', price)}
              ${isReceipt ? row('Paid with', b.payment_method) : ''}
            </table>
            ${isReceipt ? '' : '<p>We accept cash, card, Venmo, and Zelle. Questions? Reply to this email or call <a href="tel:9043341521" style="color:#2d7a3a;font-weight:bold;">(904) 334-1521</a>.</p>'}
            <p style="color:#999;font-size:12px;margin-bottom:0;">Jokers Junk Removal · Saint Augustine, FL</p>
          </div></div>`,
      }),
    });
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('send-invoice error:', err);
    return res.status(500).json({ error: 'Failed' });
  }
}
