import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getSupportAmountLimits,
  PendingSupportContribution,
  persistPendingSupportContribution,
  SupportContributionTransaction,
  validateSupportSubmission
} from './support-submission';
import { SupportConfigurationError } from './support-crypto';

const limits = { minAmountPaise: 100, maxAmountPaise: 1_000_000 };
const validInput = {
  attemptId: '00000000-0000-4000-8000-000000000001',
  amountPaise: 4_900,
  referenceNumber: 'abcd-1234-5678'
};

test('loads bounded, configurable limits in integer paise', () => {
  assert.deepEqual(getSupportAmountLimits({}), {
    minAmountPaise: 100,
    maxAmountPaise: 10_000_000
  });
  assert.deepEqual(getSupportAmountLimits({
    SUPPORT_MIN_AMOUNT_PAISE: '250',
    SUPPORT_MAX_AMOUNT_PAISE: '50000'
  }), {
    minAmountPaise: 250,
    maxAmountPaise: 50_000
  });
  assert.throws(
    () => getSupportAmountLimits({
      SUPPORT_MIN_AMOUNT_PAISE: '1000',
      SUPPORT_MAX_AMOUNT_PAISE: '100'
    }),
    SupportConfigurationError
  );
});

type MockContribution = PendingSupportContribution & {
  id: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
};

function createMockTransaction(initial: MockContribution[] = []) {
  const contributions = [...initial];
  const transaction: SupportContributionTransaction = {
    async findByAttemptId(attemptId) {
      const record = contributions.find((item) => item.attemptId === attemptId);
      return record ? { id: record.id, status: record.status } : null;
    },
    async hasVerifiedReference(referenceHash) {
      return contributions.some(
        (item) => item.status === 'VERIFIED' && item.referenceHash === referenceHash
      );
    },
    async updatePending(id, data) {
      const index = contributions.findIndex((item) => item.id === id);
      assert.notEqual(index, -1);
      contributions[index] = { ...data, id, status: 'PENDING' };
    },
    async createPending(data) {
      contributions.push({ ...data, id: `record-${contributions.length}`, status: 'PENDING' });
    }
  };
  return { transaction, contributions };
}

function validContribution(overrides: Partial<PendingSupportContribution> = {}): PendingSupportContribution {
  return {
    attemptId: validInput.attemptId,
    displayName: null,
    amountPaise: validInput.amountPaise,
    currency: 'INR',
    provider: 'UPI',
    referenceHash: 'a'.repeat(64),
    encryptedReference: 'v1.iv.tag.ciphertext',
    isPublic: false,
    ...overrides
  };
}

test('validates paise amounts and normalizes references without accepting invalid input', () => {
  const valid = validateSupportSubmission(validInput, limits);
  assert.equal(valid?.amountPaise, 4_900);
  assert.equal(valid?.referenceNumber, 'ABCD12345678');
  assert.equal(valid?.currency, 'INR');

  for (const invalid of [
    { ...validInput, amountPaise: 0 },
    { ...validInput, amountPaise: 1.5 },
    { ...validInput, amountPaise: 99 },
    { ...validInput, amountPaise: 1_000_001 },
    { ...validInput, currency: 'USD' },
    { ...validInput, referenceNumber: 'not-a-reference' },
    { ...validInput, extra: 'not allowed' }
  ]) {
    assert.equal(validateSupportSubmission(invalid, limits), null);
  }
});

test('defaults to anonymous and private; publication requires explicit consent and a name', () => {
  const anonymous = validateSupportSubmission(
    { ...validInput, displayName: 'Not retained' },
    limits
  );
  assert.equal(anonymous?.isPublic, false);
  assert.equal(anonymous?.displayName, undefined);

  const publicSubmission = validateSupportSubmission({
    ...validInput,
    anonymous: false,
    leaderboardConsent: true,
    displayName: 'Supporter'
  }, limits);
  assert.equal(publicSubmission?.isPublic, true);
  assert.equal(publicSubmission?.displayName, 'Supporter');

  assert.equal(validateSupportSubmission({
    ...validInput,
    anonymous: false,
    leaderboardConsent: true
  }, limits), null);
  assert.equal(validateSupportSubmission({
    ...validInput,
    anonymous: false,
    leaderboardConsent: false,
    displayName: 'Private supporter'
  }, limits)?.isPublic, false);
});

test('updates one pending record for repeated attempts instead of creating duplicates', async () => {
  const existing = {
    ...validContribution(),
    id: 'existing-id',
    status: 'PENDING' as const
  };
  const { transaction, contributions } = createMockTransaction([existing]);
  const result = await persistPendingSupportContribution(transaction, validContribution({
    referenceHash: 'b'.repeat(64),
    encryptedReference: 'v1.new.iv.tag'
  }));

  assert.equal(result, 'saved');
  assert.equal(contributions.length, 1);
  assert.equal(contributions[0].referenceHash, 'b'.repeat(64));
  assert.equal(contributions[0].status, 'PENDING');
});

test('pending claims do not reserve a reference against a legitimate attempt', async () => {
  const { transaction, contributions } = createMockTransaction([
    {
      ...validContribution(),
      id: 'fake-pending',
      status: 'PENDING'
    }
  ]);
  const result = await persistPendingSupportContribution(
    transaction,
    validContribution({ attemptId: '00000000-0000-4000-8000-000000000002' })
  );

  assert.equal(result, 'saved');
  assert.equal(contributions.length, 2);
});

test('blocks duplicate verified references and never overwrites a verified attempt', async () => {
  const verified = {
    ...validContribution(),
    id: 'verified-record',
    status: 'VERIFIED' as const
  };
  const { transaction, contributions } = createMockTransaction([verified]);

  const duplicateReference = await persistPendingSupportContribution(
    transaction,
    validContribution({ attemptId: '00000000-0000-4000-8000-000000000002' })
  );
  const duplicateAttempt = await persistPendingSupportContribution(
    transaction,
    validContribution({ encryptedReference: 'v1.changed.iv.tag' })
  );

  assert.equal(duplicateReference, 'duplicate-verified-reference');
  assert.equal(duplicateAttempt, 'already-verified');
  assert.equal(contributions.length, 1);
  assert.equal(contributions[0].status, 'VERIFIED');
});
