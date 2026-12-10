import { parsePack } from "./pack.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untrusted actor output, validated in toRow
type Item = Record<string, any>;

export function toRow(store: "fairprice" | "shengsiong", item: Item, scrapedAt: string) {
  const fp = store === "fairprice";
  const id = fp ? item.productId : item.id;
  const price = Number(item.price);
  if (!id || !item.name || !(price > 0)) return null;
  const packRaw: string | null = (fp ? item.displayUnit : item.packSize) ?? null;

  return {
    store_id: store,
    external_id: String(id),
    name: String(item.name),
    brand: item.brand ?? null,
    category: (fp ? item.category : item.categoryKeywords) ?? null,
    price,
    list_price: Number(fp ? item.listPrice : item.prevPrice) || price,
    promo_text: (fp ? item.promotions?.join("; ") : item.promoType) || null,
    pack_raw: packRaw,
    ...parsePack(packRaw, String(item.name)),
    // Stores only tag what is certified: a missing tag is unknown, not "not halal".
    is_halal: (fp ? item.isHalal === true : /halal/i.test(JSON.stringify(item.dietaryHabits ?? ""))) || null,
    in_stock: fp ? item.inStock !== false : !item.isSoldOut,
    url: item.productUrl ?? null,
    scraped_at: scrapedAt,
    raw: item,
  };
}
