"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Goals } from "../../../../supabase/functions/_shared/plan.ts";
import { useApp, type App } from "@/lib/app";
import { Egg } from "../../egg";

const chip = "rounded-xl border-[1.5px] border-paper text-sm font-semibold aria-pressed:bg-paper aria-pressed:text-ink";
const heading = "mb-2 text-xs font-semibold uppercase tracking-[1.2px] text-paper/80";

export default function GoalsPage() {
  const [app, save] = useApp();
  return app ? <GoalsForm app={app} save={save} /> : null;
}

function GoalsForm({ app, save }: { app: App; save: (a: App) => void }) {
  const router = useRouter();
  const [goals, setGoals] = useState<Goals>(app.goals);
  const set = (patch: Partial<Goals>) => setGoals({ ...goals, ...patch });

  return (
    <form
      className="-mx-5 -mt-5 -mb-28 flex min-h-screen-fit flex-col gap-4 bg-green px-5 pt-6 pb-6 text-paper"
      onSubmit={(e) => {
        e.preventDefault();
        save({ goals }); // new goals drop the old plan
        router.push("/compare");
      }}
    >
      <div className="flex items-center gap-2 font-heading text-[26px] font-extrabold">
        <Egg />
        eggonomics
      </div>
      <div className="space-y-1.5">
        <h1 className="text-[34px] font-extrabold leading-none tracking-tight">What are we packing this week?</h1>
        <p className="text-sm text-paper/80">Set your own targets. We plan the meals, the trip and the leftovers.</p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {([["protein", "Protein per day", "", "g", 400], ["budget", "Budget per week", "$", "", 1000]] as const).map(
          ([key, label, before, after, max]) => (
            <label key={key} className="rounded-2xl border-t-[5px] border-ink bg-paper px-3.5 py-3 text-ink">
              <span className="block text-xs font-semibold text-ink/70">{label}</span>
              <span className="flex items-baseline gap-1 text-sm font-semibold">
                {before}
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={max}
                  required
                  value={goals[key] || ""}
                  onChange={(e) => set({ [key]: Number(e.target.value) })}
                  className="w-[3.4ch] bg-transparent font-heading text-3xl font-extrabold [field-sizing:content]"
                />
                {after}
              </span>
            </label>
          ),
        )}
      </div>

      <fieldset>
        <legend className={heading}>Diet</legend>
        <div className="flex flex-wrap gap-2">
          {([["vegetarian", "Vegetarian"], ["noSeafood", "No seafood"]] as const).map(([key, label]) => (
            <button key={key} type="button" aria-pressed={goals[key]} onClick={() => set({ [key]: !goals[key] })} className={`${chip} h-11 px-4`}>
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={heading}>Meals to plan</legend>
        <div className="grid grid-cols-4 gap-2">
          {[3, 5, 7, 10].map((n) => (
            <button key={n} type="button" aria-pressed={goals.meals === n} onClick={() => set({ meals: n })} className={`${chip} h-11`}>
              {n}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={heading}>One trip to</legend>
        <div className="grid grid-cols-3 gap-2">
          {([["shengsiong", "Sheng Siong"], ["fairprice", "FairPrice"], ["cheaper", "Cheaper one"]] as const).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={goals.store === id} onClick={() => set({ store: id })} className={`${chip} h-12`}>
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <button className="mt-auto h-14 rounded-2xl bg-paper font-heading text-lg font-extrabold text-ink">Plan my week</button>
      <p className="text-center text-[11px] text-paper/80">Not dietary advice. Targets are yours to set.</p>
    </form>
  );
}
