"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./ui";

const TABS = [
  ["/week", "Week", "M4 5h16v3H4zM4 11h16v3H4zM4 17h16v3H4z"],
  ["/recipes", "Recipes", "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"],
  ["/protein", "Protein", "M6 20V10M12 20V4M18 20v-7"],
  ["/pantry", "Pantry", "M4 7h16v13H4zM4 11h16M9 4h6"],
] as const;

export function TabBar() {
  const path = usePathname();
  if (!TABS.some(([href]) => href === path)) return null; // flow screens have their own back button
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-cream px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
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
