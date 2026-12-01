# Zawaj Connect

A private, guided matchmaking service for Muslims seeking marriage. Applicants create a profile, choose a plan
(no payment online — they pay after the consultation) and book a video consultation. Organisers see
applications at `/organisers`.

Runs entirely on Cloudflare's free plan: a Worker serves the React site and the API, and D1 (an EU-only
SQLite database) stores applications.

## Layout

| Path | What |
|---|---|
| `src/` | React website (Vite + Tailwind) |
| `worker/index.ts` | API: `/api/applications`, `/api/slots`, `/api/config`, `/api/generate-bio`, `/api/admin/*` |
| `shared/` | Plans, consultation times and UK-time helpers used by both |
| `migrations/` | D1 database schema |
| `test/` | API tests (run against SQLite) |

## Run locally

```bash
npm install
npx wrangler d1 migrations apply zawaj-connect --local
echo "ADMIN_TOKEN=a-long-random-local-token" > .dev.vars
npm run preview        # http://localhost:8787
```

`npm test` runs the API tests; `npm run typecheck` checks types.

## Deploy

Every push to `main` is tested and then deployed by `.github/workflows/deploy.yml`.
Add these under **Settings → Secrets and variables → Actions → Secrets**:

| Secret | Required | What |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | yes | Cloudflare API token with *Workers Scripts: Edit* and *D1: Edit* |
| `CLOUDFLARE_ACCOUNT_ID` | yes | Your Cloudflare account ID |
| `ADMIN_TOKEN` | yes | Password for `/organisers` (at least 16 characters; use a long random one) |
| `GEMINI_API_KEY` | no | Turns on the optional "inspiration" button for bios |

The first deploy creates the `zawaj-connect` D1 database in the EU jurisdiction.
The site is then live at `https://zawaj-connect.<your-subdomain>.workers.dev`.

## Before launch

- Fill in the contact email (and ICO registration number) in `src/site.ts`.
- Register with the ICO (most UK businesses handling personal data pay the data protection fee).
- Consultation times are in `shared/plans.ts` (`CONSULTATION_TIMES`, UK time).
