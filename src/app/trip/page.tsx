"use client";

import Link from "next/link";
import { SECTIONS, SERVINGS, STORE_NAMES, week } from "../../../supabase/functions/_shared/plan.ts";
import { useData } from "../data";
import { dayName, money, useApp } from "@/lib/app";
import { Back, btnInk, btnLine, NoPlan } from "../ui";

// one dot colour per day, repeating after a week
const DOTS = ["bg-green", "bg-green/70", "bg-green/40", "bg-paper", "bg-ink", "bg-ink/60", "bg-sage"];
const dot = "size-[13px] rounded-full border border-ink";

export default function Trip() {
  const { data, note, asOf } = useData();
  const [app] = useApp();
  if (!app) return null;
  const { plan } = app;
  if (!plan) return <NoPlan />;
  const w = week(data, plan.ids, plan.store);
  const servings = plan.ids.length * SERVINGS;

  return (
    <div className="-mx-5 -mt-5 -mb-28 flex min-h-dvh flex-col gap-4 bg-sage px-4 py-5">
      <Back href="/" label="Back to week">One trip. Done.</Back>

      <div>
        <div className="space-y-2.5 rounded-t-md bg-paper px-4 pt-4 pb-3.5 font-mono text-xs">
          <div className="text-center">
            <h1 className="text-xl font-extrabold uppercase tracking-wide">{STORE_NAMES[plan.store]} trip</h1>
            <div className="text-ink/70">{plan.ids.length} meals · online prices, {asOf}</div>
          </div>

          {SECTIONS.map((section) => {
            const lines = w.lines.filter((l) => data.items[l.item].section === section);
            return lines.length === 0 ? null : (
              <section key={section} className="space-y-1 border-t-[1.5px] border-dashed border-ink pt-2">
                <h2 className="font-mono font-semibold uppercase tracking-wider">{section}</h2>
                {lines.map((l) => (
                  <div key={l.item} className="space-y-1">
                    {l.buys.map(({ product, packs }) => (
                      <label key={product.size} className="flex min-h-7 items-center gap-2 has-checked:line-through has-checked:opacity-60">
                        <input type="checkbox" />
                        <span className="w-5 text-ink/70">{packs}x</span>
                        <span className="min-w-0 flex-1">{product.name}</span>
                        <span className="font-semibold">{money(packs * product.price)}</span>
                      </label>
                    ))}
                    {data.items[l.item].unit === "pc" && (
                      <div className="flex flex-wrap gap-[3px] pl-12" aria-label={`${l.need} used, ${l.left} spare`} role="img">
                        {l.days.map((d, i) => <span key={i} className={`${dot} ${DOTS[d % 7]}`} />)}
                        {Array.from({ length: l.left }, (_, i) => <span key={`spare${i}`} className={`${dot} border-dashed`} />)}
                      </div>
                    )}
                  </div>
                ))}
              </section>
            );
          })}

          <ul className="flex flex-wrap gap-2.5 text-[11px] text-ink/70">
            {plan.ids.slice(0, 7).map((_, d) => (
              <li key={d} className="flex items-center gap-1"><span className={`${dot} ${DOTS[d]} size-2.5`} />{dayName(d)}</li>
            ))}
            <li className="flex items-center gap-1"><span className={`${dot} size-2.5 border-dashed`} />spare</li>
          </ul>

          <dl className="space-y-1 border-t-[1.5px] border-dashed border-ink pt-2">
            <div className="flex justify-between text-[15px] font-semibold"><dt>TOTAL</dt><dd>{money(w.total)}</dd></div>
            <div className="flex justify-between text-ink/70"><dt>{servings} servings</dt><dd>{money(w.total / servings)} each</dd></div>
            <div className="flex justify-between text-ink/70"><dt>Half-used packs</dt><dd>{w.wasted}</dd></div>
          </dl>
        </div>
        {/* torn receipt edge */}
        <div aria-hidden className="h-3 bg-paper [mask:conic-gradient(from_135deg_at_top,#0000,#000_1deg_89deg,#0000_90deg)_50%/18px_100%]" />
      </div>

      <p className="text-center text-[11px] text-ink/70">{note}</p>
      <div className="mt-auto grid grid-cols-2 gap-2">
        <Link href="/compare" className={btnLine}>Compare stores</Link>
        <Link href="/prep" className={btnInk}>Start cooking</Link>
      </div>
    </div>
  );
}
