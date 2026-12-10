"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { dishCost, recipeProtein, SERVINGS, week } from "../../../../../supabase/functions/_shared/plan.ts";
import { useData } from "../../data";
import { dayName, money, qty, useApp } from "@/lib/app";
import { Back, btnInk, btnLine, card, NoPlan, Pill, Title } from "../../ui";

export default function Meal() {
  const { data, note } = useData();
  const [app] = useApp();
  const day = Number(useParams().day);
  if (!app) return null;
  const { plan } = app;
  const recipe = plan && data.recipes.find((r) => r.id === plan.ids[day]);
  if (!plan || !recipe) return <NoPlan />;
  const w = week(data, plan.ids, plan.store);
  const own = week(data, [recipe.id], plan.store);
  const cost = dishCost(w, recipe);

  return (
    <>
      <Back href="/week" label="Back to week" />
      <Title eyebrow={dayName(day)}>{recipe.name}</Title>
      <div className="flex flex-wrap gap-1.5">
        <Pill tone="green">{Math.round(recipeProtein(data, recipe))}g protein</Pill>
        <Pill>{money(cost)} / serving</Pill>
        <Pill>{SERVINGS} servings</Pill>
        <Pill>{recipe.minutes} min</Pill>
      </div>

      <div className={`${card} px-3.5 pt-1.5 pb-1`}>
        <h2 className="py-1.5 text-xs font-bold uppercase tracking-wider">From your trip</h2>
        <ul>
          {own.lines.map((l) => {
            const item = data.items[l.item];
            const bought = w.lines.find((x) => x.item === l.item)!; // the week's packs, not this dish alone
            const others = [...new Set(bought.days)].filter((d) => d !== day);
            return (
              <li key={l.item} className="flex justify-between gap-2.5 border-t border-sage py-2">
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{item.label} · {qty(l.need, item.unit)}</span>
                  <span className="block text-xs text-ink/70">{bought.buys.map((b) => b.product.name).join(" + ")}</span>
                </span>
                {others.length > 0 && (
                  <span className="whitespace-nowrap text-xs font-semibold text-green">
                    {others.length > 2 ? `${others.length} more meals` : `Also ${others.map(dayName).join(", ")}`}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <ol className="space-y-2">
        {recipe.steps.map((step, i) => (
          <li key={i} className="flex gap-2.5 text-[13px]">
            <span className="flex size-[22px] flex-none items-center justify-center rounded-full bg-ink text-[11px] font-bold text-paper">{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>

      <div className="mt-auto grid grid-cols-2 gap-2">
        <Link href={`/swap/${day}`} className={btnLine}>Swap meal</Link>
        <Link href="/prep" className={btnInk}>Cook this</Link>
      </div>
      <p className="text-center text-[11px] text-ink/70">{note}</p>
    </>
  );
}
