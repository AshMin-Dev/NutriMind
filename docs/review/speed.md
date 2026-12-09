# NutriMind speed and code review (branch overnight-menu-shop)

Read-only review. Nothing in D:\NutriMind was changed. `npx tsc --noEmit` passes with no errors.
Measurements were taken in Node 24 (V8 with a JIT) against the real `data/` and `utils/` code. The scripts are in
`C:\Users\awais\AppData\Local\Temp\claude\s\235870801546\scratchpad\review\speed\` (`bench.js`, `bench2.js`, `bench3.js`, `dims.js`).
Hermes has no JIT, so on an iPhone the same code runs about 5 to 15 times slower than these numbers, and slower again in dev mode.

## TL;DR

Most of the heaviness is **JavaScript work in the app's own code**, not React Native itself. Four things add up:

1. One hot loop in `needsFor` makes the Today menu and the Cook feed cost **about 20 to 250 ms in Node** (estimated 0.3 to 3 s on the phone) every time they are worked out again. With a one-line memo this drops to **about 1 ms**.
2. These calculations run again far too often. Every tab focus calls `refresh()`, which gets new rows from Supabase. The new rows mean a new `entries`, which re-renders all three contexts and every screen that is mounted, including hidden tabs. The Cook tab is **not optimised by the React Compiler** because of an eslint suppression, so it rebuilds all 83 dish options on every render and every keystroke.
3. First paint of the menu waits for a network round trip (`health_profile`).
4. Expo Go dev mode makes all of this 2 to 5 times worse, and it loads every image over Wi-Fi from Metro.

---

## Ranked findings

### 1. `needsFor` calls `findFood` inside a triple loop. This is the biggest single cost.
- **Where:** `utils/dishes.ts:31`
  ```ts
  const other = entries.some((e) => e.key !== food.id && e.amount > 0 && findFood(e.food.name)?.id === food.id);
  ```
  This runs for every ingredient that is short, in every dish, against every pantry entry. `findFood` (utils/pantry.ts:126) runs two regex passes and a linear scan of FOODS, and for names it does not know it also runs a Levenshtein scan over every food and alias (`almost`, utils/pantry.ts:123). It is made worse by `dishOption` (utils/options.ts:28-31), which calls `needsFor` **twice** per dish: once through `coverage()` (utils/ai.ts:204) and once through `missingFor()`.
- **Measured (Node, 83 dishes, `menuFor`):**

  | Pantry | menuFor |
  |---|---|
  | empty | 0.17 ms |
  | 10 known foods | 4.5 ms |
  | 40 known foods | 21 ms |
  | 40 known + 1 own food (for example "Halloumi") | 56 ms |
  | 40 known + 5 own foods | **243 ms** |
  | Cook tab: `dishOption` for every dish, 40 + 5 | **259 ms** |
  | **with `findFood` memoised by name** (40 + 5) | **1.0 ms** |

  So foods the user typed in themselves ("own" foods) make it explode. On Hermes in dev mode, 250 ms in Node becomes seconds.
- **Fix (small):** give `findFood` a cache keyed by the name string (the result for a name never changes, because FOODS is static):
  ```ts
  const found = new Map<string, Food | undefined>();
  export function findFood(name: string) { if (!found.has(name)) found.set(name, findFoodUncached(name)); return found.get(name); }
  ```
  Better still, work out the "other unit" lookup once per `entries` array, for example
  `const byOther = new Map(entries.filter(e=>e.amount>0).map(e => [findFood(e.food.name)?.id, e]))` in a `WeakMap<PantryEntry[], ...>`, and use a `Map` by key in place of `entries.find` (utils/dishes.ts:27). Also make `dishOption` call `needsFor` once and get both `coverage` and `missing` from that one result.
- **Gain:** about 100 to 250 times faster for menuFor and the Cook feed. This alone probably removes most of the "heavy" feeling after taps.

### 2. The Cook tab is not compiled by the React Compiler, and it rebuilds every card on every render.
- **Where:** `app/(tabs)/recipes.tsx:51`, `// eslint-disable-next-line react-hooks/exhaustive-deps`. babel-plugin-react-compiler **skips any component that has a `react-hooks/exhaustive-deps` or `rules-of-hooks` suppression** (I checked `DEFAULT_ESLINT_SUPPRESSIONS` in node_modules). So `CookScreen` gets no automatic memoisation. Lines 54-67 then run `dishOption` for all of about 83 dishes, plus sorting and `mix`, on **every render**. That includes every keystroke in the search field (line 91), every `loadingKey` change, and every pantry or grocery change anywhere in the app while the tab stays mounted.
- `ListHeaderComponent` (line 69) is an inline element that is rebuilt each render, and `renderItem` (line 63) is inline too, so every `DishCard` re-renders.
- **Fix (small):** remove the suppression. Store `kinds` in a ref or derive it inside the effect from `key`, or use `useEffectEvent` for `loadIdeas`. Then the compiler memoises the component. Or wrap the card building in `useMemo([dishes, profile.avoid, entries, kitchen.people, ideas, wish, homeOnly, picked, sub])`. Check with `npx react-compiler-healthcheck`.
- **Gain:** Cook tab typing and toggles become instant. Pantry and grocery taps stop doing hidden work.

