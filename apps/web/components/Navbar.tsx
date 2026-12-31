'use client';

import React, { useEffect, useRef, useState } from 'react';
import ThemeToggle from './ThemeToggle';

const NAV_LINKS = [
  { href: '/how-to-use', label: 'How to use' },
  { href: '/#faq',       label: 'FAQ' },
  { href: '/blog',       label: 'Guides' },
  { href: '/support',    label: 'Support' },
  { href: '/contact',    label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // close on outside click / focus-out
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !toggleRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
    };
  }, [open]);

  // close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open]);

  // close when route changes (hash or full navigation)
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener('hashchange', close);
    return () => window.removeEventListener('hashchange', close);
  }, []);

  return (
    <nav aria-label="Primary navigation" className="navbar">
      <div className="site-container navbar-inner">
        {/* Brand */}
        <a href="/" className="navbar-brand">
          <img
            src="/favicon.svg"
            alt=""
            aria-hidden="true"
            width="30"
            height="30"
            className="navbar-logo"
          />
          <span>GPT to PDF</span>
        </a>

        {/* Desktop links — hidden on mobile */}
        <div className="navbar-links" role="list">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="navbar-link" role="listitem">
              {l.label}
            </a>
          ))}
          <ThemeToggle />
        </div>

        {/* Mobile right side: theme toggle always visible + hamburger */}
        <div className="navbar-mobile-right">
          <ThemeToggle />
          <button
            ref={toggleRef}
            type="button"
            className={`hamburger${open ? ' is-open' : ''}`}
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {/* Three-bar → X animation via CSS */}
            <span className="ham-bar" aria-hidden="true" />
            <span className="ham-bar" aria-hidden="true" />
            <span className="ham-bar" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div
          id="mobile-menu"
          className="mobile-menu"
          ref={menuRef}
          role="menu"
          aria-label="Navigation links"
        >
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="mobile-link"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </a>
          ))}
        </div>
      )}

      <style>{`
        /* ── Navbar shell ─────────────────── */
        .navbar {
          width: 100%;
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(221, 227, 234, 0.92);
          border-bottom: 1px solid var(--color-border);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          box-sizing: border-box;
        }

        :global([data-theme="dark"]) .navbar,
        :global(.dark) .navbar {
          background: rgba(35, 38, 41, 0.92);
        }

        .navbar-inner {
          height: 52px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          min-width: 0;
        }

        /* ── Brand ───────────────────────── */
        .navbar-brand {
          flex: 0 0 auto;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-mono);
          font-size: var(--text-sm);
          font-weight: 500;
          line-height: 1.2;
          color: var(--color-text-primary);
          letter-spacing: -0.02em;
          text-decoration: none;
          white-space: nowrap;
        }

        .navbar-logo {
          display: block;
          width: 30px;
          height: 30px;
          padding: 2px;
          box-sizing: border-box;
          border-radius: var(--radius-sm);
          border: 1px solid var(--color-border);
          background: var(--color-surface);
          flex: 0 0 auto;
        }

        /* ── Desktop links (≥640 px) ──────── */
        .navbar-links {
          display: flex;
          align-items: center;
          gap: 2px;
          flex: 0 1 auto;
          min-width: 0;
        }

        .navbar-link {
          display: inline-flex;
          align-items: center;
          font-size: var(--text-sm);
          line-height: 1.5;
          color: var(--color-text-secondary);
          text-decoration: none;
          padding: 6px 10px;
          border-radius: var(--radius-sm);
          white-space: nowrap;
          transition: color var(--transition-fast), background var(--transition-fast);
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
        }

        .navbar-link:hover {
          color: var(--color-text-primary);
          background: var(--color-neutral-100);
        }

        /* ── Mobile right group ───────────── */
        .navbar-mobile-right {
          display: none;        /* hidden on desktop */
          align-items: center;
          gap: 6px;
          flex: 0 0 auto;
        }

        /* ── Hamburger button ─────────────── */
        .hamburger {
          display: inline-flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 5px;
          width: 36px;
          height: 36px;
          padding: 0;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          background: transparent;
          cursor: pointer;
          flex: 0 0 auto;
          transition: background var(--transition-fast);
          -webkit-tap-highlight-color: transparent;
        }

        .hamburger:hover {
          background: var(--color-neutral-100);
        }

        .hamburger:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 2px;
        }

        .ham-bar {
          display: block;
          width: 18px;
          height: 2px;
          border-radius: 2px;
          background: var(--color-text-secondary);
          transform-origin: center;
          transition: transform 200ms ease, opacity 200ms ease, width 200ms ease;
        }

        /* X state */
        .hamburger.is-open .ham-bar:nth-child(1) {
          transform: translateY(7px) rotate(45deg);
        }
        .hamburger.is-open .ham-bar:nth-child(2) {
          opacity: 0;
          width: 0;
        }
        .hamburger.is-open .ham-bar:nth-child(3) {
          transform: translateY(-7px) rotate(-45deg);
        }

        /* ── Mobile dropdown ──────────────── */
        .mobile-menu {
          display: flex;
          flex-direction: column;
          border-top: 1px solid var(--color-border);
          background: var(--color-bg);
          padding: 8px 0 12px;
        }

        :global([data-theme="dark"]) .mobile-menu,
        :global(.dark) .mobile-menu {
          background: rgba(35, 38, 41, 0.98);
        }

        .mobile-link {
          display: block;
          padding: 12px 20px;
          font-size: 15px;
          font-weight: 500;
          color: var(--color-text-primary);
          text-decoration: none;
          transition: background var(--transition-fast);
          -webkit-tap-highlight-color: transparent;
        }

        .mobile-link:hover,
        .mobile-link:active {
          background: var(--color-neutral-100);
        }

        /* ── Responsive switch at 640 px ──── */
        @media (max-width: 639px) {
          /* hide desktop links */
          .navbar-links { display: none; }
          /* show mobile right group */
          .navbar-mobile-right { display: flex; }
        }
      `}</style>
    </nav>
  );
}
