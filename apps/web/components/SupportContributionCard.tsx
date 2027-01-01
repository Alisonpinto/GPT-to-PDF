'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import {
  buildGenericUpiIntentUrl,
  buildUpiPayUrl,
  isRecentPaymentAttempt,
  PAYMENT_ATTEMPT_STORAGE_KEY,
  type PaymentAttempt
} from '../lib/support';

type SubmissionStatus = 'idle' | 'submitting' | 'submitted' | 'error';

const PRESET_AMOUNTS = [29, 49, 99, 199] as const;
const UPI_ID = process.env.NEXT_PUBLIC_UPI_ID?.trim() ?? '';
const PAYEE_NAME = process.env.NEXT_PUBLIC_UPI_PAYEE_NAME?.trim() || 'GPTtoPDF';
const UPI_ID_AVAILABLE = UPI_ID.includes('@') && !/\s/.test(UPI_ID);
const CUSTOM_AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

type PaymentAttemptRead = {
  attempt: PaymentAttempt | null;
  storageUnavailable: boolean;
};

function readRecentPaymentAttempt(): PaymentAttemptRead {
  let stored: string | null;
  try {
    stored = window.sessionStorage.getItem(PAYMENT_ATTEMPT_STORAGE_KEY);
  } catch {
    return { attempt: null, storageUnavailable: true };
  }
  if (!stored) return { attempt: null, storageUnavailable: false };

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    try {
      window.sessionStorage.removeItem(PAYMENT_ATTEMPT_STORAGE_KEY);
    } catch {
      return { attempt: null, storageUnavailable: true };
    }
    return { attempt: null, storageUnavailable: false };
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !('id' in parsed) ||
    typeof parsed.id !== 'string' ||
    !('amount' in parsed) ||
    typeof parsed.amount !== 'number' ||
    !('timestamp' in parsed) ||
    typeof parsed.timestamp !== 'number'
  ) {
    try {
      window.sessionStorage.removeItem(PAYMENT_ATTEMPT_STORAGE_KEY);
    } catch {
      return { attempt: null, storageUnavailable: true };
    }
    return { attempt: null, storageUnavailable: false };
  }

  const attempt: PaymentAttempt = {
    id: parsed.id,
    amount: parsed.amount,
    timestamp: parsed.timestamp
  };
  if (!isRecentPaymentAttempt(attempt)) {
    try {
      window.sessionStorage.removeItem(PAYMENT_ATTEMPT_STORAGE_KEY);
    } catch {
      return { attempt: null, storageUnavailable: true };
    }
    return { attempt: null, storageUnavailable: false };
  }
  return { attempt, storageUnavailable: false };
}

