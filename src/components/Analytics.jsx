import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Google Analytics 4. Does nothing unless REACT_APP_GA_ID (e.g. G-XXXXXXXXXX) is set in Vercel.
const GA_ID = process.env.REACT_APP_GA_ID;
const valid = /^G-[A-Z0-9]+$/.test(GA_ID || '');

// Track a conversion (safe no-op when analytics is off)
export function track(event, params = {}) {
  try { if (valid && window.gtag) window.gtag('event', event, params); } catch (e) { /* ignore */ }
}

export default function Analytics() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!valid || window.gtag) return;
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { send_page_view: false });
  }, []);

  // Count taps on any phone link (tel:) as a call lead. One listener covers every
  // call button on the site, including ones added later. Staff pages are skipped.
  useEffect(() => {
    if (!valid) return;
    const onClick = (e) => {
      const link = e.target && e.target.closest && e.target.closest('a[href^="tel:"]');
      if (!link) return;
      const page = window.location.pathname;
      if (page.startsWith('/admin')) return;
      track('phone_call_click', { link_text: (link.textContent || '').trim().slice(0, 100), page_path: page, transport_type: 'beacon' });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  // Single-page app: report each route change as a page view
  useEffect(() => {
    if (valid && window.gtag) window.gtag('event', 'page_view', { page_path: pathname, page_location: window.location.href });
  }, [pathname]);

  return null;
}