### 3. `refresh()` on every tab focus causes a re-render storm across the whole app.
- **Where:** `app/(tabs)/index.tsx:67`, `pantry.tsx:36`, `recipes.tsx:36`, `grocery.tsx:28` all call `refresh()` in `useFocusEffect`. `refresh` (context/pantry.tsx:214) runs `start` → `flush` → `load`. `load` makes 2 Supabase SELECTs and **always** calls `show()` with new arrays (line 136), even when nothing changed. That leads to:
  - `setRows` → `groupRows` (runs `findFood` for each row) → a new `entries` → a new PantryContext value.
  - `MeProvider` callbacks `takeOut`, `putBack`, `finishDish`, `eatFoods`, `removeMeal` depend on `entries` (context/me.tsx:217-297), so **the Me value changes too**.
  - `CookProvider` `loadIdeas` and `askQuestion` depend on `entries` and `profile` (context/cook.tsx:82, 90), so **the Cook value changes too**.
  - Every consumer re-renders: TabLayout (badge), LowFood, every tab that was visited (bottom tabs stay mounted and are not frozen), and any dish or cooking screen in the stack. Today runs `menuFor` again (finding 1) and Cook rebuilds all cards (finding 2).
  - `show()` also does `AsyncStorage.setItem(CACHE_KEY, JSON.stringify(all rows))` each time (line 96).
  
  So **every tab switch costs 2 network requests plus a full recompute of every heavy screen**. The same happens on every +/- tap in the pantry sheet, because `setAmount` → `show`.
- **Fix (small to medium):**
  - Throttle: skip `load()` when the last successful load was under about 30 to 60 s ago, unless it comes from pull-to-refresh. Better: refresh on app foreground (`AppState`) plus pull-to-refresh, and not on tab focus.
  - In `load`, compare the new rows with `now.current.rows` (cheap JSON or id+quantity compare) and **do not call show() when they are equal**.
  - Debounce the cache write in `show()` (for example 500 ms), or write only in `load` and `queue`.
- **Gain:** tab switches stop doing seconds of hidden work. Less network and battery use.

### 4. Hidden tabs and stack screens keep re-rendering.
- **Where:** `app/(tabs)/_layout.tsx:22-30` and `app/_layout.tsx:30`. No `freezeOnBlur`.
- **Fix (small):** `screenOptions={{ freezeOnBlur: true, ... }}` on `<Tabs>` and on the root `<Stack>` (react-native-screens supports this on the new architecture). Frozen screens skip renders until they are focused again.
- **Gain:** together with finding 3, only the visible screen does work.

### 5. The context design: one big value per provider, and providers that depend on each other.
- **Where:** `context/pantry.tsx:305-308`, `context/me.tsx:302-305`, `context/cook.tsx:110-116`.
  - PantryContext puts data (`entries`, `shopping`, `status`, `offline`, `kitchen`) and about 12 actions in one value. Ticking one grocery item re-renders every `usePantry()` user, including Today, Pantry, Cook and LowFood.
  - MeProvider and CookProvider both *consume* PantryContext and rebuild their own values from it (see finding 3).
  - CookContext creates new `placeOf`, `asked`, `swapsFor` and `withSwaps` functions every time, so any change to questions, swaps or places re-renders every `useCook()` user. That includes Today, which only needs `feed`.
