'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type GalleryItem = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};

const ITEMS: GalleryItem[] = [
  {
    src: '/sample1.webp',
    width: 719,
    height: 910,
    alt: 'GPTtoPDF output page 2: "Understanding Modern Computing" showing typeset mass-energy equivalence equation E=mc² and quadratic formula with section headings and bullet lists',
    caption: 'Mathematical equations — E=mc², quadratic formula'
  },
  {
    src: '/sample2.webp',
    width: 717,
    height: 908,
    alt: 'GPTtoPDF output page 3: integral calculus notation, 3×3 matrix A and its transpose, continued from the same multi-page document',
    caption: 'Matrices and integral calculus across pages'
  },
  {
    src: '/sample3.webp',
    width: 714,
    height: 688,
    alt: 'GPTtoPDF output showing a Python binary search implementation in a monospace code block, followed by the program output and a Complexity Analysis heading',
    caption: 'Python code block with output'
  },
  {
    src: '/sample4.webp',
    width: 716,
    height: 911,
    alt: 'GPTtoPDF output page 6: algorithm performance comparison table for Linear Search, Binary Search, Merge Sort and Quicksort, with a Big-O inequality equation',
    caption: 'Algorithm comparison table and Big-O notation'
  },
  {
    src: '/sample5.webp',
    width: 715,
    height: 911,
    alt: 'GPTtoPDF output page 7: ASCII system architecture diagram showing CPU→Cache→RAM→SSD hierarchy, component responsibilities table, and Software Engineering Principles heading',
    caption: 'ASCII diagram and component table'
  }
];

