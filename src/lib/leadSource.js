// Remembers where a visitor came from (QR code, ad, etc.) so the booking can be tagged with it.
// QR codes link to e.g. https://jokersjunk.com/?utm_source=qr&utm_medium=truck
// That visitor's booking is saved with source = 'qr-truck'. Kept for 30 days, so it still
// counts if they scan today and book next week from the same phone.

const KEY = 'jj_lead_source';
const DAYS = 30;

const clean = s => String(s || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

export function captureLeadSource() {
  try {
    const p = new URLSearchParams(window.location.search);
    const src = clean(p.get('utm_source'));
    if (!src) return;
    const med = clean(p.get('utm_medium'));
    const value = src === 'qr' ? 'qr-' + (med || 'unknown') : src + (med ? '-' + med : '');
    localStorage.setItem(KEY, JSON.stringify({ value, at: Date.now() }));
  } catch (e) {}
}

export function getLeadSource() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && saved.value && Date.now() - saved.at < DAYS * 864e5) return saved.value;
  } catch (e) {}
  return 'website';
}

// 'qr-yard-sign' -> 'QR · yard sign', 'website' -> 'Website'
export function prettySource(s) {
  if (!s || s === 'website') return 'Website';
  if (s.startsWith('qr-')) return 'QR · ' + s.slice(3).replace(/-/g, ' ');
  return s.replace(/-/g, ' ');
}
