const esc = v => String(v || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Property manager / realtor application: emails the owner, and a short confirmation to the applicant.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { name, company, phone, email, properties, needs, notes, website } = req.body || {};
  if (website) return res.status(200).json({ success: true }); // honeypot: bots fill this in
  if (!name || !company || !phone) return res.status(400).json({ error: 'Missing fields' });

  if (String(phone).replace(/\D/g, '').length < 10) return res.status(400).json({ error: 'Invalid phone' });

  const key = process.env.RESEND_API_KEY;
  // fetch() doesn't throw on 4xx/5xx, so check Resend's answer and throw if it turned the email down.
  const send = async body => {
    if (!key) throw new Error('RESEND_API_KEY is not set');
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'Jokers Junk Removal <hello@jokersjunk.com>', ...body }),
    });
    if (!r.ok) {
      const detail = await r.text().catch(() => '');
      throw new Error(`Resend ${r.status}: ${detail.slice(0, 300)}`);
    }
    return r;
  };
  const tel = String(phone).replace(/[^\d+]/g, '');
  const row = (l, v) => `<tr><td style="padding:10px 0;border-bottom:1px solid #e8e8e8;font-weight:bold;color:#555;width:150px;">${l}</td><td style="padding:10px 0;border-bottom:1px solid #e8e8e8;">${esc(v || '—')}</td></tr>`;

  try {
    await send({
      to: ['cuhrich77@gmail.com'],
      reply_to: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '')) ? email : undefined,
      subject: `🏢 New property manager application — ${String(company).slice(0, 60).replace(/[\r\n]/g, ' ')}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
        <div style="background:#7b2d8b;padding:24px;border-radius:12px 12px 0 0;text-align:center;"><h1 style="color:#fff;margin:0;font-size:22px;">🏢 Property Manager Application</h1></div>
        <div style="background:#f9f9f9;padding:24px;border-radius:0 0 12px 12px;border:1px solid #e8e8e8;">
          <table style="width:100%;border-collapse:collapse;">
            ${row('Company', company)}${row('Contact', name)}
            <tr><td style="padding:10px 0;border-bottom:1px solid #e8e8e8;font-weight:bold;color:#555;">Phone</td><td style="padding:10px 0;border-bottom:1px solid #e8e8e8;"><a href="tel:${tel}" style="color:#2d7a3a;font-weight:bold;">${esc(phone)}</a></td></tr>
            ${row('Email', email)}${row('Properties managed', properties)}${row('Typical needs', needs)}${row('Notes', notes)}
          </table>
          <div style="margin-top:20px;text-align:center;"><a href="tel:${tel}" style="background:#2d7a3a;color:#fff;padding:14px 32px;border-radius:50px;text-decoration:none;font-weight:bold;">📞 Call ${esc(name)}</a></div>
        </div></div>`,
    });

    const cust = String(email || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cust)) {
      try {
        await send({
          to: [cust],
          reply_to: 'hello@jokersjunk.com',
          subject: 'We got your property manager request — Jokers Junk Removal',
          html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#333;">
            <div style="background:#2d7a3a;padding:24px;border-radius:12px 12px 0 0;text-align:center;"><h1 style="color:#fff;margin:0;font-size:24px;">Thanks, ${esc(String(name).split(' ')[0])}!</h1><p style="color:#f0f9f2;margin:8px 0 0;">Jokers Junk Removal</p></div>
            <div style="background:#f9f9f9;padding:24px;border-radius:0 0 12px 12px;border:1px solid #e8e8e8;">
              <p style="margin-top:0;">We received the request for <strong>${esc(company)}</strong>. We'll call you within one business day to talk through your properties and what you need.</p>
              <p>Need something sooner? Call or text <a href="tel:9043341521" style="color:#2d7a3a;font-weight:bold;">(904) 334-1521</a>.</p>
            </div></div>`,
        });
      } catch (e) { console.error('pm-apply confirm failed:', e); }
    }
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('pm-apply error:', err);
    return res.status(500).json({ error: 'Failed' });
  }
}
