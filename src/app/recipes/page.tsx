"use client";

import { useState } from "react";
import { recipeProtein, sellsAll, SERVINGS, STORE_NAMES, week, type Data, type Recipe, type StoreId } from "../../../supabase/functions/_shared/plan.ts";
import { useData } from "../data";
import { money } from "@/lib/app";
import { ALERT, card, CHECK, Icon, Title } from "../ui";

const STORES = ["shengsiong", "fairprice"] as StoreId[];

/** Cost of what the dish actually uses, at the cheapest store that sells all of it. */
const perServing = (data: Data, r: Recipe) =>
  Math.min(
    ...STORES.filter((s) => sellsAll(data, r, s)).map(
      (s) => week(data, [r.id], s).lines.reduce((t, l) => t + (l.need / l.product.size) * l.product.price, 0) / SERVINGS,
    ),
  );

const FILTERS = {
  Vegetarian: (data: Data, r: Recipe) => !Object.keys(r.uses).some((k) => data.items[k].meat || data.items[k].seafood),
  "30g+ protein": (data: Data, r: Recipe) => recipeProtein(data, r) >= 30,
  "Under $2": (data: Data, r: Recipe) => perServing(data, r) < 2,
};

export default function Recipes() {
  const { data, note } = useData();
  const [on, setOn] = useState<(keyof typeof FILTERS)[]>([]);
  const shown = data.recipes.filter((r) => on.every((f) => FILTERS[f](data, r)));

  return (
    <>
      <Title eyebrow={`Recipes · ${shown.length}`}>Every recipe, one trip.</Title>
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((f) => (
          <button
            key={f}
            aria-pressed={on.includes(f)}
            onClick={() => setOn(on.includes(f) ? on.filter((x) => x !== f) : [...on, f])}
            className="h-11 rounded-full border-[1.5px] border-ink px-3 text-xs font-semibold aria-pressed:bg-ink aria-pressed:text-paper"
          >
            {f}
          </button>
        ))}
      </div>
      <ul className={`${card} px-3.5 py-1`}>
        {shown.length === 0 && <li className="py-3 text-sm">No recipe matches all of these.</li>}
        {shown.map((r) => (
          <li key={r.id} className="border-sage py-2.5 not-first:border-t">
            <details>
              <summary className="cursor-pointer list-none space-y-1.5">
                <span className="flex justify-between gap-2">
                  <span className="text-[15px] font-semibold">{r.name}</span>
                  <span className="whitespace-nowrap text-[13px] font-bold">{Math.round(recipeProtein(data, r))}g · {Number.isFinite(perServing(data, r)) ? money(perServing(data, r)) : "no price"}</span>
                </span>
                <span className="flex gap-3">
                  {STORES.map((s) => {
                    const ok = sellsAll(data, r, s);
                    return (
                      <span key={s} className={`flex items-center gap-1 text-[11px] font-semibold ${ok ? "text-green" : "text-ink/70"}`}>
                        <Icon d={ok ? CHECK : ALERT} size={16} />
                        {STORE_NAMES[s]}
                        <span className="sr-only">{ok ? "sells everything" : "is missing an ingredient"}</span>
                      </span>
                    );
                  })}
                </span>
              </summary>
              <div className="mt-2 space-y-2 text-[13px]">
                <p className="text-ink/70">{Object.keys(r.uses).map((k) => data.items[k].label).join(", ")}</p>
                <ol className="list-decimal pl-4">{r.steps.map((s) => <li key={s}>{s}</li>)}</ol>
              </div>
            </details>
          </li>
        ))}
      </ul>
      <p className="text-center text-[11px] text-ink/70">{note}</p>
    </>
  );
}
