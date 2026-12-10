// Reads the scraped products, in the browser and on the server.
import { toProducts, type Data, type ProductRow } from "../../supabase/functions/_shared/plan.ts";
import { ITEMS, RECIPES } from "../data/kitchen.ts";

// public values: row level security only allows reading products
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const QUERY = "select=item,store_id,name,price,pack_raw,pack_count,pack_weight_g,scraped_at&item=not.is.null&in_stock=is.true&order=id";

export async function loadProducts(): Promise<{ data: Data; asOf: string }> {
  const res = await fetch(`${URL}/rest/v1/products?${QUERY}`, { headers: { apikey: KEY } });
  if (!res.ok) throw new Error(`Supabase answered ${res.status}`);
  const rows: (ProductRow & { scraped_at: string })[] = await res.json();
  if (!rows.length) throw new Error("No products in the database");
  const latest = rows.reduce((a, r) => (r.scraped_at > a ? r.scraped_at : a), "");
  const asOf = new Date(latest).toLocaleDateString("en-SG", { day: "numeric", month: "short", timeZone: "Asia/Singapore" });
  return { data: { items: ITEMS, recipes: RECIPES, products: toProducts(rows, ITEMS) }, asOf };
}
