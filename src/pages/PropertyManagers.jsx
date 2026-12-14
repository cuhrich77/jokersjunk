import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { saveLead } from '../lib/supabase';
import { track } from '../components/Analytics';
import { btnStyle, G, P, inputStyle } from '../components/AuthCard';

const PERKS = [
  { icon: '⚡', title: 'Fast turnarounds', text: 'Same-day or next-day pickups when we have room, so a unit is ready for the next tenant or showing.' },
  { icon: '💵', title: 'Upfront pricing', text: 'You know the price before we load. No surprise fees on the invoice.' },
  { icon: '🧾', title: 'Clean paperwork', text: 'Itemized invoice and receipt emailed after every job, easy to hand to owners or your bookkeeper.' },
  { icon: '📸', title: 'Photo documentation', text: 'Need before and after pictures for an owner or file? Just ask when you book.' },
  { icon: '📞', title: 'One number to call', text: 'Locally owned. Call or text (904) 334-1521 and talk to the person who runs the crew.' },
  { icon: '♻️', title: 'We donate & recycle', text: 'Usable items go to donation and recyclables are sorted out, not all dumped.' },
];
const USES = ['Tenant move-outs & turnovers', 'Evictions & abandoned property', 'Estate & pre-listing cleanouts', 'Foreclosure / REO cleanouts', 'Renovation debris', 'Yard & exterior cleanup'];
const COUNTS = ['1–5', '6–20', '21–50', '50+'];

const lbl = { display: 'block', fontSize: '.82rem', fontWeight: 600, margin: '14px 0 6px', color: '#444' };

