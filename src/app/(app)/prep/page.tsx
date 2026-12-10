"use client";

import Link from "next/link";
import { useData } from "../data";
import { dayName, useApp } from "@/lib/app";
import { Back, btnInk, card, NoPlan, Pill, Title } from "../ui";

const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

export default function Prep() {
  const { data } = useData();
  const [app] = useApp();
  if (!app) return null;
  const { plan } = app;
  if (!plan) return <NoPlan />;

  const dishes = [...new Set(plan.ids)].map((id) => ({
    recipe: data.recipes.find((r) => r.id === id)!,
    days: plan.ids.flatMap((x, d) => (x === id ? [dayName(d)] : [])),
  }));
  // ponytail: steps run one after another. Overlap them if the total reads too long.
  let at = 10;
  const steps = [
    { at: 0, title: "Rice on", note: "Cook the week's rice in batches", tag: "All week" },
    ...dishes.map(({ recipe, days }) => {
      const step = { at, title: recipe.prep, note: recipe.name, tag: days.join(" · ") };
      at += recipe.minutes;
      return step;
    }),
    { at, title: "Portion and label", note: "Label containers by day. Chill what you eat within 3 days, freeze the rest.", tag: "All week" },
  ];

  return (
    <>
      <Back href="/trip" label="Back to trip list">Sunday prep</Back>
      <Title eyebrow={`One cook · about ${clock(at + 15)} h`}>Cook once, eat all week.</Title>
      <ol className={`${card} space-y-3 p-4`}>
        {steps.map((s) => (
          <li key={s.at + s.title} className="flex gap-3">
            <span className="w-11 flex-none pt-0.5 font-mono text-[13px] font-semibold">{clock(s.at)}</span>
            <span className="flex-1 space-y-1 border-b border-sage pb-3">
              <span className="block text-[15px] font-bold">{s.title}</span>
              <span className="block text-[13px] text-ink/70">{s.note}</span>
              <Pill tone="sage">{s.tag}</Pill>
            </span>
          </li>
        ))}
      </ol>
      <Link href="/pantry" className={`mt-auto ${btnInk}`}>Done prepping</Link>
    </>
  );
}
