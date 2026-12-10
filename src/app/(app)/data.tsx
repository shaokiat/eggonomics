"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Data } from "../../../supabase/functions/_shared/plan.ts";
import { ITEMS } from "@/data/kitchen";
import { useRecipes } from "@/lib/app";
import { loadProducts } from "@/lib/products";
import { btnInk } from "./ui";

type Loaded = { data: Data; asOf: string; note: string };
const Context = createContext<Loaded | null>(null);

async function load(): Promise<Loaded> {
  const { data, asOf } = await loadProducts();
  return { data, asOf, note: `Online prices as of ${asOf}. Protein is estimated.` };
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
