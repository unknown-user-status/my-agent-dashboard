import { randomBytes, createCipheriv, createDecipheriv } from "crypto";

const ENCRYPTION_MASTER_KEY = process.env.ENCRYPTION_KEY;

if (!ENCRYPTION_MASTER_KEY) {
  throw new Error(
    "ENCRYPTION_KEY environment variable is required for API key encryption"
  );
}

const key = Buffer.from(ENCRYPTION_MASTER_KEY, "base64");
if (key.length !== 32) {
  throw new Error(
    "ENCRYPTION_KEY must decode to exactly 32 bytes for AES-256-GCM"
  );
}

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;

export interface EncryptedSecret {
  encryptedValue: string;
  nonce: string;
  authTag: string;
}

/**
 * Encrypt a plaintext secret using AES-256-GCM.
 * The master key is loaded once at module initialization and never logged.
 */
export function encryptSecret(plainText: string): EncryptedSecret {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(plainText, "utf8", "base64");
  encrypted += cipher.final("base64");

  const authTag = cipher.getAuthTag();

  return {
    encryptedValue: encrypted,
    nonce: iv.toString("base64"),
    authTag: authTag.toString("base64"),
  };
}

/**
 * Decrypt a secret using AES-256-GCM.
 * Requires the encrypted ciphertext, nonce (IV), and auth tag.
 * Never logs the plaintext result.
 */
export function decryptSecret(
  encryptedValue: string,
  nonce: string,
  authTag: string
): string {
  const iv = Buffer.from(nonce, "base64");
  const tag = Buffer.from(authTag, "base64");

  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  let decrypted = decipher.update(encryptedValue, "base64", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}

/**
 * Create a masked preview of an API key for display in the UI.
 * Never exposes the full key. Example: sk-...abcd
 */
export function createKeyPreview(apiKey: string): string {
  if (apiKey.length <= 8) {
    return "****";
  }
  return apiKey.slice(0, 4) + "..." + apiKey.slice(-4);
}
