import React, { useEffect, useState, useCallback } from 'react';
import { Navigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { supabase, checkIsAdmin, updateLead } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import { btnStyle, G, P, inputStyle } from '../components/AuthCard';
import AdminDashboard from '../components/AdminDashboard';

const STATUSES = ['new', 'contacted', 'booked', 'completed', 'invoiced', 'paid', 'lost', 'cancelled'];
const FILTERS = [['dash', '📊'], ['open', 'Open'], ['all', 'All'], ['invoiced', 'Unpaid'], ['paid', 'Paid']];
const OPEN = ['new', 'contacted', 'booked', 'completed'];
const METHODS = ['Cash', 'Card', 'Venmo', 'Zelle', 'Check'];

async function callApi(path, body) {
  const { data } = await supabase.auth.getSession();
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (data.session?.access_token || '') },
    body: JSON.stringify(body),
  });
  if (!res.ok) { const j = await res.json().catch(() => ({})); throw new Error(j.error || 'Request failed'); }
}

function Row({ b, reload }) {
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState(b.final_price ?? '');
  const [method, setMethod] = useState(b.payment_method || 'Cash');
  const [notes, setNotes] = useState(b.admin_notes || '');
  const [busy, setBusy] = useState(false);
  const invNo = b.invoice_id || (b.booking_number ? b.booking_number.replace(/^JJ-/, 'INV-') : '');
  const tel = String(b.phone || '').replace(/[^\d+]/g, '');

  const run = async fn => {
    setBusy(true);
    try { await fn(); await reload(); } catch (e) { toast.error(e.message || 'Something went wrong'); }
    setBusy(false);
  };
  const save = fields => async () => {
    const { error } = await updateLead(b.id, fields);
    if (error) throw new Error(error.message);
    toast.success('Saved');
    // Keep the HubSpot deal stage in step (best effort, never blocks)
    if ('status' in fields) callApi('/api/hubspot-sync', { leadId: b.id }).catch(() => {});
  };
  const needPrice = () => { if (price === '' || isNaN(Number(price))) throw new Error('Enter the final price first'); };

  const invoice = () => run(async () => {
    needPrice();
    await save({ final_price: Number(price), status: 'invoiced', invoice_id: invNo, invoice_sent_at: new Date().toISOString(), admin_notes: notes })();
    if (b.email) { await callApi('/api/send-invoice', { leadId: b.id, kind: 'invoice' }); toast.success('Invoice emailed'); }
    else toast('No customer email on file, so nothing was emailed.');
  });
  const text = kind => run(async () => {
    await callApi('/api/send-sms', { leadId: b.id, kind });
    toast.success(kind === 'onmyway' ? 'Texted: on the way' : 'Reminder texted');
  });
  const paid = () => run(async () => {
    needPrice();
    await save({ final_price: Number(price), status: 'paid', paid_at: new Date().toISOString(), payment_method: method, invoice_id: invNo, admin_notes: notes })();
    if (b.email) { await callApi('/api/send-invoice', { leadId: b.id, kind: 'receipt' }); toast.success('Receipt emailed'); }
  });

  const lbl = { fontSize: '.75rem', fontWeight: 700, color: '#888', margin: '10px 0 4px' };
  const chip = b.status === 'paid' ? G : b.status === 'invoiced' ? P : '#555';
  return (
    <div style={{ border: '2px solid #e8e8e8', borderRadius: 12, marginBottom: 10, background: '#fff' }}>
      <div onClick={() => setOpen(!open)} style={{ padding: 14, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <strong style={{ color: G }}>{b.booking_number || '—'}</strong> <span style={{ color: '#333' }}>{b.first_name} {b.last_name}</span>
          <div style={{ fontSize: '.82rem', color: '#777' }}>{b.service_type} · {b.scheduled_for}{Array.isArray(b.photo_urls) && b.photo_urls.length > 0 ? ` · 📷 ${b.photo_urls.length}` : ''}</div>
        </div>
        <div style={{ textAlign: 'right', fontSize: '.8rem', fontWeight: 700, color: chip }}>
          {b.status}{b.final_price != null ? <div>${Number(b.final_price).toFixed(2)}</div> : null}
        </div>
      </div>
      {open && (
        <div style={{ padding: '0 14px 14px', borderTop: '1px solid #eee' }}>
          <div style={{ fontSize: '.9rem', color: '#444', margin: '10px 0' }}>
            <a href={'tel:' + tel} style={{ color: G, fontWeight: 700 }}>{b.phone}</a> · {b.email || 'no email'}<br />📍 {b.address}<br />
            {b.estimate_summary && <>💰 {b.estimate_summary}<br /></>}{b.message && <>📝 {b.message}</>}
          </div>
          {Array.isArray(b.photo_urls) && b.photo_urls.length > 0 && (
            <>
              <div style={lbl}>PHOTOS ({b.photo_urls.length})</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                {b.photo_urls.map((u, i) => (
                  <a key={i} href={u} target="_blank" rel="noreferrer">
                    <img src={u} alt={`Customer photo ${i + 1}`} loading="lazy"
                      style={{ width: 88, height: 88, objectFit: 'cover', borderRadius: 8, border: '2px solid #e8e8e8', display: 'block' }} />
                  </a>
                ))}
              </div>
            </>
          )}
          <div style={{ display: 'flex', gap: 8, margin: '4px 0 8px' }}>
            <button disabled={busy || !tel} onClick={() => text('onmyway')} style={{ ...btnStyle, marginTop: 0, background: '#fff', color: G, border: '2px solid ' + G, fontSize: '.8rem', padding: '9px 0' }}>💬 Text: on my way</button>
            <button disabled={busy || !tel} onClick={() => text('reminder')} style={{ ...btnStyle, marginTop: 0, background: '#fff', color: P, border: '2px solid ' + P, fontSize: '.8rem', padding: '9px 0' }}>⏰ Text reminder</button>
          </div>
          <div style={lbl}>STATUS</div>
          <select value={b.status} disabled={busy} onChange={e => run(save({ status: e.target.value }))} style={inputStyle}>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <div style={lbl}>FINAL PRICE ($)</div>
          <input type="number" inputMode="decimal" value={price} onChange={e => setPrice(e.target.value)} style={inputStyle} />
          <div style={lbl}>PAID WITH</div>
          <select value={method} onChange={e => setMethod(e.target.value)} style={inputStyle}>{METHODS.map(m => <option key={m}>{m}</option>)}</select>
          <div style={lbl}>PRIVATE NOTES</div>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} style={{ ...inputStyle, fontFamily: 'inherit' }} />
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button disabled={busy} onClick={invoice} style={{ ...btnStyle, marginTop: 0, background: P, fontSize: '.85rem', padding: '11px 0' }}>Email invoice</button>
            <button disabled={busy} onClick={paid} style={{ ...btnStyle, marginTop: 0, fontSize: '.85rem', padding: '11px 0' }}>Mark paid + receipt</button>
          </div>
          <button disabled={busy} onClick={() => run(save({ final_price: price === '' ? null : Number(price), admin_notes: notes }))}
            style={{ ...btnStyle, background: '#fff', color: '#555', border: '2px solid #e8e8e8', fontSize: '.85rem', padding: '10px 0' }}>Save price & notes only</button>
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const { user, loading } = useAuth();
  const [isAdmin, setIsAdmin] = useState(null);
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState('dash');

  const load = useCallback(async () => {
    const { data } = await supabase.from('leads').select('*').order('created_at', { ascending: false }).limit(1000);
    setRows(data || []);
  }, []);

  useEffect(() => {
    if (!user) return;
    checkIsAdmin().then(ok => { setIsAdmin(ok); if (ok) load(); });
  }, [user, load]);

  if (loading) return <div style={{ padding: '200px 16px' }}>Loading...</div>;
  if (!user) return <Navigate to="/signin" replace state={{ from: '/admin' }} />;
  if (isAdmin === null) return <div style={{ padding: '200px 16px', textAlign: 'center' }}>Checking access...</div>;
  if (!isAdmin) return <Navigate to="/account" replace />;

  const shown = rows.filter(r => filter === 'all' ? true : filter === 'open' ? OPEN.includes(r.status) : r.status === filter);
  return (
    <section style={{ minHeight: '80vh', padding: '180px 16px 60px', background: '#f4f8f4' }}>
      <div style={{ maxWidth: 680, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <h1 style={{ margin: '0 0 12px' }}>Admin</h1>
          <Link to="/account" style={{ color: G, fontWeight: 700 }}>My account</Link>
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {FILTERS.map(([k, l]) => (
            <button key={k} onClick={() => setFilter(k)} style={{ flex: 1, padding: '10px 0', border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer', background: filter === k ? G : '#e8efe8', color: filter === k ? '#fff' : '#555' }}>{l}</button>
          ))}
        </div>
        {filter === 'dash' && <AdminDashboard rows={rows} />}
        {filter !== 'dash' && shown.length === 0 && <p style={{ color: '#888', textAlign: 'center' }}>Nothing here.</p>}
        {filter !== 'dash' && shown.map(b => <Row key={b.id} b={b} reload={load} />)}
      </div>
    </section>
  );
}
