import Link from 'next/link';
import React from 'react';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  return (
    <nav aria-label="Primary navigation" className="navbar">
      <div className="site-container navbar-inner">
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
        <div className="navbar-links">
          <a href="/how-to-use" className="navbar-link">How to use</a>
          <a href="/#faq" className="navbar-link">FAQ</a>
          <a href="/blog" className="navbar-link">Guides</a>
          <a href="/support" className="navbar-link">Support</a>
          <a href="/contact" className="navbar-link">Contact</a>
          <ThemeToggle />
        </div>
      </div>

      <style>{`
        .navbar {
          width: 100%;
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(221, 227, 234, 0.92);
          border-bottom: 1px solid var(--color-border);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          height: 52px;
          box-sizing: border-box;
        }

        :global([data-theme="dark"]) .navbar,
        :global(.dark) .navbar {
          background: rgba(35, 38, 41, 0.92);
        }

        .navbar-inner {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: nowrap;
          gap: 12px;
          min-width: 0;
        }

        .navbar-brand {
          flex: 0 0 auto;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-mono);
          font-size: clamp(11px, 3.3vw, var(--text-sm));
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

        .navbar-links {
          display: flex;
          align-items: center;
          flex-wrap: nowrap;
          flex: 0 1 auto;
          gap: clamp(0px, 0.7vw, 4px);
          min-width: 0;
        }

        .navbar-link {
          display: inline-flex;
          align-items: center;
          flex: 0 0 auto;
          font-size: clamp(10.5px, 3.1vw, var(--text-sm));
          line-height: 1.5;
          color: var(--color-text-secondary);
          text-decoration: none;
          padding: 6px clamp(4px, 1.4vw, 10px);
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

        /* Tighter spacing so the row never wraps or overflows on small phones */
        @media (max-width: 360px) {
          .navbar-logo {
            width: 24px;
            height: 24px;
          }

          .navbar-inner {
            gap: 8px;
          }

          .navbar-links {
            gap: 2px;
          }

          .navbar-link {
            padding-left: 4px;
            padding-right: 4px;
          }
        }

        @media (max-width: 320px) {
          .navbar-inner {
            gap: 6px;
          }

          .navbar-brand {
            font-size: 10px;
            letter-spacing: -0.03em;
          }

          .navbar-links {
            gap: 0;
          }

          .navbar-link {
            font-size: 11px;
            padding-left: 3px;
            padding-right: 3px;
          }
        }

        @media (max-width: 300px) {
          .navbar-brand {
            font-size: 9.5px;
          }

          .navbar-link {
            font-size: 10px;
            padding-left: 2px;
            padding-right: 2px;
          }
        }
      `}</style>
    </nav>
  );
}
