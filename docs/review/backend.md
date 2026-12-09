# NutriMind backend / data-layer review

Branch `overnight-menu-shop` (eca94cd). This review is based on reading the code only. I sent no requests to Supabase or Groq and did not open the values in `.env`. `.env` defines `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` and `EXPO_PUBLIC_GROQ_KEY`. It is git-ignored (`.gitignore:34`) and was never committed (`git log --all -- .env` is empty).

The repo has **no SQL, no `supabase/` folder and no migrations**. The database schema and its RLS state exist only in the Supabase dashboard. Everything below about RLS is inferred from how the app behaves.

Severity: **P0** = must fix before anyone else gets the app, **P1** = fix soon / before households, **P2** = quality.

---

## 1. Security

### P0-1  The anon key can read, change and delete every row, including health data
- `supabase.ts:4-12` creates the client with the anon key and `persistSession:false, autoRefreshToken:false`, so no user session ever exists. Every request runs as the Postgres role `anon`.
- The app reads and writes freely with only that role:
  - `context/pantry.tsx:125-126`: select * on `pantry_items` and `grocery_items`
  - `:61`: upsert
  - `:164`, `:172`: delete
  - `:235`, `:269`: insert
  - `context/me.tsx:142`: `health_profile` select
  - `:178-179`: update and insert
- **Conclusion:** either RLS is OFF on these three tables, or it is ON with `using (true)` policies for `anon`. In both cases the effect is the same. Anyone who has the URL and the anon key can dump, change or wipe all rows with one curl.
- Both values are `EXPO_PUBLIC_*`, so they are inlined into the JS bundle. Anyone can pull them from the APK/IPA, or from the web build: `app.json` has `web.output: "static"`, so a deployed web version serves them openly.
- `health_profile` holds name, age, height, weight and goal. That is personal and health-related data (GDPR special-category in the EU).
- `me.tsx:142` uses `.limit(1).maybeSingle()` with no filter and no order. A second user would see and overwrite the first user's profile.
- **Check in the dashboard (read only):** Database → Tables shows the "RLS disabled" badge, and Advisors → Security Advisor flags `rls_disabled_in_public`.

### P0-2  The Groq key ships in the app
- `utils/ai.ts:24` sends `Authorization: Bearer ${process.env.EXPO_PUBLIC_GROQ_KEY}`. Expo inlines `EXPO_PUBLIC_*` at build time, so the key sits in plain text in every build.
- Anyone who extracts it can use your Groq account for anything. That burns the free-tier limits, which then breaks the app for real users. If billing is ever enabled, it costs money, and abuse can get the account suspended.
- There is no per-user limit. The only throttle is the in-memory `busy` flag in `context/cook.tsx:54`.

### P1-3  Deep-link input reaches the AI prompt and local storage unchecked
- `app/writing.tsx:18` reads `id, name, cuisine, foods, image, credit` from route params. With the scheme `nutrimind://` (`app.json`), any link can open `nutrimind://writing?name=...`.
- `name` goes straight into `recipePrompt` (`utils/ai.ts:139`, `utils/prompts.ts:36`). Unlike the other prompts it is not length-limited or wrapped in markers.
- `image` becomes a stored remote image URL, so any URL is fetched on every render.
- `id` can overwrite an existing AI dish (`me.tsx:214`).
- **Impact is low:** the output is schema-bound and only the same user sees it. Still, clamp `name` to about 80 chars, strip `<>`, require `id` to match `^ai-`, and only accept `image` from `upload.wikimedia.org`.

### P2-4  Supabase client uses `require('node-fetch')` on native
- `supabase.ts:14` does this, but `node-fetch` is not a declared dependency. It is only present as a transitive v2.7.0.
- It probably works because Metro resolves its `browser` field to the global fetch. It is fragile and unnecessary: supabase-js uses the global `fetch` in React Native. Remove the `global.fetch` override.

### What must happen before sharing: the simplest solid setup for a solo developer (all free tiers)

