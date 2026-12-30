'use client';

import React, { useEffect, useId, useState } from 'react';
import {
  CURRENCY_LIST,
  CurrencyCode,
  PAYMENTS_ENABLED,
  SUPPORTED_CURRENCIES,
  detectCurrencyFromLocale,
  formatCurrencyAmount
} from '../lib/support';

export type ContributionStatus = 'idle' | 'loading' | 'success' | 'cancelled' | 'error';

type SupportContributionCardProps = {
  onContribute?: (payload: { amount: number; currency: CurrencyCode }) => Promise<void>;
};

export default function SupportContributionCard({ onContribute }: SupportContributionCardProps) {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [selectedPreset, setSelectedPreset] = useState<number | 'custom'>(SUPPORTED_CURRENCIES.USD.presets[1]);
  const [customInput, setCustomInput] = useState<string>(String(SUPPORTED_CURRENCIES.USD.presets[1]));
  const [status, setStatus] = useState<ContributionStatus>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');

  const currencySelectId = useId();
  const customInputId = useId();
  const errorId = useId();

  useEffect(() => {
    const detected = detectCurrencyFromLocale();
    setCurrency(detected);
    const defaultPreset = SUPPORTED_CURRENCIES[detected].presets[1];
    setSelectedPreset(defaultPreset);
    setCustomInput(String(defaultPreset));
  }, []);

  const config = SUPPORTED_CURRENCIES[currency];
  const trimmed = customInput.trim();
  const isValidFormat = /^\d+(\.\d{1,2})?$/.test(trimmed);
  const numericAmount = isValidFormat ? Number(trimmed) : NaN;
  const isAmountValid = Number.isFinite(numericAmount) && numericAmount >= config.minAmount;

  let validationError = '';
  if (trimmed === '') {
    validationError = 'Enter a contribution amount.';
  } else if (!isValidFormat || !Number.isFinite(numericAmount) || numericAmount < 0) {
    validationError = 'Enter a valid positive number (up to 2 decimal places).';
  } else if (numericAmount < config.minAmount) {
    validationError = `Minimum contribution is ${formatCurrencyAmount(config.minAmount, currency)}.`;
  }

  function handleCurrencyChange(nextCurrency: CurrencyCode) {
    setCurrency(nextCurrency);
    const nextPreset = SUPPORTED_CURRENCIES[nextCurrency].presets[1];
    setSelectedPreset(nextPreset);
    setCustomInput(String(nextPreset));
    setStatus('idle');
    setStatusMessage('');
  }

  function handlePresetClick(preset: number) {
    setSelectedPreset(preset);
    setCustomInput(String(preset));
    setStatus('idle');
    setStatusMessage('');
  }

  function handleCustomInputChange(value: string) {
    setSelectedPreset('custom');
    setCustomInput(value);
    setStatus('idle');
    setStatusMessage('');
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!PAYMENTS_ENABLED || !isAmountValid || status === 'loading') return;

    setStatus('loading');
    setStatusMessage('');
    try {
      if (onContribute) {
        await onContribute({ amount: numericAmount, currency });
      }
      setStatus('success');
      setStatusMessage('Thank you for your contribution.');
    } catch {
      setStatus('error');
      setStatusMessage('Unable to start contribution right now. Please try again.');
    }
  }

  const formattedSummary = isAmountValid
    ? `${currency} ${formatCurrencyAmount(numericAmount, currency)}`
    : `${currency} —`;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 shadow-[var(--shadow-sm)]"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
              Choose an optional contribution
            </h2>
            <p className="text-sm text-[var(--color-text-tertiary)]">
              Select a currency and amount.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor={currencySelectId}
              className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]"
            >
              Currency
            </label>
            <select
              id={currencySelectId}
              value={currency}
              onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3 py-2 text-sm font-medium text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
            >
              {CURRENCY_LIST.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="group" aria-label="Preset amounts">
          {config.presets.map((preset) => {
            const isSelected = selectedPreset === preset;
            return (
              <button
                key={preset}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handlePresetClick(preset)}
                className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] ${
                  isSelected
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent-text)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface-raised)] text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)]'
                }`}
              >
                {formatCurrencyAmount(preset, currency)}
              </button>
            );
          })}
        </div>

        <div>
          <label
            htmlFor={customInputId}
            className="block text-sm font-medium text-[var(--color-text-secondary)]"
          >
            Custom amount ({currency})
          </label>
          <input
            id={customInputId}
            type="text"
            inputMode="decimal"
            value={customInput}
            onChange={(e) => handleCustomInputChange(e.target.value)}
            aria-invalid={Boolean(validationError)}
            aria-describedby={validationError ? errorId : undefined}
            placeholder={`Minimum ${config.minAmount}`}
            className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-input-bg)] px-4 py-3 text-base text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] focus:border-[var(--color-accent)] focus:outline-none"
          />
          {validationError && (
            <p id={errorId} role="alert" className="mt-2 text-sm text-[var(--color-error)]">
              {validationError}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-neutral-50)] px-4 py-3">
          <span className="text-sm text-[var(--color-text-tertiary)]">Selected contribution</span>
          <span className="text-base font-semibold text-[var(--color-text-primary)]">
            {formattedSummary}
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="submit"
            disabled={!PAYMENTS_ENABLED || !isAmountValid || status === 'loading'}
            className="w-full rounded-xl bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === 'loading' ? 'Processing...' : 'Continue to Contribute'}
          </button>

          {!PAYMENTS_ENABLED && (
            <p
              role="status"
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-neutral-50)] px-4 py-3 text-xs leading-relaxed text-[var(--color-text-tertiary)]"
            >
              Backend payment processing is coming soon. Contributions are currently disabled while payment integration is being finalized.
            </p>
          )}

          {status === 'success' && statusMessage && (
            <p role="status" className="rounded-xl bg-[var(--color-success-bg)] px-4 py-3 text-sm text-[var(--color-success)]">
              {statusMessage}
            </p>
          )}

          {status === 'error' && statusMessage && (
            <p role="alert" className="rounded-xl bg-[var(--color-error-bg)] px-4 py-3 text-sm text-[var(--color-error)]">
              {statusMessage}
            </p>
          )}

          <p className="text-xs text-[var(--color-text-tertiary)]">
            Final supported currencies and amounts will be validated server-side once payments are enabled.
          </p>
        </div>
      </div>
    </form>
  );
}
