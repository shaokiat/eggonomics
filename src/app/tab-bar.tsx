"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { goalLabels, useApp } from "@/lib/app";
import { Icon } from "./ui";

const TABS = [
  ["/", "Week", "M4 5h16v3H4zM4 11h16v3H4zM4 17h16v3H4z"],
  ["/recipes", "Recipes", "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"],
  ["/protein", "Protein", "M6 20V10M12 20V4M18 20v-7"],
  ["/pantry", "Pantry", "M4 7h16v13H4zM4 11h16M9 4h6"],
] as const;

export function TabBar() {
  const path = usePathname();
  if (!TABS.some(([href]) => href === path)) return null; // flow screens have their own back button
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 md:hidden bg-gradient-to-t from-cream px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <ul className="mx-auto grid max-w-[398px] grid-cols-4 gap-1 rounded-[18px] border-[1.5px] border-ink bg-paper p-1.5">
        {TABS.map(([href, label, icon]) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={path === href ? "page" : undefined}
              className="flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold text-ink/70 aria-[current=page]:bg-sage aria-[current=page]:text-green"
            >
              <Icon d={icon} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const STORES = ["/compare", "Stores", "M4 9l1-5h14l1 5M5 9v11h14V9M9 20v-6h6v6"] as const;

export function Sidebar() {
  const path = usePathname();
  const [app] = useApp();
  return (
    <aside className="sticky top-0 hidden h-dvh w-[220px] flex-none flex-col gap-6 overflow-y-auto border-r-[1.5px] border-ink bg-paper px-5 py-7 md:flex">
      <Link href="/" className="font-heading text-[26px] font-extrabold tracking-tight text-green">eggonomics</Link>
      <nav aria-label="Main">
        <ul className="space-y-1">
          {[TABS[0], STORES, ...TABS.slice(1)].map(([href, label, icon]) => (
            <li key={href}>
              <Link href={href} aria-current={path === href ? "page" : undefined} className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold aria-[current=page]:bg-sage aria-[current=page]:text-green">
                <Icon d={icon} />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {app && (
        <div className="space-y-1.5 rounded-[14px] bg-sage p-3.5 text-[13px]">
          <p className="font-bold">Your goals</p>
          <p>{goalLabels(app.goals).join(" · ")}</p>
          <Link href="/goals" className="font-semibold text-green underline">Edit goals</Link>
        </div>
      )}
    </aside>
  );
}