1. **Supabase Auth with anonymous sign-in (no login screen needed).**
   - Enable Anonymous sign-ins in Auth settings.
   - In `supabase.ts`, set `auth: { storage: AsyncStorage, persistSession: true, autoRefreshToken: true }` and call `supabase.auth.signInAnonymously()` once if there is no session.
   - Each install then gets a real `auth.uid()`.
   - Later, "Save my data" can link email, Apple or Google with `linkIdentity` / `updateUser({ email })`. The uid stays the same, so no data moves.
   - Optional: turn on Cloudflare Turnstile CAPTCHA for anonymous sign-ups to stop scripted account farms.
2. **RLS on every table.** Policies are keyed on `auth.uid()` and household membership (schema in section 2). Revoke all privileges from `anon` on those tables.
3. **An AI proxy as a Supabase Edge Function** (`supabase/functions/ai/index.ts`):
   - Keep `verify_jwt` on, which is the default, so only signed-in installs can call it.
   - The body is `{ kind: 'recipe'|'ideas'|'eaten'|'answer', input: {...} }`. The function builds the prompt and schema itself: move `utils/prompts.ts` to a shared folder; it already has no image imports. This makes the proxy useless as a general free LLM.
   - Store the key with `supabase secrets set GROQ_API_KEY=...`. Never use `EXPO_PUBLIC_`.
   - Add a per-user quota through table `ai_usage(user_id uuid, day date, calls int, primary key(user_id, day))` and an atomic `insert ... on conflict do update set calls = calls + 1 returning calls`. Refuse with HTTP 429 above about 40 calls per day per user.
   - Add a server-side 25 s timeout (`AbortSignal.timeout(25000)`) and log Groq status codes.
   - On the client, replace `fetch(groq)` in `ai.ts:22` with `supabase.functions.invoke('ai', { body })`.
