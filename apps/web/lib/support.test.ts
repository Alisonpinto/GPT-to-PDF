import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildGenericUpiIntentUrl,
  buildUpiPayUrl,
  isRecentPaymentAttempt,
  PAYMENT_ATTEMPT_MAX_AGE_MS,
  type PaymentAttempt
} from './support';

test('builds an encoded UPI payment link and generic Android intent', () => {
  const payUrl = buildUpiPayUrl('support@example', 'GPT to PDF', 49);
  const parsedUrl = new URL(payUrl);

  assert.equal(parsedUrl.protocol, 'upi:');
  assert.equal(parsedUrl.hostname, 'pay');
  assert.equal(parsedUrl.searchParams.get('pa'), 'support@example');
  assert.equal(parsedUrl.searchParams.get('pn'), 'GPT to PDF');
  assert.equal(parsedUrl.searchParams.get('am'), '49');
  assert.equal(parsedUrl.searchParams.get('cu'), 'INR');
  assert.match(buildGenericUpiIntentUrl(payUrl), /^intent:\/\/pay\?/);
  assert.match(buildGenericUpiIntentUrl(payUrl), /#Intent;scheme=upi;end$/);
});

test('accepts only unexpired payment attempts', () => {
  const now = 1_800_000_000_000;
  const attempt: PaymentAttempt = {
    id: 'attempt-id',
    amount: 49,
    timestamp: now - PAYMENT_ATTEMPT_MAX_AGE_MS
  };

  assert.equal(isRecentPaymentAttempt(attempt, now), true);
  assert.equal(isRecentPaymentAttempt({ ...attempt, timestamp: now + 1 }, now), false);
  assert.equal(isRecentPaymentAttempt({ ...attempt, timestamp: now - PAYMENT_ATTEMPT_MAX_AGE_MS - 1 }, now), false);
});
