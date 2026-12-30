'use client';

export const CONSENT_REOPEN_EVENT = 'gpttopdf:reopen-consent';

export default function CookiePreferencesButton() {
  function reopenCookieNotice() {
    try {
      window.localStorage.removeItem('gpttopdf-cookie-consent');
    } catch {
      // Removing the stored decision is best-effort; the banner still reopens.
    }
    window.dispatchEvent(new Event(CONSENT_REOPEN_EVENT));
  }

  return (
    <button
      type="button"
      onClick={reopenCookieNotice}
      className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
    >
      Review cookie preferences
    </button>
  );
}
