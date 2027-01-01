import { NextRequest, NextResponse } from 'next/server';
import {
  encryptSupportReference,
  fingerprintSupportReference,
  loadSupportCryptoKeys
} from './support-crypto';
import type { SupportCryptoKeys } from './support-crypto';
import {
  getSupportAmountLimits,
  validateSupportSubmission
} from './support-submission';
import type {
  PendingSupportContribution,
  PendingContributionResult,
  SupportAmountLimits
} from './support-submission';
import { readJsonBodyWithLimit } from './security';

const MAX_SUPPORT_BODY_BYTES = 8 * 1024;

type RateLimitResult = {
  success: boolean;
  retryAfterSeconds: number;
  unavailable?: boolean;
};

export type SupportSubmissionHandlerDependencies = {
  env: Record<string, string | undefined>;
  getClientIp: (request: NextRequest) => string;
  enforceRateLimit: (ip: string) => Promise<RateLimitResult>;
  persist: (data: PendingSupportContribution) => Promise<PendingContributionResult>;
  logFailure: (errorType: string) => void;
};

function jsonResponse(status: number, payload: Record<string, unknown>, headers: Record<string, string> = {}) {
  return NextResponse.json(payload, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      ...headers
    }
  });
}

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  const fetchSite = request.headers.get('sec-fetch-site');
  if (!origin || (fetchSite && fetchSite !== 'same-origin')) return false;

  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.origin === origin && parsedOrigin.origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function errorType(error: unknown): string {
  return error instanceof Error ? error.name : typeof error;
}

function isPrismaUniqueConstraintError(error: unknown): boolean {
  if (!error || typeof error !== 'object' || !('code' in error)) return false;
  return error.code === 'P2002';
}

export function createSupportSubmissionHandler(
  dependencies: SupportSubmissionHandlerDependencies
) {
  return async function handleSupportSubmission(request: NextRequest): Promise<Response> {
    if (request.signal.aborted) {
      return jsonResponse(499, { error: 'Submission cancelled.' });
    }

    if (!isSameOrigin(request)) {
      return jsonResponse(403, { error: 'Submission could not be accepted.' });
    }

    const contentType = request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
    if (contentType !== 'application/json') {
      return jsonResponse(415, { error: 'Invalid submission.' });
    }

    let cryptoKeys: SupportCryptoKeys;
    let amountLimits: SupportAmountLimits;
    try {
      cryptoKeys = loadSupportCryptoKeys(dependencies.env);
      amountLimits = getSupportAmountLimits(dependencies.env);
    } catch (error) {
      dependencies.logFailure(errorType(error));
      return jsonResponse(503, { error: 'Submissions are temporarily unavailable.' });
    }

    let rateLimit: RateLimitResult;
    try {
      rateLimit = await dependencies.enforceRateLimit(dependencies.getClientIp(request));
    } catch (error) {
      dependencies.logFailure(errorType(error));
      return jsonResponse(503, { error: 'Submissions are temporarily unavailable.' });
    }
    if (!rateLimit.success) {
      return jsonResponse(
        rateLimit.unavailable ? 503 : 429,
        { error: 'Please wait and try again later.' },
        { 'Retry-After': String(rateLimit.retryAfterSeconds) }
      );
    }

    let bodyResult: Awaited<ReturnType<typeof readJsonBodyWithLimit>>;
    try {
      bodyResult = await readJsonBodyWithLimit(request, MAX_SUPPORT_BODY_BYTES, request.signal);
    } catch (error) {
      dependencies.logFailure(errorType(error));
      return jsonResponse(400, { error: 'Invalid submission.' });
    }
    if (bodyResult.cancelled || request.signal.aborted) {
      return jsonResponse(499, { error: 'Submission cancelled.' });
    }
    if (!bodyResult.ok) {
      return jsonResponse(
        bodyResult.tooLarge ? 413 : 400,
        { error: bodyResult.tooLarge ? 'Submission is too large.' : 'Invalid submission.' }
      );
    }

    const submission = validateSupportSubmission(bodyResult.data, amountLimits);
    if (!submission) {
      return jsonResponse(400, { error: 'Invalid submission.' });
    }

    let data: PendingSupportContribution;
    try {
      data = {
        attemptId: submission.attemptId,
        displayName: submission.displayName ?? null,
        amountPaise: submission.amountPaise,
        currency: 'INR',
        provider: 'UPI',
        referenceHash: fingerprintSupportReference(
          submission.referenceNumber,
          cryptoKeys.hmacKey
        ),
        encryptedReference: encryptSupportReference(
          submission.referenceNumber,
          cryptoKeys.encryptionKey
        ),
        isPublic: submission.isPublic
      };
    } catch (error) {
      dependencies.logFailure(errorType(error));
      return jsonResponse(503, { error: 'Submissions are temporarily unavailable.' });
    }

    if (request.signal.aborted) {
      return jsonResponse(499, { error: 'Submission cancelled.' });
    }

    let result: PendingContributionResult;
    try {
      result = await dependencies.persist(data);
    } catch (error) {
      if (isPrismaUniqueConstraintError(error)) {
        return jsonResponse(409, { error: 'Unable to submit this contribution.' });
      }
      dependencies.logFailure(errorType(error));
      return jsonResponse(503, { error: 'Submissions are temporarily unavailable.' });
    }

    if (result !== 'saved') {
      return jsonResponse(409, { error: 'Unable to submit this contribution.' });
    }

    return jsonResponse(200, { ok: true, message: 'Submitted for verification.' });
  };
}
