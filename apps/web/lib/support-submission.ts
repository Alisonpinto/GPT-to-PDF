import { z } from 'zod';
import { normalizeSupportReference, SupportConfigurationError } from './support-crypto';

const DEFAULT_MIN_AMOUNT_PAISE = 100;
const DEFAULT_MAX_AMOUNT_PAISE = 10_000_000;
const MAX_CONFIGURABLE_AMOUNT_PAISE = 100_000_000;

export type SupportAmountLimits = {
  minAmountPaise: number;
  maxAmountPaise: number;
};

export function getSupportAmountLimits(
  env: Record<string, string | undefined> = process.env
): SupportAmountLimits {
  function readLimit(name: string, fallback: number): number {
    const raw = env[name];
    if (raw === undefined) return fallback;
    if (!/^[1-9]\d*$/.test(raw)) throw new SupportConfigurationError();
    const value = Number(raw);
    if (!Number.isSafeInteger(value) || value > MAX_CONFIGURABLE_AMOUNT_PAISE) {
      throw new SupportConfigurationError();
    }
    return value;
  }

  const limits = {
    minAmountPaise: readLimit('SUPPORT_MIN_AMOUNT_PAISE', DEFAULT_MIN_AMOUNT_PAISE),
    maxAmountPaise: readLimit('SUPPORT_MAX_AMOUNT_PAISE', DEFAULT_MAX_AMOUNT_PAISE)
  };
  if (limits.minAmountPaise > limits.maxAmountPaise) {
    throw new SupportConfigurationError();
  }
  return limits;
}

export type ValidatedSupportSubmission = {
  attemptId: string;
  amountPaise: number;
  currency: 'INR';
  displayName?: string;
  referenceNumber: string;
  anonymous: boolean;
  leaderboardConsent: boolean;
  isPublic: boolean;
};

export function validateSupportSubmission(
  input: unknown,
  limits: SupportAmountLimits
): ValidatedSupportSubmission | null {
  const schema = z.object({
    attemptId: z.string().uuid(),
    amountPaise: z.number()
      .int()
      .min(limits.minAmountPaise)
      .max(limits.maxAmountPaise),
    currency: z.literal('INR').default('INR'),
    displayName: z.string().trim().max(80).optional(),
    referenceNumber: z.string()
      .trim()
      .min(1)
      .max(80)
      .transform(normalizeSupportReference)
      .pipe(z.string()),
    anonymous: z.boolean().default(true),
    leaderboardConsent: z.boolean().default(false)
  }).strict();
  const parsed = schema.safeParse(input);
  if (!parsed.success) return null;

  const isPublic = !parsed.data.anonymous && parsed.data.leaderboardConsent;
  const displayName = parsed.data.anonymous
    ? undefined
    : parsed.data.displayName || undefined;
  if (isPublic && !displayName) return null;

  return {
    ...parsed.data,
    displayName,
    isPublic
  };
}

export type PendingSupportContribution = {
  attemptId: string;
  displayName: string | null;
  amountPaise: number;
  currency: 'INR';
  provider: 'UPI';
  referenceHash: string;
  encryptedReference: string;
  isPublic: boolean;
};

type ExistingContribution = {
  id: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
};

export type SupportContributionTransaction = {
  findByAttemptId(attemptId: string): Promise<ExistingContribution | null>;
  hasVerifiedReference(referenceHash: string): Promise<boolean>;
  updatePending(id: string, data: PendingSupportContribution): Promise<void>;
  createPending(data: PendingSupportContribution): Promise<void>;
};

export type PendingContributionResult =
  | 'saved'
  | 'already-verified'
  | 'duplicate-verified-reference';

export async function persistPendingSupportContribution(
  transaction: SupportContributionTransaction,
  data: PendingSupportContribution
): Promise<PendingContributionResult> {
  const existing = await transaction.findByAttemptId(data.attemptId);
  if (existing?.status === 'VERIFIED') return 'already-verified';
  if (await transaction.hasVerifiedReference(data.referenceHash)) {
    return 'duplicate-verified-reference';
  }

  if (existing) {
    await transaction.updatePending(existing.id, data);
  } else {
    await transaction.createPending(data);
  }
  return 'saved';
}
