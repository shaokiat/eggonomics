import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePack } from "./pack.ts";
import { toRow } from "./products.ts";

test("parsePack", () => {
  const p = (raw: string | null, name?: string) => {
    const r = parsePack(raw, name);
    return [r.pack_count, r.pack_weight_g, r.piece_weight_g, r.count_source];
  };
  assert.deepEqual(p("10 x 55g"), [10, 550, 55, "pack"]);
  assert.deepEqual(p("10 per pack"), [10, null, null, "pack"]);
  assert.deepEqual(p("550 G", "Fresh Eggs 10s"), [10, 550, 55, "name"]);
  assert.deepEqual(p("500-600 g"), [null, 500, null, null]);
  assert.deepEqual(p("1.5kg"), [null, 1500, null, null]);
  assert.deepEqual(p("6 x 1L"), [6, 6000, 1000, "pack"]);
  assert.deepEqual(p(null, "Garlic"), [null, null, null, null]);
});

test("toRow", () => {
  const fp = toRow("fairprice", { productId: 1, name: "Tofu", price: 1.2, displayUnit: "300g" }, "t");
  assert.equal(fp?.external_id, "1");
  assert.equal(fp?.pack_weight_g, 300);
  assert.equal(fp?.is_halal, null);
  assert.equal(toRow("fairprice", { productId: 3, name: "Egg", price: 1, isHalal: false }, "t")?.is_halal, null);
  const ss = toRow("shengsiong", { id: "a", name: "Ham", price: 3, prevPrice: 4, dietaryHabits: ["Halal"], isSoldOut: true }, "t");
  assert.deepEqual([ss?.list_price, ss?.is_halal, ss?.in_stock], [4, true, false]);
  assert.equal(toRow("fairprice", { productId: 2, name: "No price" }, "t"), null);
});
