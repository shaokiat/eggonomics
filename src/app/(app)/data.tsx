"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { toProducts, type Data, type ProductRow } from "../../../supabase/functions/_shared/plan.ts";
import { ITEMS, RECIPES } from "@/data/kitchen";
import { useRecipes } from "@/lib/app";
import { btnInk } from "./ui";

type Loaded = { data: Data; asOf: string; note: string };
const Context = createContext<Loaded | null>(null);

// public values: row level security only allows reading products
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const QUERY = "select=item,store_id,name,price,pack_raw,pack_count,pack_weight_g,scraped_at&item=not.is.null&in_stock=is.true&order=id";

async function load(): Promise<Loaded> {
  const res = await fetch(`${URL}/rest/v1/products?${QUERY}`, { headers: { apikey: KEY } });
  if (!res.ok) throw new Error(`Supabase answered ${res.status}`);
  const rows: (ProductRow & { scraped_at: string })[] = await res.json();
  if (!rows.length) throw new Error("No products in the database");
  const latest = rows.reduce((a, r) => (r.scraped_at > a ? r.scraped_at : a), "");
  const asOf = new Date(latest).toLocaleDateString("en-SG", { day: "numeric", month: "short", timeZone: "Asia/Singapore" });
  return {
    data: { items: ITEMS, recipes: RECIPES, products: toProducts(rows, ITEMS) },
    asOf,
    note: `Online prices as of ${asOf}. Protein is estimated.`,
  };
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Loaded | "error">();
  const [attempt, setAttempt] = useState(0);
  const [custom] = useRecipes();
  useEffect(() => {
    load().then(setState, () => setState("error"));
  }, [attempt]);

  if (!state) return <p role="status" className="text-sm">Loading prices…</p>;
  if (state === "error")
    return (
      <>
        <p role="alert" className="text-sm">Could not load prices. Check your connection.</p>
        <button className={btnInk} onClick={() => { setState(undefined); setAttempt(attempt + 1); }}>Try again</button>
      </>
    );
  // skip saved recipes that use an ingredient the app no longer has
  const own = (custom ?? []).filter((r) => Object.keys(r.uses).every((key) => key in ITEMS));
  const data = { ...state.data, recipes: [...state.data.recipes, ...own] };
  return <Context value={{ ...state, data }}>{children}</Context>;
}

export const useData = () => useContext(Context)!;
