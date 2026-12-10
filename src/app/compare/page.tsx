"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { planWeek, recipeProtein, STORE_NAMES, week, type StoreId } from "../../../supabase/functions/_shared/plan.ts";
import { useData } from "../data";
import { dayName, goalLabels, money, useApp, useBasket } from "@/lib/app";
import { Back, btnInk, btnLine, card, NoPlan, Pill, Title } from "../ui";

export default function Compare() {
  const { data, note } = useData();
  const [app, save] = useApp();
  const router = useRouter();
  const [, saveBasket] = useBasket();
  const options = useMemo(() => {
    if (!app) return [];
    const { goals } = app;
    const stores: StoreId[] = goals.store === "cheaper" ? ["shengsiong", "fairprice"] : [goals.store];
    return stores
      .flatMap((store) => {
        const ids = planWeek(data, goals, store);
        return ids ? [{ store, ids, ...week(data, ids, store) }] : [];
      })
      .sort((a, b) => a.total - b.total);
  }, [app, data]);

  if (!app) return null;
  if (!options.length) return <NoPlan />;
  const { goals } = app;

  return (
    <>
      <div className="md:hidden">
        <Back href="/goals" label="Back to goals">
          {goals.meals} meals · {goals.protein}g protein · ${goals.budget} budget
        </Back>
      </div>
      <div data-wide className="space-y-4">
        <Title eyebrow={options.length > 1 ? "Your week, two ways" : "Your week"}>Pick one store. Make one trip.</Title>
        <ul className="hidden flex-wrap gap-2 md:flex">
          {goalLabels(goals).map((label) => <li key={label}><Pill tone="sage">{label}</Pill></li>)}
        </ul>
      </div>
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
      {options.map((o, i) => (
        <section key={o.store} className={`${card} flex flex-col gap-3 border-t-[6px] p-4 md:gap-4 md:p-5 ${i === 0 ? "border-t-green" : "border-t-sage"}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-[22px] font-extrabold">{STORE_NAMES[o.store]}</h2>
            {options.length > 1 && i === 0 && <Pill tone="green">Cheaper by {money(options[1].total - o.total)}</Pill>}
            {i > 0 && o.protein - options[0].protein >= 1 && <Pill tone="sage">+{Math.round(o.protein - options[0].protein)}g protein</Pill>}
          </div>
          <dl className="grid grid-cols-3 gap-2">
            {[["Total", money(o.total)], ["Protein / day", `${Math.round(o.protein)}g`], ["Half-used packs", o.wasted]].map(([k, v]) => (
              <div key={k}>
                <dt className="text-[11px] font-semibold text-ink/70">{k}</dt>
                <dd className="font-heading text-[22px] font-extrabold md:text-3xl">{v}</dd>
              </div>
            ))}
          </dl>
          {(o.total > goals.budget || o.protein < goals.protein) && (
            <p className="text-[13px] font-semibold">
              {o.total > goals.budget && `Over budget by ${money(o.total - goals.budget)}. `}
              {o.protein < goals.protein && `${Math.round(goals.protein - o.protein)}g a day short of your protein goal.`}
            </p>
          )}
          <ol className="hidden text-sm md:block">
            {o.ids.map((id, day) => {
              const r = data.recipes.find((x) => x.id === id)!;
              return (
                <li key={day} className="flex justify-between gap-2 border-t border-sage py-2">
                  <span><b>{dayName(day)}</b> {r.name}</span>
                  <span className="text-ink/70">{Math.round(recipeProtein(data, r))}g</span>
                </li>
              );
            })}
          </ol>
          <button
            onClick={() => {
              save({ goals, plan: { store: o.store, ids: o.ids } });
              saveBasket([]); // new week, empty basket
              router.push("/");
            }}
            className={`mt-auto w-full ${i === 0 ? btnInk : btnLine}`}
          >
            Use this plan
          </button>
        </section>
      ))}
      </div>
      <p className="mt-auto text-center text-[11px] text-ink/70">{note}</p>
    </>
  );
}
