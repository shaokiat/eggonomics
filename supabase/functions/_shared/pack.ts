export type Pack = {
  pack_count: number | null;
  pack_weight_g: number | null;
  piece_weight_g: number | null;
  count_source: "pack" | "name" | null;
};

// ponytail: ml counts as grams (density 1). Add densities if oils/sauces skew protein or cost.
const UNIT = { g: 1, ml: 1, kg: 1000, l: 1000 } as const;
const WEIGHT = /(?:(\d+)\s*x\s*)?(\d+(?:\.\d+)?)\s*(kg|g|ml|l)\b/i;
const COUNT = /\b(\d+)\s*(?:'?s\b|per pack\b|pcs?\b|pieces?\b|eggs?\b)/i;

/** Reads count and weight from the store's pack string, falling back to the product name. */
export function parsePack(packRaw: string | null | undefined, name = ""): Pack {
  // "500-600 g": count on the smaller weight so a trip never comes up short
  const raw = (packRaw ?? "").replace(/(\d+(?:\.\d+)?)\s*-\s*\d+(?:\.\d+)?(?=\s*(?:kg|g|ml|l)\b)/i, "$1");
  const w = raw.match(WEIGHT) ?? name.match(WEIGHT);
  const rawCount = raw.match(COUNT)?.[1] ?? raw.match(WEIGHT)?.[1];
  const nameCount = name.match(COUNT)?.[1] ?? name.match(WEIGHT)?.[1];
  const count = Number(rawCount ?? nameCount) || null;

  const each = w ? Number(w[2]) * UNIT[w[3].toLowerCase() as keyof typeof UNIT] : null;
  const multiplied = w?.[1] ? Number(w[1]) : null; // "10 x 55g"
  const total = each === null ? null : each * (multiplied ?? 1);

  return {
    pack_count: count,
    pack_weight_g: total,
    piece_weight_g: multiplied ? each : total && count ? Math.round((total / count) * 10) / 10 : null,
    count_source: rawCount ? "pack" : nameCount ? "name" : null,
  };
}