export default function SupportContributionCard() {
  const [amount, setAmount] = useState('49');
  const [isMobile, setIsMobile] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [paymentAttempt, setPaymentAttempt] = useState<PaymentAttempt | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatus>('idle');
  const [anonymous, setAnonymous] = useState(true);
  const [leaderboardConsent, setLeaderboardConsent] = useState(false);
  const [copied, setCopied] = useState(false);
  const displayNameId = useId();
  const referenceNumberId = useId();
  const confirmationTitleId = useId();
  const confirmationDescriptionId = useId();
  const displayNameRef = useRef<HTMLInputElement>(null);

  const amountIsValid =
    CUSTOM_AMOUNT_PATTERN.test(amount) && Number.isFinite(Number(amount)) && Number(amount) >= 1;
  const numericAmount = amountIsValid ? Number(amount) : 0;
  const upiPayUrl = UPI_ID_AVAILABLE
    ? buildUpiPayUrl(UPI_ID, PAYEE_NAME, numericAmount)
    : '';
  const paymentUrl =
    upiPayUrl && typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent)
      ? buildGenericUpiIntentUrl(upiPayUrl)
      : upiPayUrl;
  const canStartPayment = UPI_ID_AVAILABLE && isMobile && amountIsValid;

  useEffect(() => {
    setIsMobile(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
  }, []);

  useEffect(() => {
    if (!showConfirmation) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    displayNameRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showConfirmation]);

  useEffect(() => {
    const checkForReturn = () => {
      if (document.visibilityState !== 'visible') return;
      const { attempt: recentAttempt, storageUnavailable } = readRecentPaymentAttempt();
      if (!recentAttempt) {
        if (storageUnavailable) {
          setStatusMessage('This browser could not read the saved payment attempt.');
        }
        return;
      }
      setPaymentAttempt(recentAttempt);
      setShowConfirmation(true);
    };

    document.addEventListener('visibilitychange', checkForReturn);
    window.addEventListener('pageshow', checkForReturn);
    return () => {
      document.removeEventListener('visibilitychange', checkForReturn);
      window.removeEventListener('pageshow', checkForReturn);
    };
  }, []);

  async function copyUpiId() {
    if (!UPI_ID_AVAILABLE) return;
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopied(true);
      setStatusMessage('UPI ID copied. Complete the payment in your UPI app.');
    } catch {
      setCopied(false);
      setStatusMessage('Copy is unavailable in this browser. Select the UPI ID above to copy it.');
    }
  }

  function startPayment(event: React.MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    setStatusMessage('');
    if (!UPI_ID_AVAILABLE || !isMobile || !amountIsValid) return;

    let attempt: PaymentAttempt;
    try {
      attempt = {
        id: window.crypto.randomUUID(),
        amount: numericAmount,
        timestamp: Date.now()
      };
      window.sessionStorage.setItem(PAYMENT_ATTEMPT_STORAGE_KEY, JSON.stringify(attempt));
    } catch {
      setStatusMessage(
        'This browser could not save a payment attempt, so the UPI app was not opened. You can copy the UPI ID instead.'
      );
      return;
    }

    setPaymentAttempt(attempt);
    setSubmissionStatus('idle');
    window.location.href = paymentUrl;
  }

  function openManualConfirmation() {
    const { attempt: recentAttempt, storageUnavailable } = readRecentPaymentAttempt();
    if (!recentAttempt) {
      setStatusMessage(
        storageUnavailable
          ? 'This browser could not read the saved payment attempt.'
          : 'No recent payment attempt was found. Start a payment first.'
      );
      return;
    }
    setPaymentAttempt(recentAttempt);
    setSubmissionStatus('idle');
    setShowConfirmation(true);
  }

  async function submitContribution(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!paymentAttempt || submissionStatus === 'submitting') return;

    const amountPaise = Math.round(paymentAttempt.amount * 100);
    if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
      setSubmissionStatus('error');
      return;
    }

    setSubmissionStatus('submitting');
    try {
      const response = await fetch('/api/support/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attemptId: paymentAttempt.id,
          amountPaise,
          currency: 'INR',
          ...(anonymous || !displayName.trim() ? {} : { displayName: displayName.trim() }),
          referenceNumber: referenceNumber.trim(),
          anonymous,
          leaderboardConsent: !anonymous && leaderboardConsent
        })
      });
      if (!response.ok) {
        setSubmissionStatus('error');
        return;
      }

      try {
        window.sessionStorage.removeItem(PAYMENT_ATTEMPT_STORAGE_KEY);
      } catch {
        setStatusMessage('Submission succeeded, but the local payment reminder could not be cleared.');
      }
      setSubmissionStatus('submitted');
      setDisplayName('');
      setReferenceNumber('');
    } catch {
      setSubmissionStatus('error');
    }
  }

  function dismissConfirmation() {
    try {
      window.sessionStorage.removeItem(PAYMENT_ATTEMPT_STORAGE_KEY);
    } catch {
      setStatusMessage('The payment attempt could not be cleared from this browser.');
    }
    setShowConfirmation(false);
    setPaymentAttempt(null);
    setDisplayName('');
    setReferenceNumber('');
    setAnonymous(true);
    setLeaderboardConsent(false);
    setSubmissionStatus('idle');
  }

  function handleConfirmationKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') dismissConfirmation();
  }

  return (
    <>
      <section
        aria-labelledby="upi-support-heading"
        className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)] sm:p-8"
      >
        <div className="flex flex-col gap-6">
          <div>
            <h2
              id="upi-support-heading"
              className="text-lg font-semibold text-[var(--color-text-primary)]"
            >
              Support with UPI
            </h2>
            <p className="mt-2 text-sm text-[var(--color-text-tertiary)]">
              Choose an amount or enter a custom amount in rupees. Payment is optional.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="group" aria-label="UPI amounts">
            {PRESET_AMOUNTS.map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={amount === String(preset)}
                onClick={() => {
                  setAmount(String(preset));
                  setStatusMessage('');
                }}
                className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] ${
                  amount === String(preset)
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent-text)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface-raised)] text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)]'
                }`}
              >
                ₹{preset}
              </button>
            ))}
          </div>

          <div>
            <label
              htmlFor="upi-custom-amount"
              className="block text-sm font-medium text-[var(--color-text-secondary)]"
            >
              Custom amount (INR)
            </label>
            <div className="mt-2 flex items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-input-bg)] px-4 focus-within:border-[var(--color-accent)] focus-within:ring-2 focus-within:ring-[var(--color-accent)]/20">
              <span aria-hidden="true" className="text-[var(--color-text-tertiary)]">₹</span>
              <input
                id="upi-custom-amount"
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  setStatusMessage('');
                }}
                aria-invalid={!amountIsValid}
                className="w-full border-0 bg-transparent px-3 py-3 text-base text-[var(--color-text-primary)] outline-none"
                placeholder="Enter an amount"
              />
            </div>
            {!amountIsValid && (
              <p role="alert" className="mt-2 text-sm text-[var(--color-error)]">
                Enter at least ₹1, with up to two decimal places.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-neutral-50)] px-4 py-3">
            <p className="text-sm text-[var(--color-text-tertiary)]">UPI ID</p>
            {UPI_ID_AVAILABLE ? (
              <button
                type="button"
                onClick={copyUpiId}
                className="mt-1 break-all text-left font-medium text-[var(--color-text-primary)] underline decoration-dotted underline-offset-4 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                aria-label={`Copy UPI ID ${UPI_ID}`}
              >
                {UPI_ID}
              </button>
            ) : (
              <p className="mt-1 text-sm text-[var(--color-text-tertiary)]">
                UPI payments are not configured yet.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={copyUpiId}
              disabled={!UPI_ID_AVAILABLE}
              className="flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-raised)] px-5 py-3 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-border-strong)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copied ? 'UPI ID copied' : 'Copy UPI ID'}
            </button>
            <a
              href={canStartPayment ? paymentUrl : undefined}
              onClick={startPayment}
              aria-disabled={!canStartPayment}
              tabIndex={canStartPayment ? undefined : -1}
              className={`flex-1 rounded-xl bg-[var(--color-accent)] px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)] ${
                !canStartPayment
                  ? 'pointer-events-none cursor-not-allowed opacity-50'
                  : ''
              }`}
            >
              {isMobile ? `Pay ₹${amount || '—'} with UPI app` : 'UPI app payment on mobile'}
            </a>
          </div>
          {(!isMobile || !UPI_ID_AVAILABLE) && (
            <p role="status" className="text-xs leading-relaxed text-[var(--color-text-tertiary)]">
              {!UPI_ID_AVAILABLE
                ? 'UPI is unavailable until a UPI ID is configured. No payment has been started.'
                : 'UPI app links are available on compatible mobile devices. On desktop, copy the UPI ID and use it in your payment app.'}
            </p>
          )}

          <button
            type="button"
            onClick={openManualConfirmation}
            className="self-start text-sm font-medium text-[var(--color-accent-text)] underline underline-offset-4 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
          >
            Already paid?
          </button>
          {statusMessage && (
            <p role="status" className="text-sm text-[var(--color-text-secondary)]">
              {statusMessage}
            </p>
          )}
        </div>
      </section>

      {showConfirmation && paymentAttempt && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) dismissConfirmation();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={confirmationTitleId}
            aria-describedby={confirmationDescriptionId}
            onKeyDown={handleConfirmationKeyDown}
            className="w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-2xl sm:p-8"
          >
            <h2
              id={confirmationTitleId}
              className="text-xl font-bold text-[var(--color-text-primary)]"
            >
              Did your payment go through?
            </h2>
            <p
              id={confirmationDescriptionId}
              className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]"
            >
              We cannot verify UPI payments yet. Returning from a payment app does not mean a
              payment succeeded. Submit your reference details for verification; submissions
              remain pending until reviewed.
            </p>
            <p className="mt-3 rounded-lg bg-[var(--color-neutral-50)] px-3 py-2 text-sm text-[var(--color-text-secondary)]">
              Attempted amount: ₹{paymentAttempt.amount}
            </p>

            {submissionStatus === 'submitted' ? (
              <div className="mt-5 space-y-4">
                <p role="status" className="rounded-xl bg-[var(--color-success-bg)] px-4 py-3 text-sm text-[var(--color-success)]">
                  Submitted for verification. This does not mean the payment has been verified.
                </p>
                <button
                  type="button"
                  onClick={dismissConfirmation}
                  className="w-full rounded-xl border border-[var(--color-border)] px-5 py-3 text-sm font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-neutral-50)]"
                >
                  Close
                </button>
              </div>
            ) : (
              <form className="mt-5 space-y-4" onSubmit={submitContribution}>
                <fieldset
                  disabled={submissionStatus === 'submitting'}
                  data-clarity-mask="true"
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor={displayNameId}
                      className="block text-sm font-medium text-[var(--color-text-secondary)]"
                    >
                      Display name (optional)
                    </label>
                    <input
                      ref={displayNameRef}
                      id={displayNameId}
                      type="text"
                      autoComplete="name"
                      maxLength={80}
                      value={displayName}
                      onChange={(event) => setDisplayName(event.target.value)}
                      className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-input-bg)] px-4 py-3 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={referenceNumberId}
                      className="block text-sm font-medium text-[var(--color-text-secondary)]"
                    >
                      UTR / reference number
                    </label>
                    <input
                      id={referenceNumberId}
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      required
                      maxLength={80}
                      value={referenceNumber}
                      onChange={(event) => setReferenceNumber(event.target.value)}
                      className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-input-bg)] px-4 py-3 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
                    />
                  </div>
                  <label className="flex items-start gap-2 text-sm text-[var(--color-text-secondary)]">
                    <input
                      type="checkbox"
                      checked={anonymous}
                      onChange={(event) => {
                        setAnonymous(event.target.checked);
                        if (event.target.checked) setLeaderboardConsent(false);
                      }}
                      className="mt-0.5 accent-[var(--color-accent)]"
                    />
                    Keep my contribution anonymous
                  </label>
                  <label className="flex items-start gap-2 text-sm text-[var(--color-text-secondary)]">
                    <input
                      type="checkbox"
                      checked={leaderboardConsent}
                      disabled={anonymous}
                      onChange={(event) => setLeaderboardConsent(event.target.checked)}
                      className="mt-0.5 accent-[var(--color-accent)] disabled:opacity-50"
                    />
                    I consent to showing my display name on a future supporter leaderboard.
                  </label>
                </fieldset>
                {submissionStatus === 'error' && (
                  <p role="alert" className="text-sm text-[var(--color-error)]">
                    Unable to submit right now. Please try again later.
                  </p>
                )}
                <button
                  type="submit"
                  disabled={
                    submissionStatus === 'submitting' ||
                    !referenceNumber.trim() ||
                    (!anonymous && leaderboardConsent && !displayName.trim())
                  }
                  className="w-full rounded-xl bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submissionStatus === 'submitting' ? 'Submitting…' : 'Submit for verification'}
                </button>
                <button
                  type="button"
                  onClick={dismissConfirmation}
                  className="w-full rounded-xl border border-[var(--color-border)] px-5 py-3 text-sm font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-neutral-50)]"
                >
                  I didn&apos;t complete payment
                </button>
              </form>
            )}
          </section>
        </div>
      )}
    </>
  );
}
