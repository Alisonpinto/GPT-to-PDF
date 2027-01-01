import assert from 'node:assert/strict';
import test from 'node:test';
import {
  decryptSupportReference,
  encryptSupportReference,
  fingerprintSupportReference,
  loadSupportCryptoKeys,
  normalizeSupportReference,
  SupportConfigurationError
} from './support-crypto';

const encryptionKey = '11'.repeat(32);
const hmacKey = '22'.repeat(32);

test('normalizes and validates UTR/reference values', () => {
  assert.equal(normalizeSupportReference(' abcd-1234-5678 '), 'ABCD12345678');
  assert.equal(normalizeSupportReference('１２３４５６７８'), '12345678');
  assert.equal(normalizeSupportReference('ABCDEFGH'), null);
  assert.equal(normalizeSupportReference('1234'), null);
  assert.equal(normalizeSupportReference('12345678/reference'), null);
});

test('fails closed unless two distinct 32-byte support keys are configured', () => {
  assert.throws(
    () => loadSupportCryptoKeys({}),
    SupportConfigurationError
  );
  assert.throws(
    () => loadSupportCryptoKeys({
      SUPPORT_ENCRYPTION_KEY: encryptionKey,
      SUPPORT_HMAC_KEY: encryptionKey
    }),
    SupportConfigurationError
  );
  assert.doesNotThrow(() => loadSupportCryptoKeys({
    SUPPORT_ENCRYPTION_KEY: encryptionKey,
    SUPPORT_HMAC_KEY: hmacKey
  }));
});

test('AES-256-GCM references round-trip, use unique IVs and reject tampering', () => {
  const key = Buffer.from(encryptionKey, 'hex');
  const reference = 'ABCD12345678';
  const encrypted = encryptSupportReference(reference, key);
  const encryptedAgain = encryptSupportReference(reference, key);

  assert.equal(decryptSupportReference(encrypted, key), reference);
  assert.notEqual(encrypted, encryptedAgain);

  const parts = encrypted.split('.');
  const ciphertext = Buffer.from(parts[3], 'base64url');
  ciphertext[0] ^= 1;
  parts[3] = ciphertext.toString('base64url');
  assert.throws(() => decryptSupportReference(parts.join('.'), key));
});

test('reference fingerprints are keyed and stable', () => {
  const reference = 'ABCD12345678';
  const firstKey = Buffer.from(encryptionKey, 'hex');
  const secondKey = Buffer.from(hmacKey, 'hex');

  assert.equal(
    fingerprintSupportReference(reference, firstKey),
    fingerprintSupportReference(reference, firstKey)
  );
  assert.notEqual(
    fingerprintSupportReference(reference, firstKey),
    fingerprintSupportReference(reference, secondKey)
  );
});
