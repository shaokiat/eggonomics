@AGENTS.md

# Eggonomics

Meal planner for Singapore. The user sets protein/day, budget/week, diet (vegetarian, no seafood),
meals/week and store. No halal filter for now (user decision, Dec 2026). The app plans a week from a **curated** recipe pool where every recipe is
buyable in **one trip** to Sheng Siong or FairPrice, priced from real scraped products, with
packs used fully.

## Stack
- Next.js App Router (TS, Tailwind v4) on Vercel
- Supabase: Postgres + pgvector, Edge Functions (Deno), pg_cron
- OpenRouter (`OPENROUTER_API_KEY`): LLM + `openai/text-embedding-3-small` (1536 dims)
- Apify actors via `run-sync-get-dataset-items`: `scrapesage/fairprice-scraper`, `rl1987/shengsiong-api-scraper`

## Commands
- `npm run dev` / `npm run build` / `npm run lint`
- `npm test` — Node's test runner over `supabase/functions/**/*.test.ts` (pack parsing and planning maths)
- `npx deno check --node-modules-dir=none --no-lock supabase/functions/*/index.ts` — type-check Edge Functions

## Deploy
Vercel project `eggonomics` (https://eggonomics-sage.vercel.app) is connected to GitHub: every push or
merge to `main` deploys production; other branches get preview deployments. Edge Functions and
migrations are not part of this; deploy them with the Supabase CLI.

## Rules
- Secrets live only in Supabase secrets (Edge Function secrets; Vault for pg_cron). Never in the repo,
  `NEXT_PUBLIC_*`, or Vercel (locally: gitignored `.env.local`, uploaded with `supabase secrets set`). The browser gets only the project URL and publishable key. The repo is public.
- Every price shown is labelled "online prices as of <date>" (from `products.scraped_at`).
- `products.is_halal` is `true` or `null` (untagged = unknown). Stores do not tag most fresh food.
- Hosted CLI commands need `--remote` (database) and confirmation (CLI v3).
- RLS on every table; new tables need explicit grants.
- OpenRouter and Apify are called from Edge Functions only.
- Shared logic goes in `supabase/functions/_shared/` as plain TS (no Deno APIs) so `npm test` covers it.

## Design
Mobile-first, 390px. The app screens (`src/app/(app)/`) show the same phone layout on desktop, zoomed by `--zoom`
in `globals.css` (user decision: no separate desktop layouts). The exception is the home page `/`, a
server-rendered 1200px landing page recorded for the Builder Day preview: no loading states, nothing hidden
until scrolled. The week board is at `/week`. For full-screen heights use `h-screen-fit` / `min-h-screen-fit`, not `dvh`.
- Palette ONLY: `cream` #F4EFE3 (bg), `paper` #FFFDF7 (cards), `ink` #1F2A26 (text, buttons),
  `green` #2F6B57 (accent), `sage` #DCE6DE (tints), `muted` #5B6660. Tailwind's default colours are disabled.
- Fonts: Bricolage Grotesque (`font-heading`), Inter (body), IBM Plex Mono (`font-mono`, prep times).
- Signatures: week as stacked **tingkat** tiers; the trip screen is a tick-off shopping list (ticks kept in
  `localStorage`).

## Current state
- Screens follow the design mockup (a private canvas; ask the owner for access).
- Prices come from a **one-time scrape** (10 Dec 2026) in Supabase `products`; weekly cron jobs are paused.
  Do not re-scrape unless asked.
- Ingredient → product is a hand-reviewed list in `supabase/migrations/20261210000002_ingredient_map.sql`
  (`products.item`). No embeddings yet.
- Packs: up to two sizes per ingredient; perishables take the least leftover within 25% of the cheapest.
- Leftovers/pantry is low priority (user, Dec 2026): do not expand it.
- Recipes and protein estimates are in `src/data/kitchen.ts`, not in the database yet.
- Planning maths is `supabase/functions/_shared/plan.ts` (exhaustive search, no LLM).
- A planned meal is one day's dish in 4 servings, eaten by one person that day.
- Goals and plan are stored in `localStorage`.
- Users add their own recipes (`/recipes/new`) from the ingredients in `src/data/kitchen.ts`; they are kept in `localStorage`.
- Not built: Import recipe (from pasted text).

## Screens
Goals → Compare stores → Week board → Meal detail → Swap → One-trip list → Prep mode → Pantry.
Also Recipes, Import recipe, Protein per dollar. Bottom tabs: Week, Recipes, Protein, Pantry.

## Edge Functions
| Function | Job | Status |
|---|---|---|
| `scrape` | Apify → `products`, `maxItems` always set | deployed; weekly cron paused |
| `extract` | recipe text → ingredient JSON | todo |
| `match` | pgvector per store, sets `recipes.eligible_stores` | todo |
| `plan_week` | LLM picks from eligible recipes; SQL scores protein/cost/pack use | todo |
| `trip_list` | merge ingredients, choose packs, group by section | todo |

`scrape` batching: FairPrice takes many search terms, so it is one run. The Sheng Siong actor takes
only one keyword or category per run, so it is one run per category (also keeps each call under the
150 s Edge Function timeout).
