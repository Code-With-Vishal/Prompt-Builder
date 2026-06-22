# Prompt Builder

Turn rough ideas into production-grade prompts. Next.js + OpenAI. Key stays server-side.

## Deploy to Vercel (3 min)
1. Push this folder to a new GitHub repo.
2. vercel.com > New Project > import the repo.
3. Add env var: `OPENAI_API_KEY = sk-...` (Settings > Environment Variables).
4. Deploy. Done.

## Run locally
```bash
npm install
cp .env.example .env.local   # paste your OPENAI_API_KEY
npm run dev                  # http://localhost:3000
```

## How it works
- UI (`app/page.tsx`) collects structured inputs (goal, role, constraints, format, tone).
- `app/api/generate/route.ts` builds a meta-prompt and calls OpenAI server-side.
- Two modes: **Task prompt** and **System prompt**. Model toggle: `gpt-4o-mini` / `gpt-4o`.

## Cheap to run
Default model `gpt-4o-mini` ≈ fractions of a cent per generation.

## Easy upgrades
- Stream output (token-by-token) for a live feel.
- Save history to Airtable/Supabase.
- Gate behind email capture → lead magnet.
