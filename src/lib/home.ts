// The numbers on the home page: one sample week priced at both stores, and the best protein buys.
import { proteinPerDollar, recipeProtein, week, type Data, type StoreId } from "../../supabase/functions/_shared/plan.ts";

// a week that leaves no perishable pack half used at Sheng Siong; Friday cooks only what is already open
const SAMPLE = ["hainanese", "tofu-chicken", "sambal-tempeh", "tempeh-kailan", "tofu-fried-rice"];

export function summarise(data: Data, asOf: string) {
  const meals = SAMPLE.map((id) => data.recipes.find((r) => r.id === id)!);
  const weeks = (["shengsiong", "fairprice"] as StoreId[]).map((store) => ({ store, ...week(data, SAMPLE, store) }));
  return {
    asOf,
    stores: weeks.map(({ store, total, wasted }) => ({ store, total, wasted })),
    protein: weeks[0].protein,
    meals: meals.map((r, i) => ({
      name: r.name,
      protein: recipeProtein(data, r),
      leftovers: i === 4 && Object.keys(r.uses).every((k) => meals.slice(0, i).some((m) => k in m.uses)),
    })),
    top: proteinPerDollar(data, "shengsiong")
      .slice(0, 5)
      .map((p) => ({ label: data.items[p.item].label, name: p.name, grams: p.grams })),
  };
}

export type Home = ReturnType<typeof summarise>;