export default function PropertyManagers() {
  const [f, setF] = useState({ name: '', company: '', phone: '', email: '', properties: '', notes: '', website: '' });
  const [needs, setNeeds] = useState([]);
  const [busy, setBusy] = useState(false);
  // '' = form showing, 'sent' = emailed to the owner, 'saved' = saved to the leads list but the email failed
  const [done, setDone] = useState('');
  const [err, setErr] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const toggle = u => setNeeds(n => (n.includes(u) ? n.filter(x => x !== u) : [...n, u]));

  const submit = async e => {
    e.preventDefault();
    if (!f.name.trim() || !f.company.trim() || !f.phone.trim()) { setErr('Please fill in your name, company and phone.'); return; }
    if (f.phone.replace(/\D/g, '').length < 10) { setErr('Please enter a phone number with area code, like (904) 555-0100.'); return; }
    setBusy(true); setErr('');

    // 1) Save to the leads list. saveLead returns { error } instead of throwing.
    let saved = false;
    if (!f.website) {
      try {
        const [first, ...rest] = f.name.trim().split(/\s+/);
        const details = `Company: ${f.company} | Properties: ${f.properties || 'n/a'} | Needs: ${needs.join(', ') || 'n/a'}${f.notes ? ' | Notes: ' + f.notes : ''}`;
        const { error } = await saveLead({
          firstName: first, lastName: rest.join(' '), phone: f.phone, email: f.email,
          serviceType: 'Property Manager Account', customerType: 'commercial', message: details,
        });
        saved = !error;
      } catch (e2) { console.error('PM lead save failed:', e2); }
    }

    // 2) Email the owner. Sent even if the save failed, so the request still gets through.
    let emailed = false;
    try {
      const res = await fetch('/api/pm-apply', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, needs: needs.join(', ') }),
      });
      emailed = res.ok;
    } catch (e2) { console.error('PM apply email failed:', e2); }

    if (emailed || saved) track('generate_lead', { lead_type: 'property_manager' });
    if (emailed) setDone('sent');
    // Saved but no email: don't offer the form again (a resend would add a duplicate lead), ask them to call.
    else if (saved) setDone('saved');
    else setErr("We couldn't send your request just now. Please try again, or call or text us at (904) 334-1521.");
    setBusy(false);
  };

  return (
    <>
      <div className="inner-hero pm-hero">
        <div className="tag">Property Managers & Realtors</div>
        <h1>Cleanouts That Keep Your <span>Units Turning</span></h1>
        <p>One reliable crew for move-outs, evictions, estate cleanouts and listing prep across St. Johns County and Northeast Florida.</p>
        <div style={{ marginTop: 24 }}><a href="#apply" className="btn btn-primary">Get set up with us</a></div>
      </div>

      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div className="tag">Why Managers Use Us</div>
            <h2 className="section-title">Built for repeat jobs</h2>
          </div>
          <div className="pm-perks">
            {PERKS.map(p => (
              <div key={p.title} style={{ border: '1.5px solid #e8e8e8', borderRadius: 16, padding: 26, background: '#fff' }}>
                <div style={{ fontSize: '2rem', marginBottom: 10 }}>{p.icon}</div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: 8 }}>{p.title}</h3>
                <p style={{ color: '#555', fontSize: '.92rem', lineHeight: 1.6, margin: 0 }}>{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-light">
        <div className="container" style={{ maxWidth: 720 }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div className="tag">Jobs We Handle</div>
            <h2 className="section-title">What property pros send us</h2>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            {USES.map(u => <span key={u} style={{ background: '#fff', border: '1.5px solid #e1d1e7', color: P, fontWeight: 600, padding: '10px 16px', borderRadius: 30, fontSize: '.9rem' }}>{u}</span>)}
          </div>
        </div>
      </section>

      <section className="section pm-apply" id="apply">
        <div className="container" style={{ maxWidth: 560 }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div className="tag">Get Started</div>
            <h2 className="section-title">Tell us about your properties</h2>
            <p className="section-sub" style={{ margin: '0 auto' }}>We'll call you within one business day to talk through what you need. Just need a one-off pickup? <Link to="/contact" style={{ color: G, fontWeight: 600 }}>Get a regular quote</Link>.</p>
          </div>

          {done === 'sent' ? (
            <div style={{ textAlign: 'center', background: '#f0f9f2', border: '1.5px solid rgba(45,122,58,.25)', borderRadius: 20, padding: 36 }}>
              <div style={{ fontSize: '3rem' }}>🤝</div>
              <h3 style={{ color: G, fontSize: '1.6rem', margin: '10px 0' }}>Thanks, we got it!</h3>
              <p style={{ color: '#555', lineHeight: 1.7 }}>We'll call you within one business day. Need something sooner? Call or text <a href="tel:9043341521" style={{ color: G, fontWeight: 700 }}>(904) 334-1521</a>.</p>
            </div>
          ) : done === 'saved' ? (
            <div role="alert" style={{ textAlign: 'center', background: '#fff8eb', border: '1.5px solid #f2c46d', borderRadius: 20, padding: 36 }}>
              <div style={{ fontSize: '3rem' }}>📞</div>
              <h3 style={{ color: '#8a5a00', fontSize: '1.6rem', margin: '10px 0' }}>Almost there, please give us a call</h3>
              <p style={{ color: '#555', lineHeight: 1.7 }}>We saved your request, but our alert to the team didn't go through, so we might not see it right away. Please call or text <a href="tel:9043341521" style={{ color: G, fontWeight: 700 }}>(904) 334-1521</a> or email <a href="mailto:hello@jokersjunk.com" style={{ color: G, fontWeight: 700 }}>hello@jokersjunk.com</a> and we'll get you set up.</p>
            </div>
          ) : (
            <form onSubmit={submit} style={{ background: '#fff', border: '1.5px solid #e8e8e8', borderRadius: 20, padding: 28, boxShadow: '0 8px 30px rgba(0,0,0,.06)' }}>
              <label htmlFor="pm-name" style={{ ...lbl, marginTop: 0 }}>Your name *</label>
              <input id="pm-name" value={f.name} onChange={set('name')} autoComplete="name" style={inputStyle} required />
              <label htmlFor="pm-company" style={lbl}>Company / brokerage *</label>
              <input id="pm-company" value={f.company} onChange={set('company')} autoComplete="organization" style={inputStyle} required />
              <label htmlFor="pm-phone" style={lbl}>Phone *</label>
              <input id="pm-phone" type="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="(904) 555-0100" inputMode="tel" style={inputStyle} required />
              <label htmlFor="pm-email" style={lbl}>Email</label>
              <input id="pm-email" type="email" value={f.email} onChange={set('email')} autoComplete="email" style={inputStyle} />
              <label style={lbl}>How many properties or units do you manage?</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {COUNTS.map(c => (
                  <button key={c} type="button" onClick={() => setF({ ...f, properties: c })} style={{ padding: '9px 16px', borderRadius: 20, cursor: 'pointer', fontWeight: 600, border: '2px solid ' + (f.properties === c ? G : '#e8e8e8'), background: f.properties === c ? '#f0f9f2' : '#fff', color: f.properties === c ? G : '#555' }}>{c}</button>
                ))}
              </div>
              <label style={lbl}>What do you usually need? (pick any)</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {USES.map(u => (
                  <button key={u} type="button" onClick={() => toggle(u)} style={{ padding: '8px 12px', borderRadius: 20, cursor: 'pointer', fontSize: '.82rem', fontWeight: 600, border: '2px solid ' + (needs.includes(u) ? P : '#e8e8e8'), background: needs.includes(u) ? '#f9f0fb' : '#fff', color: needs.includes(u) ? P : '#555' }}>{u}</button>
                ))}
              </div>
              <label htmlFor="pm-notes" style={lbl}>Anything else we should know?</label>
              <textarea id="pm-notes" value={f.notes} onChange={set('notes')} rows={3} style={{ ...inputStyle, fontFamily: 'inherit' }} />
              {/* honeypot: hidden from people, bots fill it in */}
              <input tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} aria-hidden="true" style={{ position: 'absolute', left: '-9999px', height: 0, width: 0, opacity: 0 }} />
              {err && <div role="alert" style={{ color: '#dc2626', fontWeight: 600, fontSize: '.88rem', marginTop: 12 }}>{err}</div>}
              <button type="submit" disabled={busy} style={{ ...btnStyle, marginTop: 20 }}>{busy ? 'Sending…' : '🤝 Send my request'}</button>
              <p style={{ textAlign: 'center', fontSize: '.76rem', color: '#aaa', margin: '10px 0 0' }}>No commitment · We'll only use this to contact you about your request</p>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
