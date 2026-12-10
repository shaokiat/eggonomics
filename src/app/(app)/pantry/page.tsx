"use client";

import { eligible, recipeProtein, week } from "../../../../supabase/functions/_shared/plan.ts";
import { useData } from "../data";
import { money, qty, useApp } from "@/lib/app";
import { btnInk, card, Eyebrow, NoPlan, Pill, Title } from "../ui";

export default function Pantry() {
  const { data, note } = useData();
  const [app, save] = useApp();
  if (!app) return null;
  const { plan, goals } = app;
  if (!plan) return <NoPlan />;
  const w = week(data, plan.ids, plan.store);
  // ponytail: assumes the week was cooked as planned. Track real stock in the pantry table later.
  const left = w.lines
    .filter((l) => l.left > 0)
    .sort((a, b) => (data.items[a.item].keepsDays ?? 99) - (data.items[b.item].keepsDays ?? 99));

  const useUp = eligible(data, goals, plan.store)
    .filter((r) => !plan.ids.includes(r.id))
    .map((r) => ({ r, extra: week(data, [...plan.ids, r.id], plan.store).total - w.total }))
    .sort((a, b) => a.extra - b.extra)[0];

  return (
    <>
      <Title eyebrow="Pantry · after this week">{w.wasted ? "Use these first." : "Almost nothing left over."}</Title>
      <ul className={`${card} px-3.5 py-1`}>
        {left.map((l) => {
          const item = data.items[l.item];
          return (
            <li key={l.item} className="flex items-center justify-between gap-2.5 border-sage py-2.5 not-first:border-t">
              <span>
                <span className="block text-[15px] font-semibold">{item.label} · {qty(l.left, item.unit)}</span>
                <span className="block text-xs text-ink/70">From {l.buys.map((b) => b.product.name).join(" + ")}</span>
              </span>
              {item.staple ? <Pill tone="sage">Keeps</Pill> : <Pill tone="green">Use in {item.keepsDays} days</Pill>}
            </li>
          );
        })}
      </ul>

      {useUp && plan.ids.length < 10 && (
        <section className={`${card} space-y-2.5 border-t-[6px] border-t-green p-4`}>
          <Eyebrow>Use it up</Eyebrow>
          <h2 className="text-xl font-extrabold">{useUp.r.name}</h2>
          <div className="flex gap-1.5">
            <Pill tone="green">{Math.round(recipeProtein(data, useUp.r))}g protein / serving</Pill>
            <Pill>{money(useUp.extra)} extra</Pill>
          </div>
          <button className={`w-full ${btnInk}`} onClick={() => save({ goals, plan: { ...plan, ids: [...plan.ids, useUp.r.id] } })}>
            Add to the week
          </button>
        </section>
      )}
      <p className="text-center text-[11px] text-ink/70">{note}</p>
    </>
  );
}
