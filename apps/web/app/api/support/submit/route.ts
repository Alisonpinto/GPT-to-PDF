import { db } from '@repo/db';
import { enforceSupportRateLimit } from '../../../../lib/abuse-protection';
import { logSecurityEvent, getClientIp } from '../../../../lib/security';
import {
  createSupportSubmissionHandler
} from '../../../../lib/support-submit-handler';
import {
  PendingSupportContribution,
  persistPendingSupportContribution,
  SupportContributionTransaction
} from '../../../../lib/support-submission';

export const runtime = 'nodejs';

const handleSupportSubmission = createSupportSubmissionHandler({
  env: process.env,
  getClientIp,
  enforceRateLimit: enforceSupportRateLimit,
  persist: (data: PendingSupportContribution) =>
    db.$transaction(async (transaction) => {
      const contributionTransaction: SupportContributionTransaction = {
        findByAttemptId: async (attemptId) => {
          const existing = await transaction.supportContribution.findUnique({
            where: { attemptId },
            select: { id: true, status: true }
          });
          return existing;
        },
        hasVerifiedReference: async (referenceHash) => {
          const existing = await transaction.supportContribution.findFirst({
            where: { referenceHash, status: 'VERIFIED' },
            select: { id: true }
          });
          return Boolean(existing);
        },
        updatePending: async (id, pendingData) => {
          await transaction.supportContribution.update({
            where: { id },
            data: {
              ...pendingData,
              status: 'PENDING',
              verifiedAt: null,
              verifiedBy: null
            }
          });
        },
        createPending: async (pendingData) => {
          await transaction.supportContribution.create({
            data: {
              ...pendingData,
              status: 'PENDING'
            }
          });
        }
      };

      return persistPendingSupportContribution(contributionTransaction, data);
    }),
  logFailure: (errorType) => {
    logSecurityEvent('error', 'BACKGROUND_OPERATION_FAILED', {
      operation: 'support_contribution_submission',
      errorType
    });
  }
});

export const POST = handleSupportSubmission;
