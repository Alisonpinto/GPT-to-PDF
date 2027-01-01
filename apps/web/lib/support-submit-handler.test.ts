import assert from 'node:assert/strict';
import test from 'node:test';
import { NextRequest } from 'next/server';
import {
  createSupportSubmissionHandler,
  SupportSubmissionHandlerDependencies
} from './support-submit-handler';
import { PendingSupportContribution } from './support-submission';

const environment = {
  SUPPORT_ENCRYPTION_KEY: '11'.repeat(32),
  SUPPORT_HMAC_KEY: '22'.repeat(32)
};

const payload = {
  attemptId: '00000000-0000-4000-8000-000000000001',
  amountPaise: 4_900,
  currency: 'INR',
  referenceNumber: 'ABCD12345678'
};

function createRequest(
  body: unknown,
  headers: Record<string, string> = {}
): NextRequest {
  return new NextRequest('https://gpttopdf.example/api/support/submit', {
    method: 'POST',
    headers: {
      origin: 'https://gpttopdf.example',
      'content-type': 'application/json',
      ...headers
    },
    body: JSON.stringify(body)
  });
}

function createDependencies(
  overrides: Partial<SupportSubmissionHandlerDependencies> = {}
) {
  const loggedErrorTypes: string[] = [];
  let persisted: PendingSupportContribution | null = null;
  const dependencies: SupportSubmissionHandlerDependencies = {
    env: environment,
    getClientIp: () => '127.0.0.1',
    enforceRateLimit: async () => ({
      success: true,
      retryAfterSeconds: 0
    }),
    persist: async (data) => {
      persisted = data;
      return 'saved';
    },
    logFailure: (errorType) => loggedErrorTypes.push(errorType),
    ...overrides
  };
  return {
    dependencies,
    loggedErrorTypes,
    getPersisted: () => persisted
  };
}

test('submits encrypted pending data and returns only a safe acknowledgment', async () => {
  const mock = createDependencies();
  const handler = createSupportSubmissionHandler(mock.dependencies);
  const response = await handler(createRequest(payload));
  const responseBody = await response.text();
  const saved = mock.getPersisted();

  assert.equal(response.status, 200);
  assert.match(responseBody, /Submitted for verification/);
  assert.doesNotMatch(responseBody, /ABCD12345678|encryptedReference|referenceHash/);
  assert.equal(saved?.displayName, null);
  assert.equal(saved?.isPublic, false);
  assert.notEqual(saved?.encryptedReference, payload.referenceNumber);
  assert.notEqual(saved?.referenceHash, payload.referenceNumber);
  assert.deepEqual(mock.loggedErrorTypes, []);
});

test('rate limits submissions before parsing or persistence', async () => {
  let persistCalled = false;
  const mock = createDependencies({
    enforceRateLimit: async () => ({ success: false, retryAfterSeconds: 42 }),
    persist: async () => {
      persistCalled = true;
      return 'saved';
    }
  });
  const response = await createSupportSubmissionHandler(mock.dependencies)(
    createRequest(payload)
  );

  assert.equal(response.status, 429);
  assert.equal(response.headers.get('retry-after'), '42');
  assert.equal(persistCalled, false);
  assert.doesNotMatch(await response.text(), /ABCD12345678/);
});

test('fails closed when the distributed rate limiter is unavailable', async () => {
  let persistCalled = false;
  const mock = createDependencies({
    enforceRateLimit: async () => ({
      success: false,
      unavailable: true,
      retryAfterSeconds: 30
    }),
    persist: async () => {
      persistCalled = true;
      return 'saved';
    }
  });
  const response = await createSupportSubmissionHandler(mock.dependencies)(
    createRequest(payload)
  );

  assert.equal(response.status, 503);
  assert.equal(persistCalled, false);
});

test('rejects cross-origin requests', async () => {
  const mock = createDependencies();
  const response = await createSupportSubmissionHandler(mock.dependencies)(
    createRequest(payload, { origin: 'https://attacker.example' })
  );

  assert.equal(response.status, 403);
  assert.equal(mock.getPersisted(), null);
});

test('fails closed when encryption configuration is missing', async () => {
  let rateLimitCalled = false;
  const mock = createDependencies({
    env: {},
    enforceRateLimit: async () => {
      rateLimitCalled = true;
      return { success: true, retryAfterSeconds: 0 };
    }
  });
  const response = await createSupportSubmissionHandler(mock.dependencies)(
    createRequest(payload)
  );

  assert.equal(response.status, 503);
  assert.equal(rateLimitCalled, false);
  assert.doesNotMatch(await response.text(), /SUPPORT_ENCRYPTION_KEY|ABCD12345678/);
});

test('returns safe errors and logs only an error type when persistence fails', async () => {
  const mock = createDependencies({
    persist: async () => {
      throw new Error(`database failed for reference ${payload.referenceNumber} and secret`);
    }
  });
  const response = await createSupportSubmissionHandler(mock.dependencies)(
    createRequest(payload)
  );
  const responseBody = await response.text();

  assert.equal(response.status, 503);
  assert.doesNotMatch(responseBody, /ABCD12345678|secret|database failed/);
  assert.deepEqual(mock.loggedErrorTypes, ['Error']);
});

test('duplicate constraints return generic responses without exposing transaction details', async () => {
  const mock = createDependencies({
    persist: async () => {
      throw Object.assign(new Error(`unique UTR ${payload.referenceNumber}`), { code: 'P2002' });
    }
  });
  const response = await createSupportSubmissionHandler(mock.dependencies)(
    createRequest(payload)
  );
  const responseBody = await response.text();

  assert.equal(response.status, 409);
  assert.doesNotMatch(responseBody, /ABCD12345678|unique UTR/);
  assert.deepEqual(mock.loggedErrorTypes, []);
});
