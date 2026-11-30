import React, { useEffect, useState } from 'react';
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
      {b.final_price != null && <div style={{ fontSize: '.9rem', color: '#555', marginTop: 2 }}>🧾 Final price {money(b.final_price)}</div>}
      {photos > 0 && <div style={{ fontSize: '.85rem', color: '#777', marginTop: 2 }}>📷 {photos} photo{photos > 1 ? 's' : ''} sent</div>}
      <div style={{ fontSize: '.78rem', color: '#aaa', marginTop: 6 }}>Booked {new Date(b.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
      <button onClick={() => onRebook(b)} style={{ ...btnStyle, marginTop: 10, padding: '10px 0', background: '#fff', color: G, border: '2px solid ' + G, fontSize: '.9rem' }}>
        🔁 Book again
      </button>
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
