"use client";

import Link from "next/link";
import { sellsAll, recipeProtein, SERVINGS, STORE_NAMES, usedCost, week, type StoreId } from "../../supabase/functions/_shared/plan.ts";
import { useData } from "./data";
import { dayName, money, useApp } from "@/lib/app";
import { Receipt } from "./receipt";
import { btnLine, card, Eyebrow, NoPlan, Title } from "./ui";

const TIERS = ["bg-green text-paper", "bg-paper", "bg-sage"];

export default function Week() {
  const { data, note } = useData();
  const [app, save] = useApp();
  if (!app) return null;
  const { plan, goals } = app;
  if (!plan) return <NoPlan />;
  const w = week(data, plan.ids, plan.store);
  const meals = plan.ids.map((id) => data.recipes.find((r) => r.id === id)!);
  const full = w.lines.length - w.wasted;

  const bars = [
    ["Protein / day", `${Math.round(w.protein)} of ${goals.protein} g`, w.protein / goals.protein, "bg-green"],
    ["Spend", `${money(w.total)} of $${goals.budget}`, w.total / goals.budget, "bg-green"],
    ["Packs used up or keeping", `${full} of ${w.lines.length}`, full / w.lines.length, "bg-ink"],
  ] as const;

  const tripLink = (className: string, label: string) => (
    <Link href="/trip" className={`items-center justify-between gap-3 bg-ink px-5 text-[15px] font-semibold text-cream ${className}`}>
      <span>{label}</span>
      <span className="font-heading text-lg font-extrabold">{money(w.total)}</span>
    </Link>
  );

  return (
    <>
      <div data-wide className="grid grid-cols-[1fr_auto] items-center gap-4 md:flex md:flex-wrap md:items-end">
        <Link href="/goals" className="font-heading text-[26px] font-extrabold text-green md:hidden" aria-label="eggonomics: change goals">eggonomics</Link>
        <div className="col-span-2 row-start-2 md:mr-auto">
          <Title eyebrow={`${plan.ids.length} meals · 1 trip`}>Your week, stacked.</Title>
        </div>
        <div className="col-start-2 row-start-1 flex gap-0.5 rounded-full bg-sage p-1" role="group" aria-label="Store">
          {(["shengsiong", "fairprice"] as StoreId[]).map((store) => (
            <button
              key={store}
              aria-pressed={plan.store === store}
              // same dishes, other store's prices: only if it sells everything
              disabled={!meals.every((r) => sellsAll(data, r, store))}
              onClick={() => save({ goals, plan: { ...plan, store } })}
              className="h-9 rounded-full px-3 text-xs font-semibold aria-pressed:bg-ink aria-pressed:text-cream disabled:opacity-40"
            >
              {STORE_NAMES[store]}
            </button>
          ))}
        </div>
        {tripLink("hidden h-12 rounded-[14px] md:flex", "Get trip list")}
      </div>

      <div className={`${card} space-y-2 px-3.5 py-3 md:grid md:grid-cols-3 md:gap-4 md:space-y-0 md:border-0 md:bg-transparent md:p-0`}>
        {bars.map(([label, value, ratio, color]) => (
          <div key={label} className="space-y-1 md:space-y-2.5 md:rounded-2xl md:border-[1.5px] md:border-ink md:bg-paper md:p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-xs"><span className="font-semibold">{label}</span><span className="md:font-heading md:text-2xl md:font-extrabold">{value}</span></div>
            <div className="h-2 rounded-full bg-sage"><div className={`h-2 rounded-full ${color}`} style={{ width: `${Math.min(100, ratio * 100)}%` }} /></div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2 xl:items-start xl:gap-6">
      <div>
        <svg width="120" height="26" viewBox="0 0 120 26" className="mx-auto" aria-hidden="true">
          <path d="M14 24V12Q14 3 30 3h60q16 0 16 9v12" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>
        <ol className="space-y-1">
          {meals.map((r, i) => {
            const cost = usedCost(week(data, [r.id], plan.store)) / SERVINGS;
            return (
              <li key={i}>
                <Link href={`/meal/${i}`} className={`flex h-[60px] items-center gap-3 md:h-[76px] md:gap-4 md:px-5 rounded-t-[14px] rounded-b-[18px] border-[1.5px] border-t-[5px] border-ink px-3.5 ${TIERS[i % 3]}`}>
                  <span className="w-10 font-heading text-[15px] font-extrabold uppercase md:w-12 md:text-lg">{dayName(i)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold md:whitespace-normal md:text-base">{r.name}</span>
                    <span className="block text-xs opacity-90 md:hidden">{Math.round(recipeProtein(data, r))}g protein · {money(cost)} / serving</span>
                  </span>
                  <span className="hidden w-24 text-right text-[15px] font-bold md:block">{Math.round(recipeProtein(data, r))}g protein</span>
                  <span className="hidden w-14 text-right text-sm md:block">{money(cost)}<span className="sr-only"> / serving</span></span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>


        <aside aria-label="Trip preview" className="hidden space-y-3 md:block">
          <Receipt plan={plan} />
          <Link href="/prep" className={btnLine}>Sunday prep plan</Link>
        </aside>
      </div>

      {tripLink("flex h-14 rounded-2xl md:hidden", `Get my ${STORE_NAMES[plan.store]} trip list`)}
      <Eyebrow>{note}</Eyebrow>
    </>
  );
}
