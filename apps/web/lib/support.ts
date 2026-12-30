export const PAYMENTS_ENABLED = false;

export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP';

export type CurrencyConfig = {
  code: CurrencyCode;
  label: string;
  locale: string;
  presets: readonly number[];
  minAmount: number;
};

export const SUPPORTED_CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: {
    code: 'USD',
    label: 'USD ($)',
    locale: 'en-US',
    presets: [3, 5, 10, 25],
    minAmount: 1
  },
  INR: {
    code: 'INR',
    label: 'INR (₹)',
    locale: 'en-IN',
    presets: [100, 250, 500, 1000],
    minAmount: 10
  },
  EUR: {
    code: 'EUR',
    label: 'EUR (€)',
    locale: 'de-DE',
    presets: [3, 5, 10, 25],
    minAmount: 1
  },
  GBP: {
    code: 'GBP',
    label: 'GBP (£)',
    locale: 'en-GB',
    presets: [3, 5, 10, 25],
    minAmount: 1
  }
};

export const CURRENCY_LIST: CurrencyConfig[] = Object.values(SUPPORTED_CURRENCIES);

export function detectCurrencyFromLocale(): CurrencyCode {
  if (typeof navigator === 'undefined') return 'USD';
  const lang = (navigator.language || '').toLowerCase();
  if (lang.includes('-in') || lang === 'hi' || lang === 'mr' || lang === 'ta' || lang === 'te') {
    return 'INR';
  }
  if (lang.includes('-gb') || lang === 'en-gb') {
    return 'GBP';
  }
  if (
    lang.includes('-de') ||
    lang.includes('-fr') ||
    lang.includes('-es') ||
    lang.includes('-it') ||
    lang.includes('-nl')
  ) {
    return 'EUR';
  }
  return 'USD';
}

export function formatCurrencyAmount(amount: number, currency: CurrencyCode): string {
  const config = SUPPORTED_CURRENCIES[currency];
  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2
  }).format(amount);
}
