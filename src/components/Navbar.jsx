import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';

const LINKS = [
  { path: '/', label: 'Home' },
  { path: '/services', label: 'Services' },
  { path: '/pricing', label: 'Pricing' },
  { path: '/property-managers', label: 'Property Managers' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { user, signOut } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  // Publish the bar's real height (top strip + main bar, not the open menu) as --nav-h,
  // so pages can start below the fixed nav however much the top strip wraps on small phones.
  const barRef = useRef(null);
  useLayoutEffect(() => {
    const el = barRef.current;
    if (!el) return undefined;
    const set = () => document.documentElement.style.setProperty('--nav-h', Math.ceil(el.getBoundingClientRect().height) + 'px');
    set();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', set);
      return () => window.removeEventListener('resize', set);
    }
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, background: '#fff', boxShadow: scrolled ? '0 2px 12px rgba(0,0,0,.08)' : '0 1px 0 #e8e8e8' }}>

      <div ref={barRef}>
      {/* TOP STRIP — service area + account links (1-800-GOT-JUNK style) */}
      <div style={{ background: '#2d7a3a', color: '#fff', fontSize: '.82rem' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 24px', gap: 12 }}>
          <span className="strip-area" style={{ fontWeight: 500, opacity: .95 }}>
            Serving Northeast Florida — St. Augustine • Ponte Vedra • Jacksonville • Palatka
          </span>
          <span style={{ display: 'flex', gap: 16, alignItems: 'center', whiteSpace: 'nowrap' }}>
            {user ? (
              <>
                <button onClick={signOut} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: '.82rem', padding: 0 }}>Sign Out</button>
                <Link to="/account" style={{ color: '#fff', fontWeight: 700, textDecoration: 'none', background: 'rgba(255,255,255,.18)', padding: '4px 14px', borderRadius: 20 }}>My Account</Link>
              </>
            ) : (
              <>
                <Link to="/signin" style={{ color: '#fff', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
                <Link to="/signup" style={{ color: '#fff', fontWeight: 700, textDecoration: 'none', background: 'rgba(255,255,255,.18)', padding: '4px 14px', borderRadius: 20 }}>Create Account</Link>
              </>
            )}
          </span>
        </div>
      </div>

      {/* MAIN BAR — logo left, links center, phone + CTA right */}
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 24px', gap: 24 }}>

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          <img
            src="/Jokerlogo2.png"
            alt="Jokers Junk Removal"
            style={{ height: '85px', width: 'auto', display: 'block' }}
          />
        </Link>

        {/* Desktop links */}
        <div className="nav-links-desktop" style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          {LINKS.map(l => (
            <Link key={l.path} to={l.path} style={{
              fontSize: '1rem', fontWeight: 600, textDecoration: 'none',
              color: location.pathname === l.path ? '#2d7a3a' : '#333',
              borderBottom: location.pathname === l.path ? '3px solid #7b2d8b' : '3px solid transparent',
              paddingBottom: 4, transition: 'color .2s',
            }}>
              {l.label}
            </Link>
          ))}
        </div>

        {/* Desktop CTA cluster */}
        <div className="nav-cta-desktop" style={{ display: 'flex', alignItems: 'center', gap: 18, flexShrink: 0 }}>
          <a href="tel:9043341521" style={{ fontWeight: 800, color: '#2d7a3a', textDecoration: 'none', fontSize: '1.05rem' }}>
            📞 Call Today (904) 334-1521
          </a>
          <Link to={user ? '/account' : '/contact'} style={{
            background: '#7b2d8b', color: '#fff', fontWeight: 700, textDecoration: 'none',
            padding: '12px 22px', borderRadius: 8, fontSize: '.95rem',
          }}>
            Book Now
          </Link>
        </div>

        {/* Call button (mobile, always visible) */}
        <a href="tel:9043341521" className="call-mobile" style={{
          display: 'none', alignItems: 'center', background: '#2d7a3a', color: '#fff', fontWeight: 800,
          textDecoration: 'none', padding: '8px 12px', borderRadius: 8, fontSize: '.85rem', whiteSpace: 'nowrap', marginLeft: 'auto', marginRight: 8,
        }}>📞 Call Today</a>

        {/* Hamburger (mobile) */}
        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} style={{
          display: 'none', background: 'none', border: 'none', fontSize: '1.8rem',
          cursor: 'pointer', color: '#2d7a3a', padding: 4,
        }}>
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{ background: '#fff', borderTop: '1px solid #e8e8e8', padding: '16px 24px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {LINKS.map(l => (
            <Link key={l.path} to={l.path} style={{
              padding: '12px 0', fontSize: '1.1rem', fontWeight: 500, textDecoration: 'none',
              color: location.pathname === l.path ? '#2d7a3a' : '#555',
              borderBottom: '1px solid #e8e8e8',
            }}>
              {l.label}
            </Link>
          ))}
          <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
            {user ? (
              <>
                <button onClick={signOut} style={{ flex: 1, padding: '10px 0', border: '2px solid #2d7a3a', borderRadius: 8, color: '#2d7a3a', fontWeight: 700, background: '#fff', fontSize: '1rem', cursor: 'pointer' }}>Sign Out</button>
                <Link to="/account" style={{ flex: 1, textAlign: 'center', padding: '10px 0', background: '#2d7a3a', borderRadius: 8, color: '#fff', fontWeight: 700, textDecoration: 'none' }}>My Account</Link>
              </>
            ) : (
              <>
                <Link to="/signin" style={{ flex: 1, textAlign: 'center', padding: '10px 0', border: '2px solid #2d7a3a', borderRadius: 8, color: '#2d7a3a', fontWeight: 700, textDecoration: 'none' }}>Sign In</Link>
                <Link to="/signup" style={{ flex: 1, textAlign: 'center', padding: '10px 0', background: '#2d7a3a', borderRadius: 8, color: '#fff', fontWeight: 700, textDecoration: 'none' }}>Create Account</Link>
              </>
            )}
          </div>
          <Link to={user ? '/account' : '/contact'} style={{ marginTop: 10, textAlign: 'center', background: '#7b2d8b', color: '#fff', fontWeight: 700, textDecoration: 'none', padding: '12px 0', borderRadius: 8 }}>📦 Book Now</Link>
          <a href="tel:9043341521" style={{ textAlign: 'center', fontWeight: 700, color: '#2d7a3a', padding: '10px 0', textDecoration: 'none' }}>📞 Call Today (904) 334-1521</a>
        </div>
      )}

      <style>{`
        @media (max-width: 1150px) {
          .nav-links-desktop { display: none !important; }
          .nav-cta-desktop { display: none !important; }
          .hamburger { display: flex !important; }
          .call-mobile { display: flex !important; }
          .strip-area { font-size: .72rem; }
        }
      `}</style>
    </nav>
  );
}
