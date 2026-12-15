import React, { useMemo } from 'react';
import { G, P } from './AuthCard';
import { prettySource } from '../lib/leadSource';

const money = n => '$' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
const monthKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
const paidDate = r => new Date(r.paid_at || r.created_at);

function Stat({ label, value, sub, color }) {
  return (
    <div style={{ flex: '1 1 140px', background: '#fff', border: '2px solid #e8e8e8', borderRadius: 12, padding: 14 }}>
      <div style={{ fontSize: '.72rem', fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
      <div style={{ fontSize: '1.6rem', fontWeight: 800, color: color || '#222', marginTop: 4 }}>{value}</div>
      {sub && <div style={{ fontSize: '.78rem', color: '#999', marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function Bars({ items, color, fmt = money, labelW = 92 }) {
  const max = Math.max(1, ...items.map(i => i.value));
  return (
    <div>
      {items.map(i => (
        <div key={i.label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: '.85rem' }}>
          <div style={{ width: labelW, color: '#555', flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{i.label}</div>
          <div style={{ flex: 1, background: '#f0f0f0', borderRadius: 6, height: 18 }}>
            <div style={{ width: (i.value / max * 100) + '%', minWidth: i.value ? 3 : 0, background: color, height: 18, borderRadius: 6 }} />
          </div>
          <div style={{ width: 64, textAlign: 'right', fontWeight: 700, color: '#333' }}>{fmt(i.value)}</div>
        </div>
      ))}
    </div>
  );
}

const Card = ({ title, children }) => (
  <div style={{ background: '#fff', border: '2px solid #e8e8e8', borderRadius: 12, padding: 14, marginTop: 12 }}>
    <div style={{ fontWeight: 700, color: '#333', marginBottom: 10 }}>{title}</div>
    {children}
  </div>
);

export default function AdminDashboard({ rows }) {
  const d = useMemo(() => {
    const now = new Date();
    const thisM = monthKey(now);
    const lastM = monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));
    const paid = rows.filter(r => r.status === 'paid' && r.final_price != null);
    const invoiced = rows.filter(r => r.status === 'invoiced' && r.final_price != null);

    const sum = a => a.reduce((s, r) => s + Number(r.final_price || 0), 0);
    const paidThis = paid.filter(r => monthKey(paidDate(r)) === thisM);
    const paidLast = paid.filter(r => monthKey(paidDate(r)) === lastM);

    // Last 6 months of revenue
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const k = monthKey(dt);
      months.push({ label: dt.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }), value: sum(paid.filter(r => monthKey(paidDate(r)) === k)) });
    }

    const group = (arr, keyFn) => {
      const m = {};
      arr.forEach(r => { const k = keyFn(r) || 'Other'; m[k] = (m[k] || 0) + Number(r.final_price || 0); });
      return Object.entries(m).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 6);
    };

    const newThis = rows.filter(r => monthKey(new Date(r.created_at)) === thisM);
    const wonThis = newThis.filter(r => ['booked', 'completed', 'invoiced', 'paid'].includes(r.status));
    const open = rows.filter(r => ['new', 'contacted', 'booked'].includes(r.status)).length;
    const toInvoice = rows.filter(r => r.status === 'completed').length;

    // Leads by where they came from (QR codes, website, etc.), last 90 days
    const since = now.getTime() - 90 * 864e5;
    const srcMap = {};
    rows.filter(r => new Date(r.created_at).getTime() >= since).forEach(r => {
      const k = prettySource(r.source);
      srcMap[k] = srcMap[k] || { leads: 0, won: 0 };
      srcMap[k].leads++;
      if (['booked', 'completed', 'invoiced', 'paid'].includes(r.status)) srcMap[k].won++;
    });
    const bySource = Object.entries(srcMap).map(([label, v]) => ({ label, value: v.leads, won: v.won })).sort((a, b) => b.value - a.value);
    const qrLeads = bySource.filter(s => s.label.startsWith('QR')).reduce((n, s) => n + s.value, 0);

    const revThis = sum(paidThis), revLast = sum(paidLast);
    const delta = revLast > 0 ? Math.round((revThis - revLast) / revLast * 100) : null;
    return {
      revThis, revLast, delta, outstanding: sum(invoiced), outstandingCount: invoiced.length,
      avg: paid.length ? sum(paid) / paid.length : 0, paidCount: paid.length,
      newThis: newThis.length, wonThis: wonThis.length, open, toInvoice,
      months, bySource, qrLeads, byService: group(paid, r => r.service_type), byMethod: group(paid, r => r.payment_method),
    };
  }, [rows]);

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <Stat label="Revenue this month" value={money(d.revThis)} color={G}
          sub={d.delta === null ? 'No paid jobs last month' : (d.delta >= 0 ? '▲ ' : '▼ ') + Math.abs(d.delta) + '% vs last month (' + money(d.revLast) + ')'} />
        <Stat label="Unpaid invoices" value={money(d.outstanding)} color={P} sub={d.outstandingCount + ' invoice' + (d.outstandingCount === 1 ? '' : 's') + ' waiting'} />
        <Stat label="Avg job value" value={money(d.avg)} sub={'across ' + d.paidCount + ' paid job' + (d.paidCount === 1 ? '' : 's')} />
        <Stat label="New leads this month" value={d.newThis} sub={d.wonThis + ' booked or done'} />
      </div>

      {(d.toInvoice > 0 || d.open > 0) && (
        <Card title="Needs attention">
          {d.toInvoice > 0 && <div style={{ fontSize: '.9rem', color: '#555', marginBottom: 4 }}>🧾 <strong>{d.toInvoice}</strong> completed job{d.toInvoice === 1 ? '' : 's'} not invoiced yet</div>}
          {d.open > 0 && <div style={{ fontSize: '.9rem', color: '#555' }}>📋 <strong>{d.open}</strong> open lead{d.open === 1 ? '' : 's'} / upcoming job{d.open === 1 ? '' : 's'}</div>}
        </Card>
      )}

      <Card title="Revenue, last 6 months"><Bars items={d.months} color={G} /></Card>
      {d.bySource.length > 0 && (
        <Card title={'Leads by source, last 90 days' + (d.qrLeads ? ' · ' + d.qrLeads + ' from QR codes' : '')}>
          <Bars items={d.bySource} color="#0d9488" labelW={118}
            fmt={v => v} />
          <div style={{ fontSize: '.75rem', color: '#999', marginTop: 4 }}>
            {d.bySource.map(s => s.label + ': ' + s.won + ' of ' + s.value + ' booked').join(' · ')}
          </div>
        </Card>
      )}
      {d.byService.length > 0 && <Card title="Revenue by service"><Bars items={d.byService} color={P} /></Card>}
      {d.byMethod.length > 0 && <Card title="Revenue by payment method"><Bars items={d.byMethod} color="#2563eb" /></Card>}
      <p style={{ fontSize: '.75rem', color: '#aaa', textAlign: 'center', marginTop: 14 }}>
        Revenue counts jobs marked Paid, in the month they were paid. Enter the final price on each job to track it here.
      </p>
    </div>
  );
}
