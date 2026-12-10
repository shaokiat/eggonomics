import assert from "node:assert/strict";
import { test } from "node:test";
import { ITEMS, RECIPES } from "../../../src/data/kitchen.ts";
import { dishCost, eligible, pickPacks, proteinPerDollar, planWeek, toProducts, week, type Data, type Goals, type ProductRow, type StoreId } from "./plan.ts";

// test shelf: every ingredient in 500 g (or 10 piece) packs at $2, except gaps listed here
const missing: Record<StoreId, string[]> = { fairprice: [], shengsiong: ["gochujang", "fish"] };
const rows = (["fairprice", "shengsiong"] as StoreId[]).flatMap((store_id) =>
  Object.keys(ITEMS)
    .filter((item) => !missing[store_id].includes(item))
    .map((item): ProductRow => ({ item, store_id, name: item, price: 2, pack_raw: null, pack_count: 10, pack_weight_g: 500 })),
);
const data: Data = { items: ITEMS, recipes: RECIPES, products: toProducts(rows, ITEMS) };
const goals: Goals = { protein: 120, budget: 60, meals: 5, vegetarian: false, noSeafood: false, store: "cheaper" };

test("toProducts sizes by unit and drops unusable rows", () => {
  const base = { store_id: "fairprice" as const, name: "x", price: 1, pack_raw: "6 S", pack_count: 6, pack_weight_g: null };
  const out = toProducts([{ ...base, item: "egg" }, { ...base, item: "rice" }, { ...base, item: "unknown" }], ITEMS);
  assert.deepEqual(out, [{ item: "egg", store: "fairprice", name: "x (6 S)", price: 1, size: 6 }]);
});

const pack = (size: number, price: number) => ({ item: "egg", store: "fairprice" as const, name: `${size}`, price, size });
const bought = (b: ReturnType<typeof pickPacks>) => b.buys.map((x) => `${x.packs}x${x.product.size}`).sort();

test("pickPacks mixes sizes to leave less behind", () => {
  const eggs = [pack(30, 4.95), pack(10, 2.7)];
  assert.deepEqual(bought(pickPacks(eggs, 34, false)), ["1x10", "1x30"]); // not 2x30
  assert.deepEqual(bought(pickPacks(eggs, 30, false)), ["1x30"]);
  // pays a little more to leave nothing, but not a lot more
  assert.deepEqual(bought(pickPacks([pack(1000, 4.95), pack(300, 2.55)], 600, false)), ["2x300"]);
  assert.deepEqual(bought(pickPacks([pack(1000, 4.95), pack(300, 4)], 600, false)), ["1x1000"]);
  // staples keep, so cheapest wins
  assert.deepEqual(bought(pickPacks([pack(1000, 4.95), pack(300, 2.55)], 600, true)), ["1x1000"]);
});

test("week merges ingredients and buys whole packs", () => {
  const w = week(data, ["teriyaki", "hainanese"], "fairprice");
  const thigh = w.lines.find((l) => l.item === "thigh")!;
  assert.deepEqual([thigh.need, thigh.bought, thigh.left, thigh.wasted], [1200, 1500, 300, true]);
  assert.equal(w.lines.find((l) => l.item === "rice")!.wasted, false);
  assert.equal(w.total, w.lines.reduce((s, l) => s + l.cost, 0));
});

test("eligibility follows store stock and diet", () => {
  const ids = (g: Partial<Goals>, s: StoreId) => eligible(data, { ...goals, ...g }, s).map((r) => r.id);
  assert.ok(!ids({}, "shengsiong").includes("gochujang"));
  assert.ok(ids({}, "fairprice").includes("gochujang"));
  assert.deepEqual(ids({ vegetarian: true }, "shengsiong"), ["sambal-tempeh", "tomato-egg", "tempeh-kailan", "tofu-fried-rice"]);
  assert.ok(!ids({ noSeafood: true }, "fairprice").includes("tuna-egg"));
});

test("planWeek fills every day, repeating only when the pool is small", () => {
  const five = planWeek(data, goals, "fairprice")!;
  assert.equal(new Set(five).size, 5);
  const veg = planWeek(data, { ...goals, vegetarian: true, meals: 7 }, "shengsiong")!;
  assert.equal(veg.length, 7);
  assert.equal(new Set(veg).size, 4);
});

test("planWeek stays fast and fills the week with many added recipes", () => {
  const copies = Array.from({ length: 40 }, (_, i) => ({ ...RECIPES[i % RECIPES.length], id: `custom-${i}` }));
  const ids = planWeek({ ...data, recipes: [...RECIPES, ...copies] }, { ...goals, meals: 10 }, "fairprice")!;
  assert.equal(new Set(ids).size, 10);
});

test("per-serving prices are shares of the week's packs, so they never exceed its total", () => {
  const ids = ["teriyaki", "hainanese", "fried-rice"];
  const w = week(data, ids, "fairprice");
  const dishes = ids.reduce((sum, id) => sum + dishCost(w, RECIPES.find((r) => r.id === id)!) * 4, 0);
  const used = w.lines.reduce((sum, l) => sum + (l.need / l.bought) * l.cost, 0);
  assert.ok(Math.abs(dishes - used) < 1e-9);
  assert.ok(dishes <= w.total);
});

test("protein per dollar ranks each source once, best value first", () => {
  const rows = proteinPerDollar(data, "fairprice");
  assert.equal(new Set(rows.map((r) => r.item)).size, rows.length);
  assert.ok(rows.every((r, i) => i === 0 || r.grams <= rows[i - 1].grams));
  assert.ok(proteinPerDollar(data, "fairprice", true).every((r) => !data.items[r.item].meat));
});