- **Fix (medium):**
  - In MeProvider and CookProvider, read `entries` and `profile` through a ref (`const entriesRef = useRef(entries); entriesRef.current = entries`) so their callbacks stay stable and their values stop changing when the pantry changes.
  - Split each provider into a **data** context and an **actions** context (actions never change). Or move to a small store with selectors (zustand, or `useSyncExternalStore`) so Today can subscribe to `entries` only.
  - Make `withSwaps` and the other functions in the Cook value stable (`useCallback` with the state in refs).
- **Gain:** large drop in the number of renders per user action. Medium effort, mostly mechanical.

### 6. Startup: the menu waits for a network round trip on every cold start.
- **Where:** `app/(tabs)/index.tsx:68`: `ready = status === 'ready' && profileStatus !== 'loading' && profile.started`. `profileStatus` only leaves `'loading'` after `supabase.from('health_profile')...` resolves (context/me.tsx:140-162). The pantry has a local cache (`CACHE_KEY`), but the **profile does not**, so the menu area stays empty until Supabase answers. On mobile data that can be 0.3 to 2 s or more.
- What runs at launch, in order:
  1. Fonts (4 Gabarito weights via `useFonts`). In Expo Go these come from Metro over LAN. The splash screen stays until they are loaded (app/_layout.tsx:16-24).
  2. Providers mount. Pantry does `multiGet` of 3 keys. Me does **4 separate** `getItem` calls (me.tsx:166-172) plus 1 Supabase request. Cook does 1 `getItem`. LowFood does 1 `getItem`. `utils/notify.ts` sets the notification handler when it is imported.
  3. Today gets focus → `refresh()`: `await start()` → `await flush()` → `await load()`, which is 2 Supabase GETs. This is a **sequential waterfall** after the storage read.
  4. 1.5 s later: `planLowFood` cancels 2 notifications, checks permissions and may schedule 2 more (low-food.tsx:65).
  5. If the user visits Cook, the Groq ideas request starts. On the Wikipedia photo lookup it makes 2 more sequential requests (utils/photos.ts).
  6. Whenever the pantry load comes back, `menuFor` runs a second time (finding 1), and the menu order can **jump under the user's finger**, because scores depend on `entries`.
- **Fix (small to medium):**
  - Cache the `health_profile` row in AsyncStorage (same pattern as `CACHE_KEY`). Set `profileStatus = 'ready'` from the cache right away, then revalidate in the background.
  - Use `AsyncStorage.multiGet` for the 4 Me keys.
  - Keep the splash screen up until the local caches are read (fonts + caches), so the first frame already shows a full menu.
  - Do not reorder the menu while it is on screen. Freeze the order for the day, or only re-score when the user changes the time filter.
- **Gain:** the menu appears at once on cold start, even offline.

### 7. Expo Go dev mode: how much of the slowness is just the dev build?
- What dev mode adds: React's development build (extra checks and warnings), LogBox, unminified JS, and Hermes compiling plain JS source at startup instead of loading precompiled bytecode. **Every `require()`d image and the fonts are downloaded from the laptop's Metro server over Wi-Fi.** Expect render-heavy code to be about 2 to 5 times slower than a release build. Images can show up late the first time.
- **Try a production-like run in Expo Go (it works):** Expo Go supports production-mode bundles. Port 8081 is taken by the owner's own server, so use another port:
  ```
  npx expo start --no-dev --minify --port 8082
  ```
  Then scan the QR code, or press `shift+m` / pick the URL in Expo Go. This turns off `__DEV__`, React dev checks and LogBox, and minifies the bundle. It is still Expo Go: the JS still comes over the network, there is no Hermes bytecode, and images still come from Metro. So it is closer to release, but not the same.
