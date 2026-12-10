import { cacheLife } from "next/cache";
import Link from "next/link";
import { STORE_NAMES } from "../../supabase/functions/_shared/plan.ts";
import { summarise, type Home } from "@/lib/home";
import { loadProducts } from "@/lib/products";

// shown only if Supabase cannot be reached: the real figures from the 10 Dec scrape
const FALLBACK: Home = {
  asOf: "10 Dec",
  stores: [
    { store: "shengsiong", total: 54.19, wasted: 0 },
    { store: "fairprice", total: 54.87, wasted: 3 },
  ],
  protein: 171.4,
  meals: [
    { name: "Hainanese chicken rice bowl", protein: 32, leftovers: false },
    { name: "Tofu & chicken mince stir-fry", protein: 42, leftovers: false },
    { name: "Sambal tempeh & egg", protein: 48, leftovers: false },
    { name: "Tempeh & kailan stir-fry", protein: 45, leftovers: false },
    { name: "Tofu egg fried rice", protein: 47, leftovers: true },
  ],
  top: [
    { label: "Chicken thigh", name: "Frozen Chicken Thighs (2 kg)", grams: 52.7 },
    { label: "Chicken breast", name: "Frozen Chicken Breast (2 kg)", grams: 46.2 },
    { label: "Eggs", name: "Egg-Cited 30s (1500 g)", grams: 38.2 },
    { label: "Firm tofu", name: "Pressed Tofu (300 g)", grams: 27.3 },
    { label: "Tempeh", name: "Tempeh (80 g)", grams: 25.3 },
  ],
};

async function live(): Promise<Home> {
  "use cache";
  cacheLife("hours");
  const { data, asOf } = await loadProducts();
  return summarise(data, asOf);
}

const money = (n: number) => `$${n.toFixed(2)}`;
const WRAP = "mx-auto w-full max-w-[1200px] px-5 md:px-10";
const SPLIT = "grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))]";
const LIFT = "transition duration-150 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#1f2a26]";
const CARD = `rounded-2xl border-[1.5px] border-ink bg-paper ${LIFT}`;
const BTN = "inline-flex min-h-12 items-center justify-center rounded-[14px] px-6 text-[15px] font-semibold transition-colors duration-150";
const EYEBROW = "text-xs font-semibold uppercase tracking-[1.4px]";
const H2 = "text-3xl font-extrabold leading-tight tracking-tight md:text-4xl";

function Egg({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 20 24" className={className} aria-hidden="true">
      <path d="M10 1C5 1 1.5 8.5 1.5 14a8.5 8.5 0 0 0 17 0C18.5 8.5 15 1 10 1z" fill="#2F6B57" />
      <circle cx="10" cy="15" r="3.4" fill="#F4EFE3" />
    </svg>
  );
}

const STEPS = [
  ["Set your goal", "Protein a day, budget a week, how many meals, and anything you do not eat."],
  ["Pick one store", "See the same goal priced at Sheng Siong and FairPrice. One trip, no second stop."],
  ["Cook once", "One shopping list and one prep session. Packs opened early get finished later in the week."],
];

