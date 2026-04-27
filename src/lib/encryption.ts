import { randomBytes, createCipheriv, createDecipheriv } from "crypto";

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;

if (!ENCRYPTION_KEY) {
  throw new Error("ENCRYPTION_KEY environment variable is required");
}

// Derive a 32-byte key from the base64-encoded ENCRYPTION_KEY
const key = Buffer.from(ENCRYPTION_KEY, "base64");
if (key.length !== 32) {
  throw new Error("ENCRYPTION_KEY must be 32 bytes when decoded from base64");
}

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;

export interface EncryptedData {
  encrypted: string;
  nonce: string;
  authTag: string;
}

export function encrypt(text: string): EncryptedData {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(text, "utf8", "base64");
  encrypted += cipher.final("base64");

  const authTag = cipher.getAuthTag();

  return {
    encrypted,
    nonce: iv.toString("base64"),
    authTag: authTag.toString("base64"),
  };
}

export function decrypt(encryptedData: EncryptedData): string {
  const iv = Buffer.from(encryptedData.nonce, "base64");
  const authTag = Buffer.from(encryptedData.authTag, "base64");

  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(encryptedData.encrypted, "base64", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}

export function maskKey(key: string): string {
  if (key.length <= 8) {
    return "****";
  }
  return key.slice(0, 4) + "..." + key.slice(-4);
}
