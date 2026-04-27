import { defineConfig } from "vitest/config";

const testKey = Buffer.from("x".repeat(32)).toString("base64");

export default defineConfig({
  test: {
    env: {
      ENCRYPTION_KEY: testKey,
    },
    globals: true,
  },
});