- **The real measure is a release build.** On Windows, use EAS: `eas build -p ios --profile preview` (internal distribution, needs an Apple developer account and a registered device), or a TestFlight build. On a Mac it would be `npx expo run:ios --configuration Release`.
- **Important:** findings 1 to 3 cost seconds even in release, because Hermes interprets JS without a JIT. Dev mode makes them worse, but it is not their cause. Comparing with KptnCook (a native release app) in Expo Go dev mode exaggerates the gap, but the gap is real.

### 8. Images
- **Sizes:** 72 dish photos are 800×800 and 11 are 640×640 (7.2 MB of webp in total). The 89 food images are 400×400 (515 KB). One 800 px image decodes to about 2.5 MB of bitmap.
- **Large images in small circles:**
  - Today "What you ate" rows show the dish photo at 54 pt (`app/(tabs)/index.tsx:197`).
  - The Cook cuisine strip decodes 11 dish photos for 72 pt plates (`recipes.tsx:99`, `data/cuisines.ts`).
  - The cooking header uses 48 pt (`cooking/[id].tsx:140`).
  
  `expo-image` downscales by default (`allowDownscaling`), so memory is fine. But each image still has to be **fully decoded** once, on the image thread.
  **Fix (medium):** produce 200 px thumbnails (`assets/dishes/thumbs/*.webp`) at build time and use them when `size < 120`.
- **The fade replays on local images:** `components/mango.tsx:84` sets `transition={150}` on every `DishPlate`. For local `require()` assets this adds a 150 ms fade each time a card mounts, for example while swiping the Today FlatList or scrolling the Cook feed. That makes the app feel slower than it is (KptnCook images appear at once). **Fix (small):** `transition={typeof dish.image === 'string' ? 150 : 0}`.
- **FlatList and expo-image:** add `recyclingKey={option.id}` to the `Image` inside list rows. Add `priority="high"` for the first Today card. Add `Image.prefetch(urls)` for the Wikipedia idea photos (string URIs) as soon as the ideas arrive.
- **Images loaded at start:** the Today FlatList renders 2 cards (`initialNumToRender={2}`, `windowSize={3}`), so about 2 to 4 dish photos plus the eaten-list thumbnails. That is reasonable. The Cook tab, on first visit, loads 11 cuisine photos plus 3 to 5 cards.

### 9. Lists
- **Today** (`index.tsx:126-140`): a horizontal `FlatList` with `getItemLayout`, `keyExtractor` and a small window. Good. It sits inside a vertical `ScrollView` (fine for one horizontal list). Two small problems:
  - `getItemLayout` offset includes `(screen-width)/2` padding, but `scrollToOffset` (line 93) uses `index*width`. They are inconsistent, which only matters if `scrollToIndex` or `initialScrollIndex` is ever used.
  - `renderItem` is inline. The compiler handles it.
- **Cook** (`recipes.tsx:60`): a `FlatList` (good), but see finding 2. It has no `getItemLayout`, although every card has a fixed height (340 + 14 margin). Adding it helps scroll jumps and the initial render.
- **Pantry** (`pantry.tsx:59-168`): `ScrollView` + `.map` over every entry, which renders all `Plate` images at once. With 40 to 90 foods that is 40 to 90 `Image` views plus SVG `Bar`s mounting together. Fine up to about 60 items. For bigger pantries, use a `SectionList` or `FlashList` with numColumns 3.
- **Shop** (`grocery.tsx:74-179`): `ScrollView` + `.map`. Fine for normal list sizes. `homeText(food)` does `entries.find` and is called up to 3 times per row (lines 88, 92, 135). Build a `Map` by key once.
- **Keys:** all present. `AskedCard key={i}` and the step rows `key={i}` are index keys (dish/[id].tsx:147, cooking/[id].tsx:192). That is fine for append-only lists.

### 10. Cooking screen: a 500 ms interval re-renders the whole screen.
- **Where:** `app/cooking/[id].tsx:52-64`. While any timer exists, even one that has already finished, `setNow` runs every 500 ms. That re-renders the whole screen: `needsFor`, `foodsIn` (regex over the step text), the `Scene` SVG tree and every row. The interval never stops after all timers have ended.
- **Fix (small):** move the countdown into a small `<Countdown end={...}/>` component that owns its own interval. Tick every 1000 ms aligned to the second, and stop when `end <= now`. The Scene animation already runs on the UI thread (Reanimated), so that part is fine.

