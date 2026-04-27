<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# Security & Architecture Rules

## API Key Security

- **Never hardcode API keys.** All API keys must be stored in the database and encrypted.
- **Never expose full API keys to the frontend.** The UI must only display masked keys (`sk-ab...cd`).
- **API keys must only be decrypted server-side when making provider requests.** Decryption happens only at the point of use inside server-side provider adapters.
- **API keys must be encrypted at rest using AES-256-GCM.** Every key is stored with its IV and auth tag.
- **All secrets must come from environment variables.** The `ENCRYPTION_KEY` and OAuth credentials must never be committed.

## Provider Architecture

- **All provider calls must go through a server-side provider adapter.** Adapters live in `src/lib/providers/` and expose a typed interface. No direct `fetch` to OpenAI/Anthropic/etc. outside adapters.
- **All API responses must avoid returning sensitive values.** Route handlers and server actions must strip `encryptedKey`, `iv`, and `authTag` before JSON serialization.

## Type Safety

- **Use TypeScript types for all provider, model, agent, and usage objects.** Define interfaces in `src/types/` and use them across the stack. Avoid `any`.

## Code Quality

- **Use clean, maintainable, production-ready code.** Favor composition, small functions, and clear naming.
- **Add comments where security decisions are important.** Explain *why* a choice is secure, not just *what* it does.
