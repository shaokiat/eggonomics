"use client";

import Link from "next/link";
import { SECTIONS, sellsAll, STORE_NAMES, week, type StoreId } from "../../../../supabase/functions/_shared/plan.ts";
import { useData } from "../data";
import { money, useApp, useBasket } from "@/lib/app";
import { Back, btnInk, btnLine, card, CHECK, Eyebrow, Icon, NoPlan } from "../ui";

export default function Trip() {
  const { data, asOf } = useData();
  const [app, save] = useApp();
  const [basket = [], saveBasket] = useBasket();
  if (!app) return null;
  const { plan, goals } = app;
  if (!plan) return <NoPlan />;
  const w = week(data, plan.ids, plan.store);
  const rows = w.lines.map((l) => {
    const detail = l.buys.map((b) => `${b.packs} × ${b.product.name}`).join(" + ");
    // a tick belongs to this exact purchase: a different store, product or count starts unticked
    const key = `${plan.store}: ${detail}`;
    return { item: l.item, detail, key, done: basket.includes(key), price: l.buys.reduce((sum, b) => sum + b.packs * b.product.price, 0) };
  });
  const done = rows.filter((r) => r.done);
  const other: StoreId = plan.store === "fairprice" ? "shengsiong" : "fairprice";
  const otherSellsAll = plan.ids.every((id) => sellsAll(data, data.recipes.find((r) => r.id === id)!, other));

  return (
    <div className="-mx-5 -mt-5 -mb-28 flex h-screen-fit flex-col gap-3.5 p-5">
      <Back href="/week" label="Back to week">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">{STORE_NAMES[plan.store]} list</h1>
        <span className="block text-[13px] font-normal">{plan.ids.length} meals · online prices as of {asOf}</span>
      </Back>

      <div className={`${card} space-y-2 px-3.5 py-3`}>
        <div className="flex items-baseline justify-between gap-2">
          <span role="status" className="text-[15px] font-bold">{done.length} of {rows.length} in basket</span>
          <span className="text-sm text-ink/70">{money(done.reduce((sum, r) => sum + r.price, 0))} of {money(w.total)}</span>
        </div>
        <div className="h-2 rounded-full bg-sage"><div className="h-2 rounded-full bg-green" style={{ width: `${(done.length / rows.length) * 100}%` }} /></div>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto">
        {SECTIONS.map((section) => {
          const inSection = rows.filter((r) => data.items[r.item].section === section);
          return inSection.length === 0 ? null : (
            <section key={section} className="space-y-1.5">
              <Eyebrow>{section}</Eyebrow>
              <ul className={`${card} overflow-hidden`}>
                {inSection.map((r) => (
                  <li key={r.item} className="border-sage not-first:border-t">
                    <button
                      aria-pressed={r.done}
                      onClick={() => saveBasket(r.done ? basket.filter((k) => k !== r.key) : [...basket, r.key])}
                      className="group flex min-h-16 w-full items-center gap-3.5 px-3.5 py-2.5 text-left aria-pressed:bg-cream"
                    >
                      <span className="flex size-7 flex-none items-center justify-center rounded-lg border-2 border-ink text-paper group-aria-pressed:border-green group-aria-pressed:bg-green">
                        {r.done && <Icon d={CHECK} size={18} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-semibold group-aria-pressed:text-ink/70 group-aria-pressed:line-through">{data.items[r.item].label}</span>
                        <span className="block text-[13px] text-ink/70">{r.detail}</span>
                      </span>
                      <span className="text-base font-bold group-aria-pressed:text-ink/70">{money(r.price)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {otherSellsAll ? (
          // same dishes at the other store's prices, so the number on the button is what you get
          <button className={btnLine} onClick={() => save({ goals, plan: { ...plan, store: other } })}>
            {STORE_NAMES[other]}: {money(week(data, plan.ids, other).total)}
          </button>
        ) : (
          <Link href="/compare" className={btnLine}>Compare stores</Link>
        )}
        <Link href="/prep" className={btnInk}>Start cooking</Link>
      </div>
    </div>
  );
}
