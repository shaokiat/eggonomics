"use client";

import Link from "next/link";
import { useState } from "react";
import { recipeProtein, sellsAll, SERVINGS, STORE_NAMES, usedCost, week, type Data, type Recipe, type StoreId } from "../../../supabase/functions/_shared/plan.ts";
import { useData } from "../data";
import { money, useApp, useRecipes } from "@/lib/app";
import { RecipeForm } from "./recipe-form";
import { ALERT, btnInk, btnLine, card, CHECK, Icon, Pill, Title } from "../ui";

const STORES = ["shengsiong", "fairprice"] as StoreId[];

/** Cost of what the dish actually uses, at the cheapest store that sells all of it. */
const perServing = (data: Data, r: Recipe) =>
  Math.min(
    ...STORES.filter((s) => sellsAll(data, r, s)).map(
      (s) => usedCost(week(data, [r.id], s)) / SERVINGS,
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
  const [yours, setYours] = useState(false);
  const [search, setSearch] = useState("");
  const [app, saveApp] = useApp();
  const [custom = [], saveRecipes] = useRecipes();
  const remove = (r: Recipe) => {
    const planned = app?.plan?.ids.includes(r.id);
    if (!confirm(`Delete "${r.name}"?${planned ? " Your current week uses it and will be cleared." : ""}`)) return;
    if (app && planned) saveApp({ goals: app.goals });
    saveRecipes(custom.filter((x) => x.id !== r.id));
  };
  const query = search.trim().toLowerCase();
  const shown = data.recipes.filter(
    (r) =>
      on.every((f) => FILTERS[f](data, r)) &&
      (!yours || custom.some((x) => x.id === r.id)) &&
      [r.name, ...Object.keys(r.uses).map((k) => data.items[k].label)].some((text) => text.toLowerCase().includes(query)),
  );
  const chip = "h-11 rounded-full border-[1.5px] border-ink px-3 text-xs font-semibold aria-pressed:bg-ink aria-pressed:text-paper";

  return (
    <>
      <div data-wide className="flex flex-wrap items-end justify-between gap-4">
        <Title eyebrow={`Recipes · ${shown.length}`}>Every recipe, one trip.</Title>
        <label className="hidden w-80 flex-col gap-1.5 text-xs font-semibold text-ink/70 md:flex">
          Search recipes
          <input type="search" placeholder="Chicken, tofu, eggs…" value={search} onChange={(e) => setSearch(e.target.value)} className="h-11 rounded-xl border-[1.5px] border-ink bg-paper px-3.5 text-sm font-medium text-ink" />
        </label>
      </div>
      <Link href="/recipes/new" className={`${btnInk} xl:hidden`}>Add your recipe</Link>
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((f) => (
          <button
            key={f}
            aria-pressed={on.includes(f)}
            onClick={() => setOn(on.includes(f) ? on.filter((x) => x !== f) : [...on, f])}
            className={chip}
          >
            {f}
          </button>
        ))}
        {custom.length > 0 && (
          <button aria-pressed={yours} onClick={() => setYours(!yours)} className={chip}>Yours · {custom.length}</button>
        )}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_360px] xl:items-start">
      <ul className={`${card} px-3.5 py-1 md:grid md:grid-cols-[repeat(auto-fill,minmax(250px,1fr))] md:items-start md:gap-3.5 md:border-0 md:bg-transparent md:p-0`}>
        {shown.length === 0 && <li className="py-3 text-sm">No recipe matches all of these.</li>}
        {shown.map((r) => {
          const mine = custom.some((x) => x.id === r.id);
          return (
          <li key={r.id} className="border-sage py-2.5 not-first:border-t md:rounded-2xl md:border-[1.5px] md:border-ink md:bg-paper md:p-4 md:not-first:border-t-[1.5px]">
            <details>
              <summary className="cursor-pointer list-none space-y-1.5">
                <span className="flex justify-between gap-2">
                  <span className="text-[15px] font-semibold md:font-heading md:text-lg md:font-extrabold md:leading-tight">{r.name} {mine && <Pill tone="sage">Yours</Pill>}</span>
                  <span className="whitespace-nowrap text-[13px] font-bold md:hidden">{Math.round(recipeProtein(data, r))}g · {Number.isFinite(perServing(data, r)) ? money(perServing(data, r)) : "no price"}</span>
                </span>
                <span className="hidden flex-wrap gap-1.5 md:flex">
                  <Pill tone="green">{Math.round(recipeProtein(data, r))}g protein</Pill>
                  <Pill>{Number.isFinite(perServing(data, r)) ? `${money(perServing(data, r))} / serving` : "no price"}</Pill>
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
                <ol className="list-decimal pl-4">{r.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
                {mine && <button className={`${btnLine} w-full`} onClick={() => remove(r)}>Delete recipe</button>}
              </div>
            </details>
          </li>
          );
        })}
      </ul>
      <aside aria-label="Add your own recipe" className={`${card} hidden space-y-4 border-t-[6px] border-t-green p-5 xl:block`}>
        <h2 className="text-[22px] font-extrabold">Add your own</h2>
        <RecipeForm />
      </aside>
      </div>
      <p className="text-center text-[11px] text-ink/70">{note}</p>
    </>
  );
}
