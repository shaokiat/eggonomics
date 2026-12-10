"use client";

// ponytail: goals and plan live on this device. Move to user_goals/plans with anonymous auth later.
import { useMemo, useSyncExternalStore } from "react";
import type { Goals, Recipe, StoreId } from "../../supabase/functions/_shared/plan.ts";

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

/** The stored value is undefined until the browser has loaded (server render and first paint). */
function useStored<T>(key: string, fallback: T) {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(key) ?? "", () => undefined);
  const value = useMemo<T | undefined>(() => {
    if (raw === undefined) return undefined;
    try {
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }, [raw, fallback]);
  const save = (next: T) => {
    localStorage.setItem(key, JSON.stringify(next));
    listeners.forEach((fn) => fn());
  };
  return [value, save] as const;
}

export const useApp = () => useStored(KEY, DEFAULT);

// separate key: saving goals or a plan must never overwrite the user's recipes
const NO_RECIPES: Recipe[] = [];
export const useRecipes = () => useStored("eggonomics-recipes", NO_RECIPES);

export const money = (n: number) => `$${n.toFixed(2)}`;
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const dayName = (i: number) => DAYS[i] ?? `+${i - 6}`;
export const qty = (n: number, unit: "g" | "pc") => (unit === "g" ? `${Math.round(n)}g` : `${n}`);

export const goalLabels = (g: Goals) => [
  `${g.protein}g protein / day`,
  `$${g.budget} / week`,
  ...(g.vegetarian ? ["Vegetarian"] : []),
  ...(g.noSeafood ? ["No seafood"] : []),
  `${g.meals} meals`,
];

// what is already in the basket on the shopping list
const NOTHING: string[] = [];
export const useBasket = () => useStored("eggonomics-basket", NOTHING);
