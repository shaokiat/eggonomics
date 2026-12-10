# Eggonomics

Meal planner for Singapore: one shop trip, real prices, no half-used packs. See `CLAUDE.md`.

## Setup
```sh
npm install
cp .env.example .env.local   # skip if you already have one; then fill it in
npm run dev

# backend (hosted Supabase project)
supabase link --project-ref YOUR_PROJECT_REF
supabase db push --remote
supabase secrets set --env-file <(grep -E '^(APIFY_TOKEN|OPENROUTER_API_KEY|CRON_SECRET)=' .env.local)
supabase functions deploy scrape
```
For the weekly scrape, add Vault secrets `project_url`
and `cron_secret` (same value as `CRON_SECRET`).

The app reads prices from the `products` table. The current dataset is a one-time scrape and the weekly
jobs are paused. On Vercel set only the two `NEXT_PUBLIC_` variables.
