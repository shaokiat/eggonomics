import { createClient } from "npm:@supabase/supabase-js@2";
import { toRow } from "../_shared/products.ts";

// One search per ingredient in the recipe pool (src/data/kitchen.ts).
const FAIRPRICE_TERMS = [
  "eggs", "chicken thigh", "chicken breast", "minced pork", "dory fillet", "tuna chunks", "firm tofu",
  "egg tofu", "tempeh", "spring onion", "kailan", "cucumber", "tomato", "garlic", "jasmine rice",
  "light soy sauce", "honey", "preserved mustard", "gochujang", "sambal",
];
const PER_TERM = 20;
const SS_MAX_ITEMS = 100;

Deno.serve(async (req) => {
  // Each call spends Apify credit, so only the scheduler (or the owner) may trigger it.
  const secret = Deno.env.get("CRON_SECRET");
  if (!secret || req.headers.get("x-cron-secret") !== secret) {
    return new Response("Forbidden", { status: 403 });
  }

  const { store, category, q, limit } = await req.json().catch(() => ({}));
  // optional "limit" shrinks a run for testing; it can never raise the cap
  const cap = (max: number) => (Number.isInteger(limit) && limit > 0 ? Math.min(limit, max) : max);
  let actor: string, input: Record<string, unknown>;
  if (store === "fairprice") {
    actor = "scrapesage~fairprice-scraper";
    const terms = typeof q === "string" ? [q] : FAIRPRICE_TERMS; // q: top up one ingredient
    input = { searchTerms: terms, maxItemsPerSearch: PER_TERM, maxItems: cap(terms.length * PER_TERM) };
  } else if (store === "shengsiong" && (typeof q === "string" || typeof category === "string")) {
    actor = "rl1987~shengsiong-api-scraper";
    // includeDetails is the only source of halal tags and weights (billed per product on top).
    input = { ...(q ? { q } : { category }), includeDetails: true, maxItems: cap(SS_MAX_ITEMS) };
  } else {
    return new Response('Expected {"store":"fairprice"} or {"store":"shengsiong","q":"..."} (or "category")', { status: 400 });
  }

  const res = await fetch(`https://api.apify.com/v2/acts/${actor}/run-sync-get-dataset-items?timeout=140`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${Deno.env.get("APIFY_TOKEN")}` },
    body: JSON.stringify(input),
  });
  if (!res.ok) return Response.json({ error: `Apify ${res.status}`, detail: await res.text() }, { status: 502 });

  const items: Record<string, unknown>[] = await res.json();
  const now = new Date().toISOString();
  // dedupe: overlapping search terms return the same product, which one upsert cannot touch twice
  const rows = new Map(items.flatMap((i) => {
    const row = toRow(store, i, now);
    return row ? [[row.external_id, row] as const] : [];
  }));
  if (!rows.size) return Response.json({ error: "No usable products", received: items.length }, { status: 502 });

  const keys = Deno.env.get("SUPABASE_SECRET_KEYS");
  const db = createClient(
    Deno.env.get("SUPABASE_URL")!,
    keys ? JSON.parse(keys).default : Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  const { error } = await db.from("products").upsert([...rows.values()], { onConflict: "store_id,external_id" });
  if (error) return Response.json({ error: error.message }, { status: 500 });

  return Response.json({ received: items.length, saved: rows.size });
});
