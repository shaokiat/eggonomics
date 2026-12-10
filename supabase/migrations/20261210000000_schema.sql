create extension if not exists vector with schema extensions;

create table public.stores (
  id text primary key,
  name text not null
);
insert into public.stores values ('fairprice', 'FairPrice'), ('shengsiong', 'Sheng Siong');

create table public.products (
  id bigint generated always as identity primary key,
  store_id text not null references public.stores,
  external_id text not null,
  name text not null,
  brand text,
  category text,
  price numeric(8,2) not null,
  list_price numeric(8,2),
  promo_text text,
  pack_raw text,
  pack_count int,
  pack_weight_g numeric,
  piece_weight_g numeric,
  count_source text,
  is_halal boolean,          -- true = store tags it halal; null = no tag (unknown)
  in_stock boolean not null default true,
  url text,
  embedding extensions.vector(1536),
  scraped_at timestamptz not null default now(),
  raw jsonb,
  unique (store_id, external_id)
);
create index on public.products using hnsw (embedding extensions.vector_cosine_ops);

create table public.nutrition (
  id bigint generated always as identity primary key,
  ingredient text not null unique,
  protein_per_100g numeric not null,
  kcal_per_100g numeric,
  source text not null
);

create table public.recipes (
  id bigint generated always as identity primary key,
  owner_id uuid references auth.users on delete cascade,  -- null = curated
  title text not null,
  servings int not null check (servings > 0),
  steps text[] not null default '{}',
  is_halal boolean not null default false,
  is_vegetarian boolean not null default false,
  eligible_stores text[] not null default '{}',
  protein_per_serving numeric,
  source_text text,
  created_at timestamptz not null default now()
);

create table public.recipe_ingredients (
  id bigint generated always as identity primary key,
  recipe_id bigint not null references public.recipes on delete cascade,
  name text not null,
  grams numeric,
  pieces numeric,
  nutrition_id bigint references public.nutrition,
  embedding extensions.vector(1536)
);

create table public.user_goals (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  protein_per_day int not null check (protein_per_day > 0),
  budget_per_week numeric(8,2) not null check (budget_per_week > 0),
  halal boolean not null default false,
  vegetarian boolean not null default false,
  meals_per_week int not null check (meals_per_week between 1 and 28),
  store_id text not null references public.stores
);

create table public.plans (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  store_id text not null references public.stores,
  week_start date not null,
  created_at timestamptz not null default now()
);

create table public.plan_meals (
  id bigint generated always as identity primary key,
  plan_id bigint not null references public.plans on delete cascade,
  recipe_id bigint not null references public.recipes,
  position int not null,
  servings int not null default 1 check (servings > 0),
  cooked boolean not null default false
);

create table public.trip_items (
  id bigint generated always as identity primary key,
  plan_id bigint not null references public.plans on delete cascade,
  product_id bigint not null references public.products,
  packs int not null check (packs > 0),
  price numeric(8,2) not null,
  section text not null,
  checked boolean not null default false
);

create table public.pantry (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null,
  product_id bigint references public.products,
  grams numeric,
  pieces numeric,
  updated_at timestamptz not null default now()
);

create index on public.recipe_ingredients (recipe_id);
create index on public.plans (user_id);
create index on public.plan_meals (plan_id);
create index on public.trip_items (plan_id);
create index on public.pantry (user_id);

alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.nutrition enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.user_goals enable row level security;
alter table public.plans enable row level security;
alter table public.plan_meals enable row level security;
alter table public.trip_items enable row level security;
alter table public.pantry enable row level security;

-- Start from nothing: default privileges may already expose new tables.
revoke all on all tables in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;
grant select on public.stores, public.products, public.nutrition, public.recipes, public.recipe_ingredients
  to anon, authenticated;
grant insert, update, delete on public.recipes, public.recipe_ingredients to authenticated;
grant select, insert, update, delete on public.user_goals, public.plans, public.plan_meals,
  public.trip_items, public.pantry to authenticated;

create policy read on public.stores for select using (true);
create policy read on public.products for select using (true);
create policy read on public.nutrition for select using (true);

create policy read on public.recipes for select
  using (owner_id is null or owner_id = (select auth.uid()));
create policy own on public.recipes for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

-- the subquery is itself filtered by the recipes policies
create policy read on public.recipe_ingredients for select
  using (exists (select 1 from public.recipes r where r.id = recipe_id));
create policy own on public.recipe_ingredients for all to authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and r.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and r.owner_id = (select auth.uid())));

create policy own on public.user_goals for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own on public.plans for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own on public.pantry for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own on public.plan_meals for all to authenticated
  using (exists (select 1 from public.plans p where p.id = plan_id and p.user_id = (select auth.uid())))
  with check (exists (select 1 from public.plans p where p.id = plan_id and p.user_id = (select auth.uid())));
create policy own on public.trip_items for all to authenticated
  using (exists (select 1 from public.plans p where p.id = plan_id and p.user_id = (select auth.uid())))
  with check (exists (select 1 from public.plans p where p.id = plan_id and p.user_id = (select auth.uid())));
