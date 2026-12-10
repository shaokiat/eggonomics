"use client";

import Link from "next/link";
import { sellsAll, recipeProtein, dishCost, STORE_NAMES, week, type StoreId } from "../../../../supabase/functions/_shared/plan.ts";
import { useData } from "../data";
import { dayName, money, useApp } from "@/lib/app";
import { Egg } from "../../egg";
import { card, Eyebrow, NoPlan, Title } from "../ui";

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

  return (
    <>
      <div className="flex items-center justify-between">
        <Link href="/goals" className="flex items-center gap-2 font-heading text-[22px] font-extrabold text-green" aria-label="eggonomics: change goals">
          <Egg />
          eggonomics
        </Link>
        <div className="flex gap-0.5 rounded-full bg-sage p-1" role="group" aria-label="Store">
          {(["shengsiong", "fairprice"] as StoreId[]).map((store) => (
            <button
              key={store}
              aria-pressed={plan.store === store}
              // same dishes, other store's prices: only if it sells everything
              disabled={!meals.every((r) => sellsAll(data, r, store))}
              onClick={() => save({ goals, plan: { ...plan, store } })}
              className="h-9 whitespace-nowrap rounded-full px-3 text-xs font-semibold aria-pressed:bg-ink aria-pressed:text-cream disabled:opacity-40"
            >
              {STORE_NAMES[store]}
            </button>
          ))}
        </div>
      </div>

      <Title eyebrow={`${plan.ids.length} meals · 1 trip`}>Your week, stacked.</Title>

      <div className={`${card} space-y-2 px-3.5 py-3`}>
        {bars.map(([label, value, ratio, color]) => (
          <div key={label} className="space-y-1">
            <div className="flex justify-between text-xs"><span className="font-semibold">{label}</span><span>{value}</span></div>
            <div className="h-2 rounded-full bg-sage"><div className={`h-2 rounded-full ${color}`} style={{ width: `${Math.min(100, ratio * 100)}%` }} /></div>
          </div>
        ))}
      </div>

      <div>
        <svg width="120" height="26" viewBox="0 0 120 26" className="mx-auto" aria-hidden="true">
          <path d="M14 24V12Q14 3 30 3h60q16 0 16 9v12" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>
        <ol className="space-y-1">
          {meals.map((r, i) => {
            const cost = dishCost(w, r);
            return (
              <li key={i}>
                <Link href={`/meal/${i}`} className={`flex h-[60px] items-center gap-3 rounded-t-[14px] rounded-b-[18px] border-[1.5px] border-t-[5px] border-ink px-3.5 ${TIERS[i % 3]}`}>
                  <span className="w-10 font-heading text-[15px] font-extrabold uppercase">{dayName(i)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{r.name}</span>
                    <span className="block text-xs opacity-90">{Math.round(recipeProtein(data, r))}g protein · {money(cost)} / serving</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>

      <Link href="/trip" className="flex h-14 items-center justify-between rounded-2xl bg-ink px-5 text-[15px] font-semibold text-cream">
        <span>Get my {STORE_NAMES[plan.store]} trip list</span>
        <span className="font-heading text-lg font-extrabold">{money(w.total)}</span>
      </Link>
      <Eyebrow>{note}</Eyebrow>
    </>
  );
}
