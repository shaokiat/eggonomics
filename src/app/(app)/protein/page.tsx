"use client";

import { proteinPerDollar, STORE_NAMES } from "../../../../supabase/functions/_shared/plan.ts";
import { useData } from "../data";
import { useApp } from "@/lib/app";

export default function Protein() {
  const { data, note } = useData();
  const [app] = useApp();
  if (!app) return null;
  const store = app.plan?.store ?? (app.goals.store === "cheaper" ? "shengsiong" : app.goals.store);
  const rows = proteinPerDollar(data, store, app.goals.vegetarian).slice(0, 6);

  return (
    <div className="-mx-5 -mt-5 -mb-28 flex min-h-screen-fit flex-col gap-4 bg-ink px-5 pt-6 pb-28 text-cream">
      <div className="space-y-1.5">
        <div className="text-xs font-semibold uppercase tracking-[1.2px] text-sage">At {STORE_NAMES[store]}</div>
        <h1 className="text-4xl font-extrabold leading-none tracking-tight">Most protein per dollar</h1>
      </div>
      <ol className="space-y-2">
        {rows.map((r, i) => (
          <li key={r.name} className={`flex items-center gap-3 rounded-[14px] px-3 py-2.5 ${i === 0 ? "bg-green" : "bg-cream/10"}`}>
            <span className="w-7 font-heading text-[22px] font-extrabold">{i + 1}</span>
            <span className="flex-1 space-y-1.5">
              <span className="flex justify-between gap-2 text-sm"><span className="font-semibold">{r.name}</span><span className="font-bold">{Math.round(r.grams)}g</span></span>
              <span className="block h-1.5 rounded-full bg-cream/20">
                <span className={`block h-1.5 rounded-full ${i === 0 ? "bg-cream" : "bg-sage"}`} style={{ width: `${(r.grams / rows[0].grams) * 100}%` }} />
              </span>
            </span>
          </li>
        ))}
      </ol>
      <p className="text-[11px] text-cream/80">Grams of protein per $1. {note}</p>
    </div>
  );
}
