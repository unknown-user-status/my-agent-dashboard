# AI Agent Dashboard

A production-ready Next.js dashboard for managing AI providers, models, agent templates, API keys, and usage analytics. Features encrypted API key storage, connection testing, a prompt playground, and usage analytics.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Auth:** NextAuth.js (Google, GitHub)
- **Database:** PostgreSQL + Prisma ORM
- **UI:** Tailwind CSS + shadcn/ui + Radix UI
- **Charts:** Recharts
- **Encryption:** AES-256-GCM (server-side only)

## Prerequisites

- Node.js 20+
- PostgreSQL database
- Google OAuth credentials (optional)
- GitHub OAuth credentials (optional)

## Environment Variables

Create `.env.local` with the following variables:

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/ai_dashboard?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-random-secret-min-32-chars-long"

# OAuth (optional but recommended)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# Encryption (required for API key storage)
ENCRYPTION_KEY="your-32-byte-hex-key-here-64chars"
```

Generate a secure encryption key:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Setup Instructions

1. **Clone and install dependencies:**
   ```bash
   git clone <repo-url>
   cd my-agent-dashboard
   npm install
   ```

2. **Set up the database:**
   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   ```

3. **Configure environment variables** (see section above).

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open** [http://localhost:3000](http://localhost:3000) and sign in.

## Architecture Overview

- **Server Actions:** All mutations run through authenticated Next.js server actions (`actions.ts`).
- **Provider Adapters:** AI calls are routed through typed adapters in `src/lib/ai/adapters/`. No direct `fetch` to OpenAI/Anthropic/etc. outside adapters.
- **Encryption:** API keys are encrypted with AES-256-GCM before storage. Decryption happens only inside server-side adapters at the point of use.
- **API Keys:** Never return `encryptedKey`, `nonce`, `authTag`, or `iv` to the frontend. Only `keyPreview` (masked) is exposed.
- **Audit Logging:** Usage logs store provider/model names for analytics without storing the actual API key or decrypted secrets.

## Project Structure

```
src/
  app/                    # Next.js App Router
    api/                  # API routes (auth, etc.)
    dashboard/            # Dashboard pages
      providers/          # Provider & API key management
      models/             # Model catalog
      agents/             # Agent templates
      playground/         # AI prompt playground
      usage/              # Usage analytics
  components/             # React components
    providers/            # ProviderCard, ProviderForm, ApiKeyForm
    models/               # ModelCard, ModelForm
    agents/               # AgentCard, AgentForm
    ui/                   # shadcn/ui components
  lib/
    ai/                   # AI router & adapters
    auth.ts               # NextAuth configuration
    encryption-service.ts # AES-256-GCM encryption
    prisma.ts             # Prisma client singleton
  types/                  # Shared TypeScript types
prisma/
  schema.prisma           # Database schema
```

## Security Notes

- `ENCRYPTION_KEY` must be stored in environment variables only.
- All server actions verify the NextAuth session before executing.
- Encrypted secrets are stripped from all API responses.
- Input validation uses Zod schemas.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub.
2. Import the repository on [Vercel](https://vercel.com/new).
3. Add all environment variables in the Vercel dashboard.
4. Add a PostgreSQL database (e.g., Vercel Postgres, Supabase, or Neon).
5. Set the build command to `prisma generate && next build`.

### Other Platforms

Ensure your hosting platform supports:
- Node.js 20+
- PostgreSQL connectivity
- Environment variable injection at build/runtime time

## License

MIT
