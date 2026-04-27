import { describe, it, expect } from "vitest";
import {
  encryptSecret,
  decryptSecret,
  createKeyPreview,
} from "./encryption-service";

describe("encryption-service", () => {
  describe("encryptSecret", () => {
    it("returns encryptedValue, nonce, and authTag", () => {
      const result = encryptSecret("my-secret-api-key");

      expect(result).toHaveProperty("encryptedValue");
      expect(result).toHaveProperty("nonce");
      expect(result).toHaveProperty("authTag");

      expect(typeof result.encryptedValue).toBe("string");
      expect(typeof result.nonce).toBe("string");
      expect(typeof result.authTag).toBe("string");

      expect(result.encryptedValue.length).toBeGreaterThan(0);
      expect(result.nonce.length).toBeGreaterThan(0);
      expect(result.authTag.length).toBeGreaterThan(0);
    });

    it("produces different output for the same plaintext", () => {
      const result1 = encryptSecret("same-plaintext");
      const result2 = encryptSecret("same-plaintext");

      expect(result1.encryptedValue).not.toBe(result2.encryptedValue);
      expect(result1.nonce).not.toBe(result2.nonce);
      expect(result1.authTag).not.toBe(result2.authTag);
    });
  });

  describe("decryptSecret", () => {
    it("decrypts an encrypted secret back to the original plaintext", () => {
      const plainText = "sk-live-1234567890abcdef";
      const encrypted = encryptSecret(plainText);

      const decrypted = decryptSecret(
        encrypted.encryptedValue,
        encrypted.nonce,
        encrypted.authTag
      );

      expect(decrypted).toBe(plainText);
    });

    it("throws when authTag is tampered with", () => {
      const plainText = "secret";
      const encrypted = encryptSecret(plainText);

      const tamperedAuthTag = encrypted.authTag
        .split("")
        .map((c, i) => (i === 0 ? (c === "A" ? "B" : "A") : c))
        .join("");

      expect(() =>
        decryptSecret(encrypted.encryptedValue, encrypted.nonce, tamperedAuthTag)
      ).toThrow();
    });

    it("throws when nonce is tampered with", () => {
      const plainText = "secret";
      const encrypted = encryptSecret(plainText);

      const tamperedNonce = encrypted.nonce
        .split("")
        .map((c, i) => (i === 0 ? (c === "A" ? "B" : "A") : c))
        .join("");

      expect(() =>
        decryptSecret(
          encrypted.encryptedValue,
          tamperedNonce,
          encrypted.authTag
        )
      ).toThrow();
    });
  });

  describe("createKeyPreview", () => {
    it("masks the middle of a long key", () => {
      const key = "sk-live-1234567890abcdef";
      const preview = createKeyPreview(key);

      expect(preview).toBe("sk-l...cdef");
    });

    it("returns **** for short keys", () => {
      expect(createKeyPreview("abc")).toBe("****");
      expect(createKeyPreview("12345678")).toBe("****");
    });

    it("never returns the full key", () => {
      const key = "sk-live-1234567890abcdef";
      const preview = createKeyPreview(key);

      expect(preview).not.toBe(key);
      expect(preview.length).toBeLessThan(key.length);
    });
  });
});