export default async function Landing() {
  const home = await live().catch(() => FALLBACK);
  const [sample, other] = home.stores;
  const cheaper = sample.total <= other.total ? sample : other;
  const saving = Math.abs(sample.total - other.total);
  const asOf = `Online prices as of ${home.asOf}`;

  return (
    <div className="overflow-x-clip">
      <header className={`${WRAP} flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-5 md:gap-x-6`}>
        <Link href="/" className="flex items-center gap-2 font-heading text-[22px] font-extrabold text-green md:text-[26px]">
          <Egg className="h-7 w-6" />
          eggonomics
        </Link>
        <nav aria-label="Site" className="order-last flex w-full justify-between gap-6 text-sm font-semibold md:order-none md:ml-auto md:w-auto">
          <a href="#how" className="py-2 hover:text-green">How it works</a>
          <Link href="/recipes" className="py-2 hover:text-green">Recipes</Link>
          <Link href="/protein" className="py-2 hover:text-green">Protein per dollar</Link>
        </nav>
        <Link href="/goals" className={`${BTN} min-h-11 bg-green px-4 text-paper hover:bg-ink`}>Plan my week</Link>
      </header>

      <main>
        <section className={`${WRAP} ${SPLIT} items-center gap-12 py-8 md:py-14`}>
          <div className="space-y-6">
            <p className={`${EYEBROW} text-green`}>For meal preppers in Singapore</p>
            <h1 className="text-balance text-5xl font-extrabold leading-[1.02] tracking-tight md:text-6xl">A week of protein. One supermarket trip.</h1>
            <p className="max-w-[46ch] text-lg text-muted">
              Set your protein goal and budget. Eggonomics plans the week from real Sheng Siong and FairPrice prices, and uses up the packs you buy.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Link href="/goals" className={`${BTN} bg-ink text-paper hover:bg-green`}>Plan my week</Link>
              <a href="#sample" className="py-2 text-[15px] font-semibold underline underline-offset-4 hover:text-green">See a sample week</a>
            </div>
            <ul className="flex flex-wrap gap-2">
              {["One goal", "One trip", "One cook"].map((chip) => (
                <li key={chip} className="rounded-full bg-sage px-4 py-1.5 text-sm font-semibold">{chip}</li>
              ))}
            </ul>
          </div>

          <div id="sample" className="mr-2.5 rounded-3xl border-[1.5px] border-ink bg-paper p-4 shadow-[10px_10px_0_#1f2a26] md:p-6">
            <h2 className="text-xl font-extrabold md:text-2xl">Week of 14 Dec · {STORE_NAMES[sample.store]} · {money(sample.total)}</h2>
            <p className="mt-1 text-xs text-muted">{asOf}</p>
            <ol className="mt-4 space-y-2.5">
              {home.meals.map((meal, i) => (
                <li key={meal.name} style={{ animationDelay: `${i * 0.1}s` }} className={`rise flex items-stretch overflow-hidden rounded-2xl border-[1.5px] border-ink bg-cream ${LIFT}`}>
                  <span className={`flex w-16 shrink-0 items-center justify-center py-4 font-heading text-base font-extrabold uppercase text-paper ${i === 4 ? "bg-ink" : "bg-green"}`}>
                    {["Mon", "Tue", "Wed", "Thu", "Fri"][i]}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col justify-center px-3.5 py-2">
                    <span className="text-[15px] font-semibold leading-tight">{meal.name}</span>
                    {meal.leftovers && <span className="text-xs font-semibold text-green">Uses leftovers</span>}
                  </span>
                  <span className="mr-3 self-center whitespace-nowrap rounded-full bg-sage px-2.5 py-1 text-xs font-bold">{Math.round(meal.protein)}g</span>
                </li>
              ))}
            </ol>
            <div className="mt-4 space-y-2 border-t-[1.5px] border-ink pt-3">
              <p className="flex flex-wrap justify-between gap-x-4 text-sm font-bold">
                <span>{Math.round(home.protein)}g protein / day</span>
                <span>{sample.wasted} packs wasted</span>
              </p>
              <div className="h-2 rounded-full bg-sage"><div className="fill h-2 w-full rounded-full bg-green" /></div>
            </div>
          </div>
        </section>

        <section className={`${WRAP} py-14`} aria-labelledby="faceoff">
          <p className={`${EYEBROW} text-green`}>Store face-off</p>
          <h2 id="faceoff" className={`${H2} mt-2`}>Same five dinners, two receipts.</h2>
          <div className={`${SPLIT} mt-7 gap-6`}>
            {home.stores.map((s) => (
              <div key={s.store} className={`${CARD} space-y-3 p-6 ${s === cheaper ? "bg-sage" : ""}`}>
                <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
                  <h3 className="font-heading text-2xl font-extrabold">{STORE_NAMES[s.store]}</h3>
                  {s === cheaper && saving > 0 && <span className="rounded-full bg-green px-3.5 py-1.5 text-sm font-bold text-paper">Cheaper by {money(saving)}</span>}
                </div>
                <p className="font-heading text-6xl font-extrabold tracking-tight">{money(s.total)}</p>
                <p className="text-sm font-semibold">{s.wasted === 0 ? "No pack left half used" : `${s.wasted} packs left half used`}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted">{asOf}. Whole packs, for one week of the sample plan.</p>
        </section>

        <section id="how" className={`${WRAP} py-14`} aria-labelledby="how-title">
          <p className={`${EYEBROW} text-green`}>How it works</p>
          <h2 id="how-title" className={`${H2} mt-2`}>Three steps to a packed fridge.</h2>
          <ol className="mt-7 grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-6">
            {STEPS.map(([title, text], i) => (
              <li key={title} className={`${CARD} space-y-3 p-6`}>
                <span className="flex size-11 items-center justify-center rounded-xl bg-green font-heading text-xl font-extrabold text-paper">{i + 1}</span>
                <h3 className="font-heading text-2xl font-extrabold">{title}</h3>
                <p className="text-[15px] text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={`${WRAP} py-14`} aria-labelledby="protein">
          <div className="rounded-3xl bg-ink p-6 text-cream md:p-10">
            <p className={`${EYEBROW} text-sage`}>At {STORE_NAMES.shengsiong}</p>
            <h2 id="protein" className={`${H2} mt-2`}>Most protein per dollar</h2>
            <ol className="mt-7 space-y-4">
              {home.top.map((p, i) => (
                <li key={p.label} className="space-y-1.5">
                  <p className="flex items-baseline justify-between gap-4">
                    <span><span className="font-heading text-lg font-extrabold">{p.label}</span> <span className="hidden text-sm text-sage md:inline">{p.name}</span></span>
                    <span className="whitespace-nowrap text-sm font-bold">{Math.round(p.grams)}g per $1</span>
                  </p>
                  <div className="h-2.5 rounded-full bg-cream/15">
                    <div className={`fill h-2.5 rounded-full ${i === 0 ? "bg-green" : "bg-sage"}`} style={{ width: `${(p.grams / home.top[0].grams) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-xs text-sage">From this week&apos;s online prices, as of {home.asOf}. Protein is estimated.</p>
          </div>
        </section>

        <section className="mt-10 border-y-[1.5px] border-ink bg-sage">
          <div className={`${WRAP} flex flex-wrap items-center justify-between gap-6 py-14`}>
            <h2 className={H2}>Next week, sorted in one trip.</h2>
            <Link href="/goals" className={`${BTN} bg-ink text-paper hover:bg-green`}>Plan your week</Link>
          </div>
        </section>
      </main>

      <footer className={`${WRAP} py-8 text-center text-xs text-muted`}>
        Built at Supabase Builder Day Singapore · Online prices, not in-store · Protein values are estimates · Not dietary advice
      </footer>
    </div>
  );
}
