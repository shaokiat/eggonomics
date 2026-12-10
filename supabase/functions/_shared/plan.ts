// Pure planning maths: no Deno, no browser APIs. Used by the app now, by Edge Functions later.

export type StoreId = "fairprice" | "shengsiong";
export const STORE_NAMES: Record<StoreId, string> = { fairprice: "FairPrice", shengsiong: "Sheng Siong" };
export const SECTIONS = ["Meat & seafood", "Eggs & chilled", "Produce", "Dry goods"] as const;

/** One dish per day, cooked as 4 portions that one person eats that day. */
export const SERVINGS = 4;

export type Item = {
  label: string;
  unit: "g" | "pc";
  section: (typeof SECTIONS)[number];
  protein: number; // grams per 100 g, or per piece
  staple?: boolean; // keeps for weeks, so leftovers are not waste
  keepsDays?: number;
  meat?: boolean;
  seafood?: boolean;
};
export type Product = { item: string; store: StoreId; name: string; price: number; size: number };
export type Recipe = { id: string; name: string; uses: Record<string, number>; steps: string[]; prep: string; minutes: number };
export type Data = { items: Record<string, Item>; products: Product[]; recipes: Recipe[] };
export type Goals = {
  protein: number;
  budget: number;
  meals: number;
  vegetarian: boolean;
  noSeafood: boolean;
  store: StoreId | "cheaper";
};

export type Buy = { product: Product; packs: number };
export type Basket = { buys: Buy[]; cost: number; bought: number };
export type Line = Basket & { item: string; need: number; left: number; wasted: boolean; days: number[] };
export type Week = { lines: Line[]; total: number; protein: number; wasted: number };

export type ProductRow = {
  item: string;
  store_id: StoreId;
  name: string;
  price: number;
  pack_raw: string | null;
  pack_count: number | null;
  pack_weight_g: number | null;
};

/** Database rows to buyable packs. Rows whose pack size is unknown for the ingredient's unit are dropped. */
export const toProducts = (rows: ProductRow[], items: Record<string, Item>): Product[] =>
  rows.flatMap((r) => {
    const size = Number(items[r.item]?.unit === "pc" ? r.pack_count : r.pack_weight_g);
    const name = r.pack_raw ? `${r.name} (${r.pack_raw})` : r.name;
    return items[r.item] && size > 0 ? [{ item: r.item, store: r.store_id, name, price: Number(r.price), size }] : [];
  });

export const recipeProtein = (data: Data, r: Recipe) =>
  Object.entries(r.uses).reduce((sum, [key, qty]) => {
    const item = data.items[key];
    return sum + (item.unit === "g" ? (qty / 100) * item.protein : qty * item.protein);
  }, 0) / SERVINGS;

export const sellsAll = (data: Data, r: Recipe, store: StoreId) =>
  Object.keys(r.uses).every((key) => data.products.some((p) => p.store === store && p.item === key));

export const eligible = (data: Data, goals: Pick<Goals, "vegetarian" | "noSeafood">, store: StoreId) =>
  data.recipes.filter(
    (r) =>
      sellsAll(data, r, store) &&
      !Object.keys(r.uses).some((key) => {
        const i = data.items[key];
        return (goals.vegetarian && (i.meat || i.seafood)) || (goals.noSeafood && i.seafood);
      }),
  );

/** Protein sources at a store, best value first: grams of protein per $1 from each one's best pack. */
export function proteinPerDollar(data: Data, store: StoreId, vegetarian = false) {
  const best = new Map<string, { item: string; name: string; grams: number }>();
  for (const p of data.products) {
    const item = data.items[p.item];
    const source = item.section === "Meat & seafood" || item.section === "Eggs & chilled" || p.item === "tuna";
    if (p.store !== store || !source || (vegetarian && (item.meat || item.seafood))) continue;
    const grams = ((item.unit === "g" ? p.size / 100 : p.size) * item.protein) / p.price;
    if (grams > (best.get(p.item)?.grams ?? 0)) best.set(p.item, { item: p.item, name: p.name, grams });
  }
  return [...best.values()].sort((a, b) => b.grams - a.grams);
}

/** How much more than the cheapest basket we pay to leave less of a perishable behind. */
const WASTE_PREMIUM = 1.25;

/**
 * Packs covering `need`, mixing up to two sizes. Staples: cheapest. Perishables: least left over
 * among baskets costing at most WASTE_PREMIUM x the cheapest.
 */
// ponytail: two sizes per ingredient. A third rarely helps; use a knapsack if it ever does.
export function pickPacks(products: Product[], need: number, keeps: boolean): Basket {
  const bySize = new Map<number, Product>();
  for (const p of products) if (p.price < (bySize.get(p.size)?.price ?? Infinity)) bySize.set(p.size, p);
  const sizes = [...bySize.values()];

  const baskets: Basket[] = [];
  for (const a of sizes)
    for (const b of sizes)
      for (let n = 0; n <= Math.ceil(need / a.size); n++) {
        const m = Math.max(0, Math.ceil((need - n * a.size) / b.size));
        if (a === b && m > 0 && n > 0) continue; // same as buying one size
        const buys = [{ product: a, packs: n }, { product: b, packs: m }].filter((x) => x.packs > 0);
        baskets.push({ buys, cost: n * a.price + m * b.price, bought: n * a.size + m * b.size });
      }

  const cheapest = Math.min(...baskets.map((x) => x.cost));
  const affordable = baskets.filter((x) => x.cost <= cheapest * (keeps ? 1 : WASTE_PREMIUM) + 1e-9);
  return affordable.sort((x, y) => (keeps ? 0 : x.bought - y.bought) || x.cost - y.cost || x.bought - y.bought)[0];
}

