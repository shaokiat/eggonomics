"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SERVINGS } from "../../../../../supabase/functions/_shared/plan.ts";
import { useData } from "../../data";
import { useRecipes } from "@/lib/app";
import { Back, btnInk, btnLine, card, Title } from "../../ui";

const field = "h-11 min-w-0 rounded-xl border-[1.5px] border-ink bg-paper px-3 text-base font-normal";
const BLANK = { name: "", minutes: "20", rows: [{ item: "", amount: "" }], steps: "" };

export default function NewRecipe() {
  const { data } = useData();
  const [custom = [], save] = useRecipes();
  const router = useRouter();
  const [form, setForm] = useState(BLANK);
  const setRow = (i: number, patch: Partial<(typeof BLANK.rows)[number]>) =>
    setForm({ ...form, rows: form.rows.map((row, j) => (j === i ? { ...row, ...patch } : row)) });

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const uses: Record<string, number> = {};
        for (const { item, amount } of form.rows) uses[item] = (uses[item] ?? 0) + Number(amount);
        save([...custom, {
          id: `custom-${Date.now()}`,
          name: form.name.trim(),
          uses,
          minutes: Number(form.minutes),
          prep: "Cook your recipe",
          steps: form.steps.split("\n").map((s) => s.trim()).filter(Boolean),
        }]);
        setForm(BLANK); // the router keeps this screen's state after leaving it
        router.push("/recipes");
      }}
    >
      <Back href="/recipes" label="Back to recipes">Recipes</Back>
      <Title eyebrow="Your recipe">Add a dish.</Title>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Name
        <input className={field} required pattern=".*\S.*" maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </label>

      <fieldset className={`${card} min-w-0 space-y-2 p-3.5`}>
        <legend className="sr-only">Ingredients</legend>
        <p className="text-sm font-semibold">Ingredients for {SERVINGS} servings</p>
        {form.rows.map((row, i) => {
          const unit = data.items[row.item]?.unit === "pc" ? "pcs" : "g";
          return (
            <div key={i} className="flex items-center gap-2">
              <select aria-label={`Ingredient ${i + 1}`} className={`${field} flex-1`} required value={row.item} onChange={(e) => setRow(i, { item: e.target.value })}>
                <option value="" disabled>Choose…</option>
                {Object.entries(data.items).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
              </select>
              <input aria-label={`Amount of ingredient ${i + 1} in ${unit}`} type="number" inputMode="numeric" min={1} max={5000} step={1} required className={`${field} w-20`} value={row.amount} onChange={(e) => setRow(i, { amount: e.target.value })} />
              <span className="w-7 text-xs text-ink/70">{unit}</span>
              <button type="button" aria-label={`Remove ingredient ${i + 1}`} disabled={form.rows.length === 1} className="size-11 flex-none text-xl disabled:opacity-30" onClick={() => setForm({ ...form, rows: form.rows.filter((_, j) => j !== i) })}>×</button>
            </div>
          );
        })}
        <button type="button" className={`${btnLine} w-full`} onClick={() => setForm({ ...form, rows: [...form.rows, { item: "", amount: "" }] })}>Add ingredient</button>
      </fieldset>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Cooking time (minutes)
        <input type="number" inputMode="numeric" min={1} max={600} step={1} required className={field} value={form.minutes} onChange={(e) => setForm({ ...form, minutes: e.target.value })} />
      </label>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Steps, one per line (optional)
        <textarea rows={5} className={`${field} h-auto py-2`} value={form.steps} onChange={(e) => setForm({ ...form, steps: e.target.value })} />
      </label>

      <button className={btnInk}>Save recipe</button>
      <p className="text-center text-[11px] text-ink/70">Saved on this device only.</p>
    </form>
  );
}
