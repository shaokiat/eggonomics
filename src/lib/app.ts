"use client";

// ponytail: goals and plan live on this device. Move to user_goals/plans with anonymous auth later.
import { useMemo, useSyncExternalStore } from "react";
import type { Goals, StoreId } from "../../supabase/functions/_shared/plan.ts";

export type App = { goals: Goals; plan?: { store: StoreId; ids: string[] } };

const KEY = "eggonomics-v2";
const DEFAULT: App = { goals: { protein: 120, budget: 60, meals: 5, vegetarian: false, noSeafood: false, store: "cheaper" } };
const listeners = new Set<() => void>();

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
};

/** `app` is undefined until the browser has loaded (server render and first paint). */
export function useApp() {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) ?? "", () => undefined);
  const app = useMemo<App | undefined>(() => {
    if (raw === undefined) return undefined;
    try {
      return raw ? (JSON.parse(raw) as App) : DEFAULT;
    } catch {
      return DEFAULT;
    }
  }, [raw]);
  const save = (next: App) => {
    localStorage.setItem(KEY, JSON.stringify(next));
    listeners.forEach((fn) => fn());
  };
  return [app, save] as const;
}

export const money = (n: number) => `$${n.toFixed(2)}`;
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const dayName = (i: number) => DAYS[i] ?? `+${i - 6}`;
export const qty = (n: number, unit: "g" | "pc") => (unit === "g" ? `${Math.round(n)}g` : `${n}`);
