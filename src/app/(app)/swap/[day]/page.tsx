"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { eligible, recipeProtein, week } from "../../../../../supabase/functions/_shared/plan.ts";
import { useData } from "../../data";
import { dayName, money, useApp } from "@/lib/app";
import { Back, btnInk, card, CHECK, Icon, NoPlan, Pill, Title } from "../../ui";

const SORTS = ["More protein", "Cheaper", "Use leftovers"] as const;

export default function Swap() {
  const { data, note } = useData();
  const [app, save] = useApp();
  const router = useRouter();
  const day = Number(useParams().day);
  const [sort, setSort] = useState<(typeof SORTS)[number]>("More protein");
  const [picked, setPicked] = useState<string>();
  if (!app) return null;
  const { plan, goals } = app;
  const current = plan && data.recipes.find((r) => r.id === plan.ids[day]);
  if (!plan || !current) return <NoPlan />;

  const now = week(data, plan.ids, plan.store);
  const rest = plan.ids.filter((_, i) => i !== day);
  const bought = new Set(week(data, rest, plan.store).lines.filter((l) => l.left > 0).map((l) => l.item));
  const options = eligible(data, goals, plan.store)
    .filter((r) => !plan.ids.includes(r.id))
    .map((r) => {
      const ids = plan.ids.map((id, i) => (i === day ? r.id : id));
      return {
        r,
        ids,
        after: week(data, ids, plan.store),
        protein: recipeProtein(data, r) - recipeProtein(data, current),
        shared: Object.keys(r.uses).filter((k) => bought.has(k) && !data.items[k].staple),
      };
    })
    .sort((a, b) =>
      sort === "Cheaper" ? a.after.total - b.after.total : sort === "Use leftovers" ? b.shared.length - a.shared.length : b.protein - a.protein,
    )
    .slice(0, 3);
  const choice = options.find((o) => o.r.id === picked) ?? options[0];
  const signed = (n: number, f: (v: number) => string) => `${n < 0 ? "−" : "+"}${f(Math.abs(n))}`;

  return (
    <>
      <Back href={`/meal/${day}`} label="Back to meal">{dayName(day)}</Back>
      <Title eyebrow={`Swap ${current.name}`}>Same trip. New dish.</Title>
      <div className="flex gap-2">
        {SORTS.map((s) => (
          <button key={s} aria-pressed={sort === s} onClick={() => { setSort(s); setPicked(undefined); }} className="h-11 rounded-full border-[1.5px] border-ink px-3 text-xs font-semibold aria-pressed:bg-ink aria-pressed:text-paper">
            {s}
          </button>
        ))}
      </div>

      {!choice && <p className={`${card} p-4 text-sm`}>No other dish fits your diet at this store.</p>}
      {options.map((o) => {
        const on = o === choice;
        return (
          <button key={o.r.id} aria-pressed={on} onClick={() => setPicked(o.r.id)} className={`flex items-center gap-3 rounded-2xl bg-paper p-3.5 text-left ${on ? "border-[2.5px] border-green" : "border-[1.5px] border-ink"}`}>
            <span className="flex-1 space-y-2">
              <span className="block font-heading text-[17px] font-extrabold">{o.r.name}</span>
              <span className="flex flex-wrap gap-1.5">
                <Pill tone={o.protein >= 0 ? "green" : "sage"}>{signed(Math.round(o.protein), (v) => `${v}g protein`)}</Pill>
                <Pill>{signed(o.after.total - now.total, money)}</Pill>
                {o.shared.length > 0 && <Pill tone="sage">Uses spare {data.items[o.shared[0]].label.toLowerCase()}</Pill>}
              </span>
            </span>
            <span className={`flex size-7 items-center justify-center rounded-full ${on ? "bg-green text-paper" : "border-[1.5px] border-ink"}`}>
              {on && <Icon d={CHECK} size={16} />}
            </span>
          </button>
        );
      })}

      {choice && (
        <>
          <p className="rounded-2xl bg-sage px-3.5 py-3 text-[13px]">
            Week after swap: <b>{Math.round(choice.after.protein)}g</b> protein / day · <b>{money(choice.after.total)}</b> · {choice.after.wasted} half-used packs
          </p>
          <button
            className={`mt-auto ${btnInk}`}
            onClick={() => {
              save({ goals, plan: { ...plan, ids: choice.ids } });
              router.push("/week");
            }}
          >
            Swap it in
          </button>
        </>
      )}
      <p className="text-center text-[11px] text-ink/70">{note}</p>
    </>
  );
}
