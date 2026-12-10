"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { planWeek, STORE_NAMES, week, type StoreId } from "../../../../supabase/functions/_shared/plan.ts";
import { useData } from "../data";
import { money, useApp, useBasket } from "@/lib/app";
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
      <Back href="/goals" label="Back to goals">
        {goals.meals} meals · {goals.protein}g protein · ${goals.budget} budget
      </Back>
      <Title eyebrow={options.length > 1 ? "Your week, two ways" : "Your week"}>Pick one store. Make one trip.</Title>
      {options.map((o, i) => (
        <section key={o.store} className={`${card} space-y-3 border-t-[6px] p-4 ${i === 0 ? "border-t-green" : "border-t-sage"}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-[22px] font-extrabold">{STORE_NAMES[o.store]}</h2>
            {options.length > 1 && i === 0 && <Pill tone="green">Cheaper by {money(options[1].total - o.total)}</Pill>}
          </div>
          <dl className="grid grid-cols-3 gap-2">
            {[["Total", money(o.total)], ["Protein / day", `${Math.round(o.protein)}g`], ["Half-used packs", o.wasted]].map(([k, v]) => (
              <div key={k}>
                <dt className="text-[11px] font-semibold text-ink/70">{k}</dt>
                <dd className="font-heading text-[22px] font-extrabold">{v}</dd>
              </div>
            ))}
          </dl>
          {(o.total > goals.budget || o.protein < goals.protein) && (
            <p className="text-[13px] font-semibold">
              {o.total > goals.budget && `Over budget by ${money(o.total - goals.budget)}. `}
              {o.protein < goals.protein && `${Math.round(goals.protein - o.protein)}g a day short of your protein goal.`}
            </p>
          )}
          <button
            onClick={() => {
              save({ goals, plan: { store: o.store, ids: o.ids } });
              saveBasket([]); // new week, empty basket
              router.push("/week");
            }}
            className={`w-full ${i === 0 ? btnInk : btnLine}`}
          >
            Use this plan
          </button>
        </section>
      ))}
      <p className="mt-auto text-center text-[11px] text-ink/70">{note}</p>
    </>
  );
}
