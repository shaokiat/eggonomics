import assert from "node:assert/strict";
import { test } from "node:test";
import { ITEMS, RECIPES } from "../../../src/data/kitchen.ts";
import { eligible, planWeek, toProducts, week, type Data, type Goals, type ProductRow, type StoreId } from "./plan.ts";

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

test("week merges ingredients and buys the cheapest whole packs", () => {
  const w = week(data, ["teriyaki", "hainanese"], "fairprice");
  const thigh = w.lines.find((l) => l.item === "thigh")!;
  assert.deepEqual([thigh.need, thigh.packs, thigh.left, thigh.wasted], [1200, 3, 300, true]);
  assert.equal(w.lines.find((l) => l.item === "rice")!.wasted, false);
  assert.equal(w.total, w.lines.reduce((s, l) => s + l.packs * l.product.price, 0));

  const bulk = { item: "thigh", store: "fairprice" as const, name: "bulk", price: 3, size: 2000 };
  const cheaper = week({ ...data, products: [...data.products, bulk] }, ["teriyaki", "hainanese"], "fairprice");
  assert.equal(cheaper.lines.find((l) => l.item === "thigh")!.product.name, "bulk");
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
