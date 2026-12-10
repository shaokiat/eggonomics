// The curated recipe pool. Prices come from the scraped `products` table, not from here.
// Protein values are rough per-100 g (per egg) estimates.
import type { Item, Recipe } from "../../supabase/functions/_shared/plan.ts";

const MEAT = "Meat & seafood", CHILLED = "Eggs & chilled", PRODUCE = "Produce", DRY = "Dry goods";

export const ITEMS: Record<string, Item> = {
  thigh: { label: "Chicken thigh", unit: "g", section: MEAT, protein: 17, meat: true, keepsDays: 3 },
  breast: { label: "Chicken breast", unit: "g", section: MEAT, protein: 23, meat: true, keepsDays: 3 },
  pork: { label: "Minced pork", unit: "g", section: MEAT, protein: 18, meat: true, keepsDays: 2 },
  fish: { label: "Dory fillet", unit: "g", section: MEAT, protein: 18, seafood: true, keepsDays: 2 },
  tuna: { label: "Canned tuna", unit: "g", section: DRY, protein: 24, seafood: true, staple: true },
  egg: { label: "Eggs", unit: "pc", section: CHILLED, protein: 6.3, keepsDays: 14 },
  tofu: { label: "Firm tofu", unit: "g", section: CHILLED, protein: 12, keepsDays: 3 },
  eggtofu: { label: "Egg tofu", unit: "g", section: CHILLED, protein: 6, keepsDays: 5 },
  tempeh: { label: "Tempeh", unit: "g", section: CHILLED, protein: 19, keepsDays: 4 },
  spring: { label: "Spring onion", unit: "g", section: PRODUCE, protein: 1.8, keepsDays: 4 },
  kailan: { label: "Kailan", unit: "g", section: PRODUCE, protein: 1.2, keepsDays: 4 },
  cucumber: { label: "Cucumber", unit: "g", section: PRODUCE, protein: 0.7, keepsDays: 5 },
  tomato: { label: "Tomato", unit: "g", section: PRODUCE, protein: 0.9, keepsDays: 6 },
  garlic: { label: "Garlic", unit: "g", section: PRODUCE, protein: 6, staple: true },
  rice: { label: "Jasmine rice", unit: "g", section: DRY, protein: 7, staple: true },
  soy: { label: "Light soy sauce", unit: "g", section: DRY, protein: 8, staple: true },
  honey: { label: "Honey", unit: "g", section: DRY, protein: 0, staple: true },
  saltveg: { label: "Preserved mustard greens", unit: "g", section: DRY, protein: 2, staple: true },
  gochujang: { label: "Gochujang", unit: "g", section: DRY, protein: 4, staple: true },
  sambal: { label: "Sambal paste", unit: "g", section: DRY, protein: 3, staple: true },
};

const r = (id: string, name: string, uses: Record<string, number>, minutes: number, prep: string, steps: string[]): Recipe =>
  ({ id, name, uses, minutes, prep, steps });

// quantities make 4 servings
export const RECIPES: Recipe[] = [
  r("hainanese", "Hainanese chicken rice bowl", { thigh: 600, rice: 320, cucumber: 200, spring: 20, soy: 30, garlic: 10 }, 25, "Poach the thighs",
    ["Poach thighs with garlic for 20 min.", "Cook rice in the poaching stock.", "Slice over rice with cucumber, soy and spring onion."]),
  r("teriyaki", "Teriyaki chicken thigh", { thigh: 600, rice: 320, soy: 45, honey: 40, spring: 40, garlic: 10 }, 25, "Marinate and pan-fry the thighs",
    ["Marinate thighs in soy, honey and garlic for 15 min.", "Pan-fry skin side down 6 min, flip, glaze 4 min.", "Slice, portion over rice, top with spring onion."]),
  r("gochujang", "Gochujang chicken thigh", { thigh: 600, rice: 320, gochujang: 60, honey: 20, cucumber: 200, garlic: 10 }, 25, "Marinate and roast the thighs",
    ["Coat thighs in gochujang, honey and garlic.", "Roast 20 min at 200°C.", "Serve over rice with sliced cucumber."]),
  r("eggtofu-pork", "Egg tofu & minced pork", { eggtofu: 600, pork: 400, rice: 320, spring: 20, soy: 30, garlic: 10 }, 20, "Brown the pork, pan-fry the egg tofu",
    ["Pan-fry egg tofu slices until golden.", "Brown pork with garlic and soy.", "Spoon over the tofu with rice and spring onion."]),
  r("steamed-egg", "Steamed egg, pork, salted veg", { egg: 8, pork: 300, saltveg: 100, rice: 320, spring: 20 }, 30, "Steam eggs and pork",
    ["Stir-fry pork with salted veg.", "Beat eggs with 1.5 times water, add the pork.", "Steam 12 min on low. Serve with rice."]),
  r("fried-rice", "Chicken fried rice", { thigh: 450, egg: 6, rice: 360, spring: 30, soy: 30, garlic: 10 }, 20, "Dice chicken and fry the rice",
    ["Cook diced chicken, set aside.", "Scramble eggs, add cold rice.", "Return chicken, season with soy and spring onion."]),
  r("tofu-chicken", "Tofu & chicken mince stir-fry", { tofu: 400, breast: 400, kailan: 300, rice: 320, soy: 30, garlic: 10 }, 20, "Mince the breast and stir-fry",
    ["Mince the chicken breast.", "Stir-fry with garlic, add tofu cubes and soy.", "Serve with blanched kailan and rice."]),
  r("sambal-tempeh", "Sambal tempeh & egg", { tempeh: 600, egg: 8, sambal: 80, rice: 320, cucumber: 200 }, 25, "Fry tempeh with sambal, boil eggs",
    ["Fry tempeh until crisp.", "Toss with sambal.", "Serve with fried eggs, cucumber and rice."]),
  r("tomato-egg", "Tomato egg & tofu", { egg: 10, tofu: 800, tomato: 400, rice: 320, spring: 20 }, 15, "Chop tomatoes and scramble",
    ["Scramble eggs until just set.", "Cook down tomatoes, add tofu.", "Fold eggs back in and serve with rice."]),
  r("tempeh-kailan", "Tempeh & kailan stir-fry", { tempeh: 600, kailan: 300, egg: 6, rice: 320, soy: 30, garlic: 10 }, 20, "Slice tempeh and stir-fry greens",
    ["Brown tempeh slices.", "Add garlic, kailan and soy.", "Top rice with the stir-fry and a fried egg."]),
  r("tofu-fried-rice", "Tofu egg fried rice", { tofu: 800, egg: 10, rice: 360, spring: 40, soy: 30 }, 20, "Press tofu and fry the rice",
    ["Crumble and brown the tofu.", "Scramble eggs, add cold rice.", "Season with soy and spring onion."]),
  r("fish-soy", "Steamed soy fish & egg", { fish: 500, egg: 4, kailan: 300, rice: 320, soy: 30, spring: 20 }, 20, "Steam the fish",
    ["Steam fillets 8 min.", "Pour over hot soy and spring onion.", "Serve with kailan, a fried egg and rice."]),
  r("tuna-egg", "Tuna egg rice bowl", { tuna: 370, egg: 8, cucumber: 200, rice: 320, soy: 20 }, 15, "Boil eggs and mix the tuna",
    ["Boil eggs 8 min.", "Mix tuna with a splash of soy.", "Assemble over rice with cucumber."]),
];