### 11. Smaller items
- **The 15 s retry loop** (`context/pantry.tsx:196-203`): it only runs while the outbox is not empty and sending failed. iOS pauses JS timers in the background. **Not a performance problem.** Its correctness risk is listed below (bug 1).
- **`useNow`** (`index.tsx:26-34`) sets a new `Date` on every focus. That is a new `now`, so `menuFor` runs again even when nothing changed. Use a day plus meal-slot string as the dependency.
- **`mealsOn`** (`context/me.tsx:316`) creates 2 `Date` objects and calls `toDateString` for every meal in the last 60 days, on Today, Profile and Eat. Compare ISO date prefixes, or pre-group meals by day once in MeProvider.
- **The Eat screen snacks sort** (`app/eat.tsx:41`) runs `entries.some` inside a comparator. Tiny, but a `Set` of keys is cleaner.
- **Haptics:** `HapticTab` calls `impactAsync` on pressIn. It is a cheap native call. **Fine.**
- **Fonts:** 4 Gabarito weights loaded at runtime. They are small (about 4×60 KB), but they block the splash screen. With a dev client or release build you can embed them with the `expo-font` config plugin so there is no runtime load.
- **Data in the bundle:** `data/menu-*.ts` plus `dishes.ts` are about 700 lines of text. `require()`d images are only asset ids in JS, not bytes. `DISHES` is built at module load (`need()` parsing + `nutritionOf`): about 83×13 `FOODS.find` calls, under 50 ms on Hermes. Acceptable. It could be precomputed at build time later if startup matters.
- **`supabase.ts:14`:** `fetch: Platform.OS === 'web' ? fetch : require('node-fetch')`. Metro resolves `node-fetch`'s `browser` field to a shim around global fetch, so it works, but it is pointless. Remove the `global.fetch` option.

---

## Correctness bugs and risky code (top 10)