export default function PdfGallery() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);

  const total = ITEMS.length;

  const scrollTo = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const item = track.children[index] as HTMLElement | undefined;
    if (item) {
      track.scrollTo({ left: item.offsetLeft, behavior: 'smooth' });
    }
  }, []);

  const prev = useCallback(() => {
    const n = (current - 1 + total) % total;
    setCurrent(n);
    scrollTo(n);
  }, [current, total, scrollTo]);

  const next = useCallback(() => {
    const n = (current + 1) % total;
    setCurrent(n);
    scrollTo(n);
  }, [current, total, scrollTo]);

  // keep dots in sync when the user swipes natively
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf: number;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const slideWidth = track.clientWidth;
        if (slideWidth > 0) {
          const idx = Math.round(track.scrollLeft / slideWidth);
          setCurrent(Math.min(Math.max(idx, 0), total - 1));
        }
      });
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      track.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [total]);

  // keyboard for lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => i === null ? null : (i + 1) % total);
      if (e.key === 'ArrowLeft')  setLightboxIndex((i) => i === null ? null : (i - 1 + total) % total);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [lightboxIndex, total]);

  useEffect(() => {
    if (lightboxIndex !== null) {
      lightboxRef.current?.focus();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [lightboxIndex]);

  const item = lightboxIndex !== null ? ITEMS[lightboxIndex] : null;

  return (
    <>
      <div className="pdf-gallery">
        {/* Track — one slide = 100% of the container */}
        <div
          className="pdf-gallery-track"
          ref={trackRef}
          role="list"
          aria-label="PDF example screenshots"
        >
          {ITEMS.map((it, i) => (
            <div key={it.src} className="pdf-preview" role="listitem">
              <button
                type="button"
                className="pdf-preview-btn"
                aria-label={`Expand: ${it.caption}`}
                onClick={() => setLightboxIndex(i)}
              >
                {/* Plain <img> pointing directly to /public WebP — no optimizer needed */}
                <img
                  src={it.src}
                  alt={it.alt}
                  width={it.width}
                  height={it.height}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="pdf-preview-img"
                />
              </button>
              <p className="pdf-preview-caption">{it.caption}</p>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="pdf-gallery-controls" aria-label="Gallery navigation">
          <button type="button" className="pdf-gallery-btn" onClick={prev} aria-label="Previous PDF example">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M11 4L6 9l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          <div className="pdf-gallery-dots" role="tablist" aria-label="Gallery position">
            {ITEMS.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === current}
                aria-label={`Go to example ${i + 1}`}
                className={`pdf-gallery-dot${i === current ? ' active' : ''}`}
                onClick={() => { setCurrent(i); scrollTo(i); }}
              />
            ))}
          </div>

          <button type="button" className="pdf-gallery-btn" onClick={next} aria-label="Next PDF example">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M7 4l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Lightbox */}
      {item !== null && (
        <div
          className="pdf-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Expanded view: ${item.caption}`}
          ref={lightboxRef}
          tabIndex={-1}
          onClick={(e) => { if (e.target === e.currentTarget) setLightboxIndex(null); }}
        >
          <div className="pdf-lightbox-inner">
            <button
              type="button"
              className="pdf-lightbox-close"
              aria-label="Close expanded view"
              onClick={() => setLightboxIndex(null)}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
            <img
              src={item.src}
              alt={item.alt}
              width={item.width}
              height={item.height}
              loading="eager"
              decoding="async"
              className="pdf-lightbox-img"
            />
            <p className="pdf-lightbox-caption">{item.caption}</p>
            <div className="pdf-lightbox-nav">
              <button
                type="button"
                className="pdf-gallery-btn"
                aria-label="Previous"
                onClick={() => setLightboxIndex((i) => i === null ? null : (i - 1 + total) % total)}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path d="M11 4L6 9l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              <span className="pdf-lightbox-counter" aria-live="polite">
                {(lightboxIndex ?? 0) + 1} / {total}
              </span>
              <button
                type="button"
                className="pdf-gallery-btn"
                aria-label="Next"
                onClick={() => setLightboxIndex((i) => i === null ? null : (i + 1) % total)}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path d="M7 4l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .pdf-gallery {
          max-width: 480px;
          margin: 0 auto;
          width: 100%;
        }
        .pdf-gallery-track {
          display: flex;
          gap: 0;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
        }
        .pdf-gallery-track::-webkit-scrollbar { display: none; }

        .pdf-preview {
          flex: 0 0 100%;
          width: 100%;
          scroll-snap-align: start;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        /* Fixed-height container keyed to tallest image ratio (719×910).
           sample3 (688px tall) is centered without causing layout shift. */
        .pdf-preview-btn {
          aspect-ratio: 719 / 910;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 14px;
          background: #D3DBE5;
          border: 1px solid #B8C4D1;
          border-radius: var(--radius-lg);
          cursor: zoom-in;
          box-shadow: 0 2px 8px rgba(30,41,59,0.10);
          transition: box-shadow var(--transition-fast), transform var(--transition-fast);
          box-sizing: border-box;
        }
        .pdf-preview-btn:hover {
          box-shadow: 0 4px 16px rgba(30,41,59,0.16);
          transform: translateY(-2px);
        }
        .pdf-preview-btn:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 3px;
        }

        :global([data-theme="dark"]) .pdf-preview-btn,
        :global(.dark) .pdf-preview-btn {
          background: var(--color-surface);
          border-color: var(--color-border);
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        }
        :global([data-theme="dark"]) .pdf-preview-btn:hover,
        :global(.dark) .pdf-preview-btn:hover {
          box-shadow: 0 4px 16px rgba(0,0,0,0.45);
        }

        .pdf-preview-img {
          max-width: 100%;
          max-height: 100%;
          width: auto;
          height: auto;
          object-fit: contain;
          display: block;
          border-radius: calc(var(--radius-md) - 2px);
          box-shadow: 0 1px 4px rgba(30,41,59,0.12);
        }
        .pdf-preview-caption {
          margin: 0;
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          text-align: center;
          line-height: 1.4;
        }

        .pdf-gallery-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 20px;
        }
        .pdf-gallery-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: var(--radius-full);
          border: 1px solid var(--color-border);
          background: var(--color-surface);
          color: var(--color-text-secondary);
          cursor: pointer;
          transition: background var(--transition-fast), color var(--transition-fast);
        }
        .pdf-gallery-btn:hover {
          background: var(--color-neutral-100);
          color: var(--color-text-primary);
        }
        .pdf-gallery-btn:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 2px;
        }
        .pdf-gallery-dots {
          display: flex;
          gap: 6px;
          align-items: center;
        }
        .pdf-gallery-dot {
          width: 8px;
          height: 8px;
          border-radius: var(--radius-full);
          border: none;
          background: var(--color-border);
          cursor: pointer;
          padding: 0;
          transition: background var(--transition-fast), transform var(--transition-fast);
        }
        .pdf-gallery-dot.active {
          background: var(--color-accent);
          transform: scale(1.3);
        }
        .pdf-gallery-dot:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 2px;
        }

        .pdf-lightbox {
          position: fixed;
          inset: 0;
          z-index: 200;
          background: rgba(15,23,42,0.78);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          backdrop-filter: blur(4px);
        }
        .pdf-lightbox-inner {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          max-width: min(720px, 100%);
          max-height: 90dvh;
          overflow-y: auto;
        }
        .pdf-lightbox-close {
          position: sticky;
          top: 0;
          align-self: flex-end;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: var(--radius-full);
          border: 1px solid rgba(255,255,255,0.2);
          background: rgba(15,23,42,0.6);
          color: #f8fafc;
          cursor: pointer;
          z-index: 10;
          transition: background var(--transition-fast);
        }
        .pdf-lightbox-close:hover { background: rgba(15,23,42,0.85); }
        .pdf-lightbox-close:focus-visible {
          outline: 2px solid #3daee9;
          outline-offset: 2px;
        }
        .pdf-lightbox-img {
          width: 100%;
          height: auto;
          border-radius: var(--radius-lg);
          box-shadow: 0 8px 32px rgba(0,0,0,0.5);
        }
        .pdf-lightbox-caption {
          margin: 0;
          font-size: var(--text-sm);
          color: #cbd5e1;
          text-align: center;
        }
        .pdf-lightbox-nav {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .pdf-lightbox-counter {
          font-size: var(--text-sm);
          color: #94a3b8;
          font-variant-numeric: tabular-nums;
          min-width: 36px;
          text-align: center;
        }
      `}</style>
    </>
  );
}
