# vibe-leme

`vibe-leme` is a Next.js MVP that turns one natural-language prompt into a deployable single-page website.

## What is implemented

- Full async pipeline: `normalize -> generate -> validate -> repair -> deploy`
- Retry + guardrails: up to `MAX_REPAIR_ATTEMPTS`, hard timeout via `PIPELINE_TIMEOUT_MS`
- Security validation for generated code (no external script URL, no iframe, no eval/new Function, no cookie access)
- Language switch in UI (`中文` / `EN`) with local storage persistence
- Result page shows live pipeline status, attempt count, validation issues, and artifact link
- Optional integrations:
  - OpenAI API for normalization and generation
  - Vercel deployment provider
  - Supabase persistence for `projects`, `generations`, `deployments`

## Routes

- `POST /api/projects`
  - body: `{ "prompt": string, "language": "zh" | "en" }`
  - returns: `{ id, status, step }`
- `GET /api/projects/:id`
  - returns project snapshot including status, step, issues, attempts, files
- `GET /api/projects/:id/logs`
  - returns pipeline logs
- `GET /api/projects/:id/artifact`
  - returns generated HTML for direct preview

## Quick Start

1. Install Node.js 20+
2. Install dependencies
3. Start dev server

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment

Copy `.env.example` and fill the values you need.

- `OPENAI_API_KEY`: enables real AI normalization + code generation
- `DEPLOY_PROVIDER=mock|vercel`: `mock` is default, `vercel` needs token + project
- `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`: enables persistence

## Database

Use `supabase/schema.sql` to create required tables:

- `projects`
- `generations`
- `deployments`

## Notes

- Without OpenAI key, the app still runs using deterministic fallback generation.
- Without deployment credentials, `mock` deploy URL is returned.
- Without Supabase config, data is kept in memory only.
