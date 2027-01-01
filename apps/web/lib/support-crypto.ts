import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
  timingSafeEqual
} from 'node:crypto';

const AES_GCM_IV_BYTES = 12;
const AES_GCM_TAG_BYTES = 16;

export class SupportConfigurationError extends Error {
  constructor() {
    super('Support submission configuration is invalid');
    this.name = 'SupportConfigurationError';
  }
}

export type SupportCryptoKeys = {
  encryptionKey: Buffer;
  hmacKey: Buffer;
};

export function loadSupportCryptoKeys(
  env: Record<string, string | undefined> = process.env
): SupportCryptoKeys {
  const encryptionKeyHex = env.SUPPORT_ENCRYPTION_KEY;
  const hmacKeyHex = env.SUPPORT_HMAC_KEY;
  if (
    !encryptionKeyHex ||
    !hmacKeyHex ||
    !/^[a-fA-F0-9]{64}$/.test(encryptionKeyHex) ||
    !/^[a-fA-F0-9]{64}$/.test(hmacKeyHex)
  ) {
    throw new SupportConfigurationError();
  }

  const encryptionKey = Buffer.from(encryptionKeyHex, 'hex');
  const hmacKey = Buffer.from(hmacKeyHex, 'hex');
  if (timingSafeEqual(encryptionKey, hmacKey)) {
    throw new SupportConfigurationError();
  }
  return { encryptionKey, hmacKey };
}

export function normalizeSupportReference(reference: string): string | null {
  const normalized = reference.normalize('NFKC').trim().replace(/[\s-]/g, '').toUpperCase();
  if (!/^(?=.*\d)[A-Z0-9]{8,35}$/.test(normalized)) return null;
  return normalized;
}

export function fingerprintSupportReference(reference: string, hmacKey: Buffer): string {
  return createHmac('sha256', hmacKey).update(reference, 'utf8').digest('hex');
}

export function encryptSupportReference(reference: string, encryptionKey: Buffer): string {
  const iv = randomBytes(AES_GCM_IV_BYTES);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey, iv, {
    authTagLength: AES_GCM_TAG_BYTES
  });
  const encrypted = Buffer.concat([cipher.update(reference, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [
    'v1',
    iv.toString('base64url'),
    tag.toString('base64url'),
    encrypted.toString('base64url')
  ].join('.');
}

export function decryptSupportReference(
  encryptedReference: string,
  encryptionKey: Buffer
): string {
  const parts = encryptedReference.split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') {
    throw new Error('Invalid encrypted reference');
  }

  const [, encodedIv, encodedTag, encodedCiphertext] = parts;
  const iv = Buffer.from(encodedIv, 'base64url');
  const tag = Buffer.from(encodedTag, 'base64url');
  const ciphertext = Buffer.from(encodedCiphertext, 'base64url');
  if (iv.length !== AES_GCM_IV_BYTES || tag.length !== AES_GCM_TAG_BYTES) {
    throw new Error('Invalid encrypted reference');
  }

  const decipher = createDecipheriv('aes-256-gcm', encryptionKey, iv, {
    authTagLength: AES_GCM_TAG_BYTES
  });
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}