1. **The outbox chain can be poisoned for good.** `context/pantry.tsx:196`: `sending.current = sending.current.then(send).then(...)` has no `.catch`. If `send()` ever throws (an unexpected exception in `saveAmounts`, a JSON error, `load()` throwing), `sending.current` becomes a rejected promise. Every later `.then(send)` is skipped, so **no change is ever sent again until the app restarts**, and the rejection is unhandled. Fix: `.then(send).catch(() => false).then(...)`.
2. **All users share one pantry, shopping list and profile.** `context/me.tsx:142` reads `health_profile ... limit(1).maybeSingle()`, and `context/pantry.tsx:125-126` selects every row of `pantry_items` and `grocery_items`. There is no `user_id` filter and no auth (`persistSession:false`, anon key). Every install reads and writes the same rows. This is fine for a single tester but a serious data and privacy bug for anyone else.
3. **The Groq API key ships inside the app.** `utils/ai.ts:24`: `Authorization: Bearer ${process.env.EXPO_PUBLIC_GROQ_KEY}`. `EXPO_PUBLIC_*` values are inlined into the JS bundle, so anyone can pull the key out of the app. Move the call behind a Supabase Edge Function. Also, `fetch` there has **no timeout or AbortController**, so a stuck request leaves "Finding more…" spinning forever.
4. **Stale closures in MeProvider can lose meals and pots.** `context/me.tsx:247-297`: `changeMeals([...meals, ...])` and `changePots(pots.map(...))` are built from the state captured at render time, not from a functional updater. Two quick actions before a re-render (a double tap on "I cooked this", `eatPot` then `removeMeal`, or `finishDish` then `share`) overwrite each other, and the stored copy is overwritten as well. Use `setMeals(prev => ...)` and persist in an effect or in the updater.
5. **Startup race can wipe saved history.** `context/me.tsx:166-172` and `context/pantry.tsx:105-118`: the AsyncStorage reads at mount are not awaited before writes. If the user logs a meal (or a queued pantry change happens) before `read(MEALS_KEY)` resolves, `changeMeals([newMeal])` **writes a one-item list to storage**, and then the late read replaces state with the old list. In the pantry, `start()` does `outbox.current = {...EMPTY, ...saved}`, which drops a change queued just before. The window is small, but the loss is silent and permanent. Gate actions on a "hydrated" flag, or merge instead of replace.
6. **A stale `entry` in `addFoods`.** `context/pantry.tsx:231-245`: `current` is computed before `await supabase.insert`, then `setAmount(entry, entry.amount + amount)` uses that old `entry`. A pantry change during the request (for example a background `load()` or the user tapping +) is overwritten with an old amount. Recompute `groupRows(now.current.rows)` after the await.
7. **The pull-to-refresh spinner can stick.** `index.tsx:70-74`, `pantry.tsx:38-42`, `grocery.tsx:35-39`: `setPulling(true); await refresh(); setPulling(false)` has no try/finally. If `refresh` rejects (see bug 1, or `start` or `load` throwing), the spinner never stops and the rejection is unhandled. The same pattern is in `run()` (grocery.tsx:30) and `buyLow` (pantry.tsx:50), which leaves `busy` stuck true and the buttons disabled.
8. **Concurrent `load()` calls.** `context/pantry.tsx:122-142`: overlapping focus refreshes start parallel loads. The `edits` guard (line 133) retries recursively, so with steady edits (stepper taps while a slow request is in flight) it can loop several times. An older response can also land after a newer one, because the guard only checks edits and not request order. Keep a request counter and drop responses that are out of date.
9. **The Today `Redirect` and blank menu when offline at first launch.** `index.tsx:68,89`: when `health_profile` fails (`profileStatus === 'error'`), the welcome redirect never fires for a new user (it needs `'ready'`), and `ready` depends on `profile.started` read from AsyncStorage extras. A first launch without internet shows an empty Today screen with no explanation. Profile shows "did not load" (profile.tsx:87). Handle `'error'` the same as `'ready'` for the redirect when the extras say `started: false`.
10. **`dish/[id].tsx:28` `useState(kitchen.people)`.** When the dish screen opens before the kitchen settings are read (deep link or a fast tap at launch), plates stay at the default of 1 and never update. `cooking/[id].tsx` uses `Number(params.plates) || 1` and has the same kind of issue. Also, `LowFood`'s effect (low-food.tsx:44-51) lists the array `low` as a dependency. It is stable only because the React Compiler memoises it. If the compiler bails out (as in bug 2), the 900 ms timer resets on every render and the sheet can be pushed back again and again.

---

## Suggested order of work

| # | Change | Effort | Expected gain |
|---|---|---|---|
| 1 | Memoise `findFood` / precompute the "other" map in `needsFor`, and call `needsFor` once per dish | small | menuFor and the Cook feed 100 to 250 times faster (250 ms to 1 ms in Node). The biggest single win |
| 2 | Remove the eslint suppression in recipes.tsx so the React Compiler compiles CookScreen (or useMemo the cards) | small | Cook tab typing and toggles become instant, and it stops doing hidden work |
| 3 | Throttle `refresh` on focus. Skip `show()` when the server rows are unchanged. Debounce the cache write | small | Tab switches stop triggering app-wide recomputes and 2 requests |
| 4 | `freezeOnBlur: true` on Tabs and Stack | small | Hidden screens stop re-rendering |
| 5 | `transition` only for remote images, plus `recyclingKey`/`priority` | small | Images feel instant like KptnCook |
| 6 | Cache the profile locally so the menu does not wait for Supabase. Use `multiGet` for the Me keys | small/medium | The menu shows right away on cold start and offline |
| 7 | Stable callbacks through refs in Me and Cook. Split data and actions contexts | medium | Far fewer renders per tap |
| 8 | Countdown component in cooking | small | Smoother cooking screen and less battery use |
| 9 | Thumbnails for plates under 120 pt | medium | Less decode work on the image thread |
| 10 | Test with `npx expo start --no-dev --minify --port 8082`, then an EAS preview build | small | A true picture of the speed users will see |