// planWeek asks for the same quantities thousands of times
const cache = new WeakMap<Product[], Map<string, Basket>>();
function basket(data: Data, store: StoreId, item: string, need: number) {
  const seen = cache.get(data.products) ?? new Map<string, Basket>();
  cache.set(data.products, seen);
  const key = `${store}|${item}|${need}`;
  const hit = seen.get(key) ?? pickPacks(data.products.filter((p) => p.store === store && p.item === item), need, !!data.items[item].staple);
  seen.set(key, hit);
  return hit;
}

/** One serving of a dish in a planned week: its share of the packs that week actually buys. */
export const dishCost = (w: Week, r: Recipe) =>
  Object.entries(r.uses).reduce((sum, [item, qty]) => {
    const line = w.lines.find((l) => l.item === item)!;
    return sum + (qty / line.bought) * line.cost;
  }, 0) / SERVINGS;

/** One serving of a dish outside any plan: amounts used, priced from the cheapest packs. */
export const soloCost = (data: Data, r: Recipe, store: StoreId) =>
  Object.entries(r.uses).reduce((sum, [item, qty]) => {
    const { cost, bought } = pickPacks(data.products.filter((p) => p.store === store && p.item === item), qty, true);
    return sum + (qty / bought) * cost;
  }, 0) / SERVINGS;

/** Merges the week's ingredients and picks packs for each. ids[n] is the dish for day n. */
export function week(data: Data, ids: string[], store: StoreId): Week {
  const need = new Map<string, { qty: number; days: number[] }>();
  let protein = 0;
  ids.forEach((id, day) => {
    const recipe = data.recipes.find((r) => r.id === id)!;
    protein += recipeProtein(data, recipe) * SERVINGS;
    for (const [key, qty] of Object.entries(recipe.uses)) {
      const entry = need.get(key) ?? { qty: 0, days: [] };
      entry.qty += qty;
      // egg-carton dots need one entry per piece
      if (data.items[key].unit === "pc") entry.days.push(...Array<number>(qty).fill(day));
      else entry.days.push(day);
      need.set(key, entry);
    }
  });

  const lines = [...need].map(([key, { qty, days }]): Line => {
    const best = basket(data, store, key, qty);
    const left = best.bought - qty;
    const smallest = Math.min(...best.buys.map((x) => x.product.size));
    const wasted = !data.items[key].staple && left > smallest * 0.25;
    return { item: key, ...best, need: qty, left, wasted, days };
  });

  return {
    lines,
    total: lines.reduce((sum, l) => sum + l.cost, 0),
    protein: ids.length ? protein / ids.length : 0,
    wasted: lines.filter((l) => l.wasted).length,
  };
}

/** Lower is better: money, then half-used perishables, then missing the goals. */
const score = (w: Week, goals: Goals) =>
  w.total +
  w.lines.reduce((s, l) => s + (l.wasted ? (l.left / l.bought) * l.cost : 0), 0) +
  3 * Math.max(0, goals.protein - w.protein) +
  5 * Math.max(0, w.total - goals.budget);

function* combos<T>(pool: T[], k: number, start = 0): Generator<T[]> {
  if (k === 0) return void (yield []);
  for (let i = start; i <= pool.length - k; i++)
    for (const rest of combos(pool, k - 1, i + 1)) yield [pool[i], ...rest];
}

/** Tries every set of dishes and keeps the best, or picks one at a time when there are too many sets. Repeats dishes only when the pool is too small. */
export function planWeek(data: Data, goals: Goals, store: StoreId): string[] | null {
  const ids = eligible(data, goals, store).map((r) => r.id);
  if (!ids.length) return null;
  const repeats = Math.ceil(goals.meals / ids.length);
  const fixed = Array.from({ length: repeats - 1 }, () => ids).flat();
  const k = goals.meals - fixed.length;
  const rate = (picked: string[]) => score(week(data, [...fixed, ...picked], store), goals);

  let sets = 1;
  for (let i = 0; i < k; i++) sets = (sets * (ids.length - i)) / (i + 1);
  // ponytail: greedy past 5000 sets can miss the best week. Add a swap pass if plans look poor.
  if (sets > 5000) {
    const picked: string[] = [];
    while (picked.length < k) {
      const options = ids.filter((id) => !picked.includes(id)).map((id) => ({ id, s: rate([...picked, id]) }));
      picked.push(options.reduce((a, b) => (b.s < a.s ? b : a)).id);
    }
    return [...fixed, ...picked];
  }

  let best: string[] = [];
  let bestScore = Infinity;
  for (const combo of combos(ids, k)) {
    const s = rate(combo);
    if (s < bestScore) [best, bestScore] = [combo, s];
  }
  return [...fixed, ...best];
}