4. **Rotate the Groq key** after the proxy is live. The old key is in every APK built so far.
5. **Optionally rotate the Supabase API key** after RLS is on. Supabase's newer publishable/secret keys can be rotated. Strictly, the anon key is not a secret once RLS is correct.
6. **Add a privacy note and a delete-my-data action** (an RPC that deletes the user's rows plus `auth.admin.deleteUser` from an Edge Function). This is needed once health data and accounts exist, and the App Store requires in-app account deletion.

---

## 2. Data model

### Current split

| Data | Where | Lost on reinstall / new phone? |
|---|---|---|
| Pantry rows, grocery rows | Supabase (`pantry_items`, `grocery_items`) + cache `nutrimind.pantry` | No (server) |
| Name, age, height, weight, goal | Supabase `health_profile` | No |
| sex, activity, avoid (allergies!), home cuisines, country, reminders, shop days | `nutrimind.me` (`me.tsx:83,91`) | **Yes** |
| Meals eaten (the nutrition log) | `nutrimind.meals` | **Yes**. Also pruned after 60 days on every load (`me.tsx:87,168-169`), so history beyond that is deleted on purpose. |
| Cooked pots / leftovers | `nutrimind.pots` | **Yes** |
| AI recipes the user opened | `nutrimind.dishes` | **Yes** (each one cost an AI call) |
| Kitchen settings (people, meals/week, own needs) | `nutrimind.kitchen` | **Yes** |
| Unsent changes | `nutrimind.outbox` | **Yes**. Anything not yet sent is gone. |
| Ideas feed (1 day), "asked" flags | `nutrimind.ideas`, `nutrimind.asked` | Fine to lose |

**Verdict:**
- Splitting server data from a local cache is sensible. The current line is drawn by history, not by design: the "who I am" settings are split across two stores.
- Allergies (`avoid`) live only on the phone, while weight lives on the server. A reinstall silently drops the allergy filter, which is a safety problem: the AI and menu would then suggest dishes containing allergens.
- Meals depend on pantry rows (`used` amounts that get put back on undo), but meals are local and the pantry is on the server. A second device can therefore never undo a meal correctly.

Other model smells:
- **The grocery amount is encoded in the name.** `"Rice (2 kg)"` is built in `utils/pantry.ts:204-206` and parsed back with a regex at `:212-219`. Renaming a food or changing locale (`,` vs `.`) breaks it. Use real `amount`/`unit` columns. The columns `price` and `store` are written as constants (`pantry.tsx:271`) and never read.
- **Pantry rows store the display name and display unit** (kg/L after `fromBase`), not a stable `food_id` and base unit. `groupRows` (`utils/pantry.ts:154-167`) has to re-guess the food from the name on every load. If a FOODS alias changes, rows can split or merge.
- **No `updated_at`, `deleted_at`, owner or household column** (inferred from selects). Sync and multi-user are therefore impossible to do correctly.

### Target schema (Postgres / Supabase)

```sql
-- people & households
create table profiles (
  user_id uuid primary key references auth.users on delete cascade,
  name text, sex text, birth_year int, height_cm numeric, weight_kg numeric,
  goal text check (goal in ('lose','keep','gain')),
  activity text, avoid text[] not null default '{}',
  prefs jsonb not null default '{}',          -- home cuisines, country, reminders, shop days
  updated_at timestamptz not null default now()
);
create table households (
  id uuid primary key default gen_random_uuid(),
  name text, people int not null default 1, meals_per_week int not null default 10,
  own_needs jsonb not null default '{}',      -- today's Kitchen.own
  created_by uuid not null references auth.users,
  created_at timestamptz not null default now()
);
create table household_members (
  household_id uuid references households on delete cascade,
  user_id uuid references auth.users on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  primary key (household_id, user_id)
);
create table household_invites (code text primary key, household_id uuid references households on delete cascade, expires_at timestamptz not null);

-- shared kitchen (one row per food per household)
create table pantry_items (
  id uuid primary key,                         -- generated on the phone
  household_id uuid not null references households on delete cascade,
  food_id text not null,                       -- 'rice' or 'own:paneer:g'
  name text not null,
  amount numeric not null check (amount >= 0), -- base unit
  unit text not null check (unit in ('g','ml','pcs')),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index on pantry_items (household_id, food_id) where deleted_at is null;

create table grocery_items (
  id uuid primary key,
  household_id uuid not null references households on delete cascade,
  food_id text not null, name text not null,
  amount numeric not null, unit text not null check (unit in ('g','ml','pcs')),
  checked boolean not null default false,
  updated_at timestamptz not null default now(), deleted_at timestamptz,
  created_at timestamptz not null default now()
);

create table pots (
  id uuid primary key, household_id uuid not null references households on delete cascade,
  dish_id text not null, name text not null, image text,
  servings int not null, servings_left int not null check (servings_left >= 0),
  kcal int, protein int, carbs int, fat int, foods jsonb,
  cooked_at timestamptz not null, updated_at timestamptz not null default now(), deleted_at timestamptz
);

-- personal log
create table meals (
  id uuid primary key, user_id uuid not null references auth.users on delete cascade,
  household_id uuid references households,     -- needed to put pantry amounts back
  pot_id uuid references pots, dish_id text, name text not null,
  meal text not null, eaten_at timestamptz not null,
  local_date date not null, tz text not null,  -- the day as the user saw it
  kcal int not null, protein int not null, carbs int not null, fat int not null,
  foods jsonb, used jsonb, from_kitchen boolean not null default false,
  updated_at timestamptz not null default now(), deleted_at timestamptz
);
create index on meals (user_id, local_date);

create table ai_dishes (id text primary key, user_id uuid not null references auth.users on delete cascade, data jsonb not null, created_at timestamptz not null default now());
create table ai_usage (user_id uuid references auth.users on delete cascade, day date, calls int not null default 0, primary key (user_id, day));
```

**RLS**: enable it on every table, then use a membership helper:

```sql
create function is_member(h uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from household_members where household_id = h and user_id = auth.uid()) $$;

alter table pantry_items enable row level security;
create policy "household rw" on pantry_items for all to authenticated
  using (is_member(household_id)) with check (is_member(household_id));
-- same policy for grocery_items, pots
create policy "own profile" on profiles for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own meals"   on meals    for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own dishes"  on ai_dishes for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "members see household" on households for select to authenticated using (is_member(id));
create policy "members see members" on household_members for select to authenticated using (is_member(household_id));
-- no client policy on ai_usage / household_invites: only Edge Functions / security definer RPCs touch them
revoke all on all tables in schema public from anon;
```

Create households, join by invite code, and put groceries away through `security definer` RPCs (`create_household()`, `join_household(code)`, `put_away(item_ids uuid[])`, `adjust_pantry(id uuid, delta numeric)`). These run server-side in one transaction.

### Migration path that keeps the owner's data

1. **Back up first.** Use Supabase CLI `supabase db dump -f schema.sql` and `supabase db dump --data-only -f data.sql`, or CSV export per table from the dashboard. Commit the schema dump into `supabase/migrations/0000_baseline.sql` so the current state is reproducible.
2. **Additive migration** (`0001_auth.sql`):
   - Create the new tables.
   - Add nullable `household_id`, `food_id`, `amount`, `deleted_at`, `updated_at` to the existing `pantry_items` / `grocery_items`.
   - Keep the old anon policies for now, so the installed build keeps working.
3. **Ship app v2.** On start it signs in anonymously and calls `create_household()` if the user has none. It then runs a one-time local upload guarded by AsyncStorage key `nutrimind.migrated = 1`:
   - `nutrimind.me` plus the `health_profile` row go to `profiles`.
   - `nutrimind.kitchen` goes to `households`.
   - `nutrimind.meals`, `.pots` and `.dishes` are upserted with **deterministic UUIDs**: uuid v5 of the old id, so re-running cannot duplicate.
   - The flag is set only after every upsert has succeeded.
4. **Claim legacy server rows (owner only, by hand).**
   - Copy your user id from Auth → Users.
   - In the SQL editor run `update pantry_items set household_id = '<your household>' where household_id is null;` and the same for `grocery_items`.
   - Backfill `food_id` and base `amount`/`unit` by running `readFood` logic once. A small script under `scripts/` that reads `data.sql` is fine.
   - Change ids to uuid if they are bigint: add a `uuid` column with default `gen_random_uuid()` and switch the primary key.
   - Copy `health_profile` into `profiles` for your uid.
5. **Lock down** (`0002_lockdown.sql`):
   - Set `household_id`/`food_id` to `not null`.
   - Drop the anon policies, `enable row level security`, and `revoke ... from anon`.
   - Drop `health_profile`, `price` and `store` after a week.
   - v1 builds stop working. That is fine because only you have them.
6. Rotate the Groq key (and optionally the Supabase key).

---

## 3. Sync correctness (`context/pantry.tsx`)

What is good already:
- The outbox is written to AsyncStorage on every change (`:207-212`), before the debounced send.
- A late server answer cannot overwrite newer edits (`edits` counter, `:123,133`).
- Outbox entries are re-applied over server data (`:135-139`).
- Only what was sent is removed (reference compare in `without`, `:155`).
- "Refused" (has a code) is told apart from "no internet" (`:56`).

Problems, ranked:

| # | Sev | Where | Problem | Fix |
|---|---|---|---|---|
| S1 | P1 | `pantry.tsx:196` | `sending.current = sending.current.then(send)` has no `.catch`. If `send()` ever throws instead of returning an error (bad JSON, a bug, `Alert` on a dead screen), the chain stays rejected forever. Every later flush skips `send`, the outbox never empties until restart, and `refresh()` rejects. | `.then(send).catch(() => false)` |
| S2 | P1 | `:230-247`, `:264-284` | **Inserts bypass the outbox** and need internet. New pantry foods, new grocery items and *put away* fail offline, despite the "offline Shop" promise. The insert has no client id, so a timeout after the server committed plus a retry gives **duplicate rows**. `groupRows` hides pantry duplicates by summing them, which silently doubles the amount. | Generate a UUID on the phone (`expo-crypto` `randomUUID()`) and queue inserts in the outbox as `upsert(..., { onConflict: 'id' })`. They become idempotent and work offline. |
| S3 | P1 | `:295-303` | `putAway` is two steps: insert/raise in the pantry, then queue grocery deletes. If the app is killed between the insert response and the outbox write (`store` is async, `:52`), the items stay ticked on the list. The next put away adds them **again**. | One server RPC `put_away(ids)` in a transaction, or at least queue both changes in a single outbox write. |
| S4 | P1 | `:60-65`, `:157` | **Last write wins on absolute amounts.** `setAmount` sends the new total. Two phones in one household (or phone + web) each set totals from stale reads, so one decrement is lost. `upsert` also **revives** a row another device deleted. | For cook/eat/put away, send **deltas** through `adjust_pantry(id, delta)` (commutative). Keep absolute values only for manual edits. Use soft delete (`deleted_at`) so upsert cannot revive rows. |
| S5 | P2 | `:157`, `:162` | Amount changes are built from `now.current.rows`. If the cache was empty or unreadable at start (`:116` swallows errors) while the outbox had entries, `changed` is empty. The amounts are then **dropped from the outbox unsent** by `after[0]`. | Store `name/quantity/unit` inside the outbox entry itself, and do not depend on the rows. |
| S6 | P2 | `:183-187` | A refused change (e.g. a constraint) is removed from the outbox and shown in an `Alert`. That is acceptable, but nothing is logged. After RLS goes live, a policy mistake will silently throw away user edits. | Report to Sentry (section 5). |
| S7 | P2 | `:63` | The fallback `update` for each row runs when the bulk upsert is refused. Partial success is possible, which breaks the "a dish is saved completely or not at all" comment at `:144`. | Use the RPC. |
| S8 | P2 | `:13-18` | `drops` arrays can collect duplicate ids. It is harmless but grows. | Use a `Set`. |

`context/me.tsx` (local-only data, but still a correctness issue):

| # | Sev | Where | Problem | Fix |
|---|---|---|---|---|
| M1 | P1 | `:164-173` vs `:199-212` | **The startup race can wipe the meal log.** `meals`, `pots` and `aiDishes` start as `[]` and are filled asynchronously. Any `changeMeals([...meals, x])` before the read resolves (fast tap, notification deep-link to a cold start) writes `[x]` over the stored list. | Add a `loaded` flag and block or queue changes until all three reads finish, or use functional `setMeals(prev => …)` and persist in an effect after load. |
| M2 | P1 | `:214-297` | **Stale closures.** `changeMeals([...meals, …])`, `changePots(pots.map…)` and `addDish` read the `meals`/`pots` captured at render. Two actions before a re-render (double tap on "eat", `share` straight after `finishDish`) lose the first change. | Use functional updates (`setMeals(m => …)`) and persist inside them, as `savePrefs` already does (`:190-197`). |
| M3 | P2 | `:217-227` | `takeOut` loops `setAmount(entry, entry.amount - take)` with a stale `entry`. If the same food appears twice in `wanted` (the AI eaten-parser can return "eggs" twice), the second call overwrites the first, so the pantry is under-deducted. | Sum by `food.id` before taking out. |
| M4 | P2 | `:126`, `:242`, `:286` | IDs are `String(Date.now())`. They are unique enough on one phone, but they collide across devices once synced and are not UUIDs for the server. | Use `randomUUID()`. |
| M5 | P2 | `:177-179` | The profile save needs internet and has no outbox. The insert path, when there is no `rowId` because the load failed offline, can create a **second `health_profile` row**. `limit(1)` then reads a random one. | `profiles` keyed by `user_id` with upsert. |

**Time zones.**
- Timestamps are stored as UTC ISO (`toISOString`, good).
- "Today" and meal names are computed in the phone's current zone: `mealsOn` uses `toDateString()` (`me.tsx:316-317`), `mealAt` uses `getHours()` (`utils/dishes.ts:8-10`), plus the ideas cache day `cook.tsx:40` and `utils/options.ts:69`.
- This is fine for one phone in one zone. After travel or a DST change, past meals move to another day or another meal slot.
- On the server, store `local_date` and `tz` when eating (see schema) and group by `local_date`, not by recomputing from `eaten_at`.
- `nextTimes` in `utils/notify.ts` (`:53-63`) uses local `setHours`, which is correct for reminders.

**App killed mid-save:**
- Pantry edits are safe once `AsyncStorage.setItem(outbox)` finishes, which is a few ms after the tap.
- Inserts (S2) and `putAway` (S3) are not safe.
- Local meal/pot writes are fire-and-forget (`me.tsx:93-95`). A kill in that window loses the last action, but nothing else.

---

## 4. Reliability of the AI calls (`utils/ai.ts`)

| # | Sev | Where | Finding |
|---|---|---|---|
| A1 | P1 | `ai.ts:22-32` | **No timeout.** React Native `fetch` can hang for minutes on a bad mobile connection. In `cook.tsx:66-81`, `busy.current` is only reset after the await, so one hung call blocks *all* future idea loads until the app restarts. **Fix:** `AbortSignal.timeout(30000)` (or an `AbortController` like `photos.ts:8-9`), and move `busy.current = false` into `finally`. |
| A2 | P1 | `ai.ts:24` | The key is in the bundle (see P0-2). |
| A3 | P2 | `ai.ts:42-51` | Retry policy: 5xx and 400 retry **immediately**, with no backoff. 429 honours `retry-after` (good, capped at 40 s). At most 3 HTTP attempts, plus 1 retry when the JSON is unparseable. Add a 1-2 s jittered backoff for 5xx. 401/403 show "not available", with no hint that the key is invalid or rotated. Log it. |
| A4 | P2 | `ai.ts:20`, returns `any` | Structured output uses `strict: true` with `json_schema` (`prompts.ts:23-28`), which is good. Validation afterwards is careful: `clamp`, `words`, array checks, `readRecipe` throws when the result is incomplete. One gap: ideas `foods` can still be empty strings, which are filtered out. It is fine to keep this hand-written. A tiny `zod` schema would make the contract explicit if you want one. |
| A5 | P2 | prompts | **Prompt injection.** This is handled reasonably: user text is cut to length (`ai.ts:145` wish 160, `:162` said 200, `:174` question 300), wrapped in `<<…>>` with `<>` stripped (`prompts.ts:58`, `:87`), and the model is told to treat it only as food. Gaps: (a) `question` is wrapped in `<<<…>>>` but **not stripped of `<>`** (`prompts.ts:76`); (b) `recipePrompt` takes `wish.name`, `cuisine` and `foods` raw, and these can come from a deep link (`writing.tsx:18`), see P1-3. The real impact is small: output is schema-bound, shown only to the same user, and rendered as text, not HTML. **The safety-relevant part is allergens**, and there the double check (`HAS` regex, `ai.ts:70-79`, plus `refuse`, `:87-89`) fails closed, which is good. The regex misses some common cases, for example Gluten: `noodles`, `udon`, `ramen`, `seitan`, `rye`, `spelt`, `beer`, `breadcrumbs` (`bread` matches, `panko` does not). Add these and cover them with unit tests (section 5). |
| A6 | P2 | cost / rate | Per recipe screen: ideas = 1 call plus 2 Wikipedia/Commons calls; opening an idea = 1 call; "what I ate" = 1 call; each cooking question = 1 call. `askerFor` (`ai.ts:54-59`) sends the **full FOODS name list plus the pantry** in every prompt (`prompts.ts:39,66,80,93`), which is probably 1-2k tokens of fixed input each time. That is fine on Groq's free tier for one user. With 20+ users you will hit per-minute token limits: then cache recipes server-side by `(name, cuisine, avoid)` in `ai_dishes` and add the per-user quota in the proxy. |
| A7 | P2 | offline | A failed fetch becomes "No internet connection." (`ai.ts:32`). The ideas feed is cached for the day (`cook.tsx:56-64`) and AI recipes are kept (`nutrimind.dishes`), so offline use degrades gracefully. "What I ate" has no offline fallback, so you could offer manual food pick when the call fails. |
| A8 | P2 | `photos.ts:6-14` | Wikimedia calls have a 6 s timeout (good) but no `Api-User-Agent` header. Wikimedia's API etiquette asks clients to identify themselves, and anonymous high-volume clients get throttled. Add a generic app name and a contact URL (not a personal email in code). Credits are captured and shown (good). |

---

## 5. Missing backend standards

- **No migrations / schema in git.** Use the Supabase CLI (`supabase init`, `supabase db pull`) and commit `supabase/migrations/*`. Today the database cannot be rebuilt.
- **No environment separation.**
  - Dev and real users share one project and one `.env`.
  - Create two Supabase projects (`nutrimind-dev`, `nutrimind-prod`; the free tier allows 2 active projects).
  - Use EAS environment variables per build profile, or `.env.development` / `.env.production`, with `eas.json` profiles `development`, `preview` and `production`.
  - Note that free projects **pause after about 1 week without activity**. Check the current Supabase pricing page.
- **No backups you control.**
  - As far as I know, the free plan has no point-in-time recovery and no downloadable daily backups. Check this on the pricing page.
  - Add a scheduled GitHub Action that runs `supabase db dump --data-only`. Store the DB URL as a GitHub secret and send the output to a private artifact or repo.
  - Do one manual dump before every migration.
- **No error reporting.**
  - Add `@sentry/react-native` (Expo config plugin; the free developer plan is enough).
  - Report the swallowed errors: `pantry.tsx:116` and `:183-187`, `me.tsx:94`, `cook.tsx:77`, `ai.ts` failures with HTTP status, and `photos.ts:145`.
  - Scrub profile and health fields in `beforeSend` and turn off `sendDefaultPii`.
- **Analytics are optional.** If you add them, use PostHog's free tier or Expo Insights. Send events only (`recipe_opened`, `ai_error`, `meal_logged`), never health values. Health data needs a privacy policy and consent first.
- **No tests, and no test runner in `package.json`.** Add `jest-expo` (`npx expo install jest-expo jest @types/jest`, preset `jest-expo`) and `"test": "jest"`. Run lint, `tsc --noEmit` and tests in a GitHub Action on PRs.
- **Logging in the Edge Function.** `console.log` the status, latency and kind for each AI call, which shows in the Supabase function logs.
- **Storage size.** AsyncStorage keeps whole JSON blobs: meals with `foods` arrays, and full AI recipes in `nutrimind.dishes`, which is never pruned. Cap `dishes` at about 100, or move them to the server.

### The 10 most valuable unit tests (pure functions, no mocks)

1. **`containsOf` allergen detection** (`utils/ai.ts:82`). This is safety-critical.
   - Positives: bacon → Pork+Meat, soy sauce → Gluten, ghee → Milk, peanuts → Nuts, fish sauce → Fish, mirin → Alcohol.
   - Must *not* match: coconut milk, nutmeg, butter beans, rice noodles, wine vinegar, gluten-free bread.
   - Add the known gaps (udon, ramen, seitan, rye) as failing tests first.
2. **`readGrocery(groceryName(food, x))` round-trip** (`utils/pantry.ts:204-219`) for *every* food in FOODS and several amounts (1, 250, 1500, 0.5). The amount lives in a string, so this is the most fragile contract in the app.
3. **`toBase` / `fromBase` / `formatAmount`** (`pantry.ts:65-89`): 1500 g ↔ 1.5 kg, 999.6 g, 1 L, pcs passthrough, and rounding such as 0.333 → 0.33.
4. **`readFood`** (`pantry.ts:134-152`): tsp/tbsp/cloves, pcs → grams with `gramsPerPiece`, recipe vs pantry meaning of a "piece", ml↔g for known foods, and that unknown foods give a stable `own:` id.
5. **`findFood`** (`pantry.ts:36-41`): exact name, alias, stripping descriptive words ("boneless chicken breast", "large red onions"), forgiving one typo ("chedder"), and *not* forgiving short words (under 6 chars).
6. **`groupRows`** (`pantry.ts:154-167`): "1 kg rice" + "500 g rice" become one entry of 1500 with two rowIds; string quantities and `null` units.
7. **`readWish`** (`pantry.ts:222-232`): "2 kg onions", "eggs 10", "10x eggs", "1,5 l milk", "milk" (= one pack).
8. **`readRecipe`** (`ai.ts:92-134`):
   - rejects a missing name or fewer than 2 steps
   - throws on NaN numbers
   - drops water and merges duplicate ingredients
   - clamps heat and minutes
   - each ingredient's `uses` ends up in exactly one non-chop step
   - nutrition switches between our table and the AI guess at the 85% known threshold
9. **`applySwaps`** (`ai.ts:187-197`): replaces the ingredient, merges when the target already exists, remaps `steps.uses`, and does nothing when `from` is missing. This test will expose a small ordering bug: the splice index at `:192` is taken from the unfiltered list.
10. **Kitchen maths:**
    - `needFor` / `daysLeft` / `isLow` / `amountToBuy` / `levelOf` (`pantry.ts:99-201`) with people and meals scaling, spices, treats and `own` overrides
    - plus `mealAt` and `mealsOn` day boundaries (23:59 vs 00:01, run with `TZ=Europe/Berlin` and `TZ=Asia/Karachi`).

Close runners-up: `readKitchen` (pieces → grams migration, `context/pantry.tsx:68-74`; export it first), `menuFor` determinism per day (`utils/options.ts:61`), and `nextTimes` (`utils/notify.ts`; export it).

---

## Summary (ranked)

| # | Item | Effort | Blocks sharing? |
|---|---|---|---|
| 1 | Turn on RLS with real policies; the anon key currently allows full read/write/delete of all rows, including health data (`supabase.ts`, `pantry.tsx`, `me.tsx:142-179`) | M (1-2 days incl. auth) | **YES** |
| 2 | Supabase anonymous auth with a persisted session, `auth.uid()` on every row | S-M (1 day) | **YES** |
| 3 | Move Groq behind an Edge Function with JWT check and a per-user daily quota, then rotate the key (`ai.ts:24`) | M (1 day) | **YES** |
| 4 | Back up the current DB, commit the schema as migrations, run the additive → claim → lockdown migration | M (1 day) | **YES** (do with 1) |
| 5 | Move allergies, settings, meals, pots and AI dishes to the server (they are lost on reinstall today; allergies are a safety issue) | M-L (2-3 days) | **YES** for allergies + profile; the rest can follow |
| 6 | Privacy note + delete-my-data function (health data, App Store rule) | S (½ day) | **YES** for store release |
| 7 | Client UUIDs + inserts through the outbox (offline add, no duplicates) (`pantry.tsx:235,269`) | S-M (½-1 day) | No |
| 8 | Fix the startup race and stale closures that can wipe or lose meals (`me.tsx:164-297`) | S (2-3 h) | No (but data-loss bug) |
| 9 | Add `.catch` on the flush chain (`pantry.tsx:196`) | XS (5 min) | No |
| 10 | AI fetch timeout + `finally` for `busy` (`ai.ts:22`, `cook.tsx:66-81`) | XS (30 min) | No |
| 11 | `put_away` / `adjust_pantry` RPCs (atomic, deltas, no revived rows) | M (1 day) | Needed before households |
| 12 | Households, members, invite codes with RLS | M (1-2 days) | Only for multi-user households |
| 13 | Store `local_date` + `tz` for meals | XS | No |
| 14 | Grocery amount as columns instead of `"Rice (2 kg)"` | S | No |
| 15 | Sentry with PII scrubbing | S (2 h) | Strongly advised before testers |
| 16 | Separate dev and prod Supabase projects + EAS env profiles | S (½ day) | Advised |
| 17 | Weekly automated DB dump (GitHub Action) | S (1 h) | Advised |
| 18 | jest-expo + the 10 unit tests (allergen tests first) + CI | M (1 day) | No |
| 19 | Deep-link param checks in `writing.tsx`; strip `<>` in the question prompt; extend the gluten regex | XS-S | No |
| 20 | Remove the `node-fetch` override (`supabase.ts:14`); add Wikimedia `Api-User-Agent` | XS | No |
