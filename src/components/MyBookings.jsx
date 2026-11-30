import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import { btnStyle, G, P } from './AuthCard';

const STATUS = {
  new:       { label: 'Received',   bg: '#fff4d6', fg: '#8a6100', active: true },
  contacted: { label: 'In touch',   bg: '#e6f0ff', fg: '#1d4ed8', active: true },
  booked:    { label: 'Scheduled',  bg: '#e6f4ea', fg: G,         active: true },
  completed: { label: 'Completed',  bg: '#eee',    fg: '#555',    active: false },
  invoiced:  { label: 'Invoiced',   bg: '#f3e8f7', fg: P,         active: false },
  paid:      { label: 'Paid',       bg: '#e6f4ea', fg: G,         active: false },
  lost:      { label: 'Closed',     bg: '#eee',    fg: '#777',    active: false },
};
const statusOf = s => STATUS[s] || { label: s ? s[0].toUpperCase() + s.slice(1) : 'Received', bg: '#eee', fg: '#555', active: false };

function ChangeRequest({ b }) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState('reschedule');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const send = async () => {
    setBusy(true);
    try {
      const { data } = await supabase.auth.getSession();
      const res = await fetch('/api/request-change', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (data.session?.access_token || '') },
        body: JSON.stringify({ leadId: b.id, kind, note }),
      });
      if (!res.ok) throw new Error('failed');
      setSent(true);
      toast.success('Request sent. We will be in touch!');
    } catch (e) {
      toast.error('Could not send. Please call (904) 334-1521');
    }
    setBusy(false);
  };

  if (sent) return <div style={{ marginTop: 10, fontSize: '.85rem', color: G, fontWeight: 600 }}>✓ Request sent. We'll confirm with you shortly.</div>;
  if (!open) return <button onClick={() => setOpen(true)} style={{ background: 'none', border: 'none', color: P, fontWeight: 700, fontSize: '.85rem', cursor: 'pointer', padding: '10px 0 0' }}>Need to change this booking?</button>;
  const pill = on => ({ flex: 1, padding: '8px 0', borderRadius: 8, border: '2px solid ' + (on ? P : '#e8e8e8'), background: on ? '#f3e8f7' : '#fff', color: on ? P : '#666', fontWeight: 700, fontSize: '.85rem', cursor: 'pointer' });
  return (
    <div style={{ marginTop: 10, padding: 12, background: '#f9f9f9', borderRadius: 10 }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        <button onClick={() => setKind('reschedule')} style={pill(kind === 'reschedule')}>Reschedule</button>
        <button onClick={() => setKind('cancel')} style={pill(kind === 'cancel')}>Cancel</button>
      </div>
      <textarea value={note} onChange={e => setNote(e.target.value)} maxLength={500} rows={2}
        placeholder={kind === 'cancel' ? 'Anything we should know? (optional)' : 'What day and time works better?'}
        style={{ width: '100%', boxSizing: 'border-box', padding: 10, border: '2px solid #e8e8e8', borderRadius: 8, fontSize: '16px', fontFamily: 'inherit' }} />
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button onClick={() => setOpen(false)} style={{ ...pill(false), flex: 'none', padding: '8px 16px' }}>Back</button>
        <button onClick={send} disabled={busy} style={{ ...btnStyle, marginTop: 0, padding: '9px 0', fontSize: '.9rem', opacity: busy ? 0.6 : 1 }}>{busy ? 'Sending...' : 'Send request'}</button>
      </div>
    </div>
  );
}

function Card({ b, onRebook }) {
  const st = statusOf(b.status);
  const photos = Array.isArray(b.photo_urls) ? b.photo_urls.length : 0;
  const money = n => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
  const est = b.estimate_low && b.estimate_high ? money(b.estimate_low) + ' – ' + money(b.estimate_high) : null;
  return (
    <div style={{ border: '2px solid #e8e8e8', borderRadius: 14, padding: 16, marginBottom: 12, background: '#fff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <strong style={{ color: G, letterSpacing: 1 }}>{b.booking_number || 'Booking'}</strong>
        <span style={{ background: st.bg, color: st.fg, fontSize: '.75rem', fontWeight: 700, padding: '4px 10px', borderRadius: 20 }}>{st.label}</span>
      </div>
      <div style={{ fontWeight: 600, color: '#333' }}>{b.service_type || 'Junk removal'}</div>
      {b.scheduled_for && <div style={{ fontSize: '.9rem', color: '#555', marginTop: 2 }}>📅 {b.scheduled_for}</div>}
      {b.address && <div style={{ fontSize: '.9rem', color: '#555', marginTop: 2 }}>📍 {b.address}</div>}
      {est && <div style={{ fontSize: '.9rem', color: '#555', marginTop: 2 }}>💰 Online estimate {est}</div>}
      {b.final_price != null && <div style={{ fontSize: '.9rem', color: '#555', marginTop: 2 }}>🧾 {b.status === 'paid' ? 'Paid ' : b.status === 'invoiced' ? 'Amount due ' : 'Final price '}{money(b.final_price)}{b.invoice_id ? ' · ' + b.invoice_id : ''}</div>}
      {photos > 0 && <div style={{ fontSize: '.85rem', color: '#777', marginTop: 2 }}>📷 {photos} photo{photos > 1 ? 's' : ''} sent</div>}
      <div style={{ fontSize: '.78rem', color: '#aaa', marginTop: 6 }}>Booked {new Date(b.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
      <button onClick={() => onRebook(b)} style={{ ...btnStyle, marginTop: 10, padding: '10px 0', background: '#fff', color: G, border: '2px solid ' + G, fontSize: '.9rem' }}>
        🔁 Book again
      </button>
      {st.active && <ChangeRequest b={b} />}
    </div>
  );
}

export default function MyBookings({ onRebook, onBook }) {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let alive = true;
    supabase.from('leads').select('*').order('created_at', { ascending: false }).limit(50)
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) { console.error(error); setErr(true); setRows([]); } else setRows(data || []);
      });
    return () => { alive = false; };
  }, []);

  if (rows === null) return <p style={{ textAlign: 'center', color: '#888' }}>Loading your bookings...</p>;
  if (err) return <p style={{ textAlign: 'center', color: '#888' }}>We couldn't load your bookings right now. Call us at (904) 334-1521 and we'll look it up.</p>;

  if (!rows.length) {
    return (
      <div style={{ textAlign: 'center', padding: '16px 0' }}>
        <div style={{ fontSize: '2.5rem' }}>📦</div>
        <p style={{ color: '#666' }}>No bookings yet. Your pickups will show up here.</p>
        <button onClick={onBook} style={btnStyle}>Book a Pickup</button>
      </div>
    );
  }

  const active = rows.filter(r => statusOf(r.status).active);
  const past = rows.filter(r => !statusOf(r.status).active);
  const h = { fontSize: '.8rem', fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: 1, margin: '8px 0 10px' };
  return (
    <div>
      {active.length > 0 && <><div style={h}>Upcoming</div>{active.map(b => <Card key={b.id} b={b} onRebook={onRebook} />)}</>}
      {past.length > 0 && <><div style={h}>Past</div>{past.map(b => <Card key={b.id} b={b} onRebook={onRebook} />)}</>}
    </div>
  );
}
