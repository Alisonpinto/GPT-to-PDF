'use client';

import React, { useEffect, useRef, useState } from 'react';

type SupportModalProps = {
  open: boolean;
  onClose: () => void;
  onDonate: (amount: number) => void;
  onDownload: () => void;
};

const PRESET_AMOUNTS = [1, 5, 10] as const;
type PresetAmount = (typeof PRESET_AMOUNTS)[number];

export default function SupportModal({ open, onClose, onDonate, onDownload }: SupportModalProps) {
  const [amount, setAmount] = useState('1');
  const [selectedPreset, setSelectedPreset] = useState<PresetAmount | 'custom'>(1);
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    setAmount('1');
    setSelectedPreset(1);
    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocusedRef.current?.focus();
    };
  }, [open]);

  if (!open) return null;

  const parsedAmount = Number(amount);
  const effectiveAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0;

  const choosePreset = (preset: PresetAmount) => {
    setSelectedPreset(preset);
    setAmount(String(preset));
  };

  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key !== 'Tab') return;

    const focusableElements = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled])'
    );
    if (!focusableElements?.length) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  };

  return (
    <div
      className="support-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="support-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="support-modal-title"
        aria-describedby="support-modal-description"
        onKeyDown={handleDialogKeyDown}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="support-modal-close"
          aria-label="Close support dialog"
          onClick={onDownload}
        >
          <span aria-hidden="true">&times;</span>
        </button>

        <div className="support-modal-icon" aria-hidden="true">♥</div>
        <h2 id="support-modal-title">Support GPTtoPDF</h2>
        <p id="support-modal-description" className="support-modal-description">
          GPTtoPDF is free to use and community-supported. If you can, your contribution helps
          cover server and PDF generation costs.
        </p>

        <div className="support-modal-presets" role="group" aria-label="Choose a support amount">
          {PRESET_AMOUNTS.map((preset) => (
            <button
              key={preset}
              type="button"
              className={`support-modal-preset ${selectedPreset === preset ? 'is-selected' : ''}`}
              aria-pressed={selectedPreset === preset}
              onClick={() => choosePreset(preset)}
            >
              ₹{preset}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="support-modal-custom-toggle"
          aria-expanded={selectedPreset === 'custom'}
          aria-controls="support-modal-custom-input"
          onClick={() => {
            setSelectedPreset('custom');
            setAmount('0');
          }}
        >
          Custom amount
        </button>

        {selectedPreset === 'custom' && (
          <div className="support-modal-custom-field" id="support-modal-custom-input">
            <label className="support-modal-amount-label" htmlFor="support-modal-amount">
              Enter any amount, including ₹0
            </label>
            <div className="support-modal-amount-input">
              <span aria-hidden="true">₹</span>
              <input
                id="support-modal-amount"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={amount}
                onChange={(event) => {
                  const nextAmount = event.target.value;
                  if (nextAmount !== '' && Number(nextAmount) < 0) {
                    setAmount('0');
                  } else {
                    setAmount(nextAmount);
                  }
                }}
              />
            </div>
          </div>
        )}

        <button
          type="button"
          className="btn-primary support-modal-confirm"
          onClick={() => onDonate(effectiveAmount)}
        >
          Donate
        </button>
        <button
          type="button"
          className="support-modal-skip"
          onClick={onDownload}
        >
          No thanks, just download my PDF
        </button>
      </section>

      <style>{`
        .support-modal-backdrop {
          position: fixed;
          z-index: 1000;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow-y: auto;
          padding: 20px;
          background: rgba(15, 23, 42, 0.62);
          backdrop-filter: blur(4px);
        }

        .support-modal {
          position: relative;
          width: min(100%, 440px);
          max-height: calc(100dvh - 40px);
          overflow-y: auto;
          box-sizing: border-box;
          padding: 32px;
          border: 1px solid #e5e7eb;
          border-radius: 20px;
          background: #ffffff;
          color: #111827;
          text-align: center;
          box-shadow: 0 24px 80px rgba(15, 23, 42, 0.24);
        }

        .support-modal-close {
          position: absolute;
          top: 14px;
          right: 14px;
          display: grid;
          place-items: center;
          width: 36px;
          height: 36px;
          border: 1px solid #e5e7eb;
          border-radius: 50%;
          background: #ffffff;
          color: #64748b;
          font-size: 24px;
          line-height: 1;
          cursor: pointer;
        }

        .support-modal-icon {
          display: grid;
          place-items: center;
          width: 44px;
          height: 44px;
          margin: 0 auto 14px;
          border-radius: 50%;
          background: #eff6ff;
          color: #1d4ed8;
          font-size: 20px;
        }

        .support-modal h2 {
          margin: 0;
          font-size: 25px;
          line-height: 1.2;
          letter-spacing: -0.04em;
        }

        .support-modal-description {
          margin: 12px 0 22px;
          color: #4b5563;
          font-size: 14px;
          line-height: 1.65;
        }

        .support-modal-presets {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
          margin-bottom: 8px;
        }

        .support-modal-preset {
          min-width: 0;
          padding: 10px 6px;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          background: #ffffff;
          color: #111827;
          font: inherit;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: border-color 120ms ease, background 120ms ease, color 120ms ease;
        }

        .support-modal-preset:hover {
          border-color: #1d4ed8;
        }

        .support-modal-preset.is-selected {
          border-color: #1d4ed8;
          background: #eff6ff;
          color: #1d4ed8;
        }

        .support-modal-custom-toggle {
          display: block;
          margin: 0 auto 16px;
          padding: 2px 4px;
          border: 0;
          background: transparent;
          color: #6b7280;
          font: inherit;
          font-size: 12px;
          text-decoration: underline;
          text-underline-offset: 3px;
          cursor: pointer;
        }

        .support-modal-custom-toggle:hover,
        .support-modal-skip:hover {
          color: #1d4ed8;
        }

        .support-modal-custom-field {
          margin-bottom: 16px;
        }

        .support-modal-amount-label {
          display: block;
          margin-bottom: 7px;
          color: #4b5563;
          font-size: 12px;
          text-align: left;
        }

        .support-modal-amount-input {
          display: flex;
          align-items: center;
          gap: 8px;
          height: 48px;
          margin-bottom: 18px;
          padding: 0 14px;
          border: 1px solid #d1d5db;
          border-radius: 10px;
          background: #ffffff;
          color: #6b7280;
          text-align: left;
        }

        .support-modal-amount-input:focus-within {
          border-color: #1d4ed8;
          box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.15);
        }

        .support-modal-amount-input input {
          width: 100%;
          min-width: 0;
          height: 100%;
          border: 0;
          outline: 0;
          background: transparent;
          color: #111827;
          font: inherit;
          font-size: 16px;
        }

        .support-modal-confirm {
          width: 100%;
          justify-content: center;
          white-space: normal;
        }

        .support-modal-skip {
          display: inline-block;
          margin-top: 15px;
          padding: 4px;
          border: 0;
          background: transparent;
          color: #64748b;
          font: inherit;
          font-size: 13px;
          text-decoration: underline;
          text-underline-offset: 3px;
          cursor: pointer;
        }

        .support-modal :focus-visible {
          outline: 2px solid #1d4ed8;
          outline-offset: 3px;
        }

        @media (max-width: 480px) {
          .support-modal {
            padding: 28px 20px 22px;
          }
        }
      `}</style>
    </div>
  );
}
