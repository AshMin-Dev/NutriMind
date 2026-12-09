# NutriMind: design and market review

Date: 9 Dec 2026. Scope: read-only review of branch `overnight-menu-shop` (screens in `app/`, `app/(tabs)/`, `components/`, `constants/mango.ts`), plus desk research on 16 competitor apps.
Effort scale: **S** = under a day, **M** = 1 to 3 days, **L** = a week or more.

---

## 0. Verdict in five lines

1. The core idea is right and still rare. Most apps do one of three things: recipes (KptnCook, Tasty), lists (Bring!, Listonic) or tracking (MyFitnessPal, Yazio). Only Samsung Food (paid) and Paprika (manually) link home stock, recipes and the list. NutriMind already does this better than both: every dish card says what is at home and what to buy, and the Shop shows home stock while you type.
2. The app feels heavy because **each screen tries to do 3 jobs**. The Today screen alone has 9 blocks (greeting, leftovers, time chips, carousel, CTA, counter, AI wish box, nutrition bars, meal log). KptnCook's whole home screen is "3 recipes for today".
3. Small interaction choices make it feel slow: no drag-to-dismiss bottom sheets (they fade in from a `Modal`), `bounces={false}` on the dish and profile screens, a 150 ms fade on bundled photos, a network refresh on every tab focus, and no haptics on ticks or steppers.
4. Two features the market treats as standard are missing and would hurt the three priorities: **favourites (saved dishes)** and **a shared household list**. The second needs a login, which the app does not have yet.
5. Do **not** add a meal-plan calendar, barcode scanning of every item, a recipe importer, video, social features or micronutrients. They do not serve the three priorities, and the competitors that rely on them get the most "clunky" and "too much work" complaints.

---

## 1. Market research

### 1.1 Recipe and "what to cook" apps

| App | Best at | Users praise | Users complain |
|---|---|---|---|
| **KptnCook** (DE, 4.6 stars on US App Store) | 3 hand-picked recipes a day, step-by-step guides, add only missing ingredients to the list | "quickly pick a meal and add only the ingredients I need", portion calculator, clear steps, shared list with a partner | "I don't eat" filter does not apply to the daily recipes, sync between devices, planner and auto list are Pro ($5.99/mo) |
| **Mealime** | Meal plan leading to one merged list, sorted by aisle; hands-free cooking mode | Aisle-sorted, merged list ("1/2 onion + 1/2 onion = 1 onion"), free tier, quick recipes | Recipes feel the same after a while, hard to customise the list, no list history or export, crashes, Pro reset of the list |
| **Paprika 3** | Recipe manager with import from any site, pantry, works offline, one-time price | Pantry ticks off what you have when adding to the list; it works offline; no subscription | No recipes included; basic planner; no nutrition; pantry only works if you keep it up to date |
| **Samsung Food (ex-Whisk)** | Save recipes from anywhere, shared lists, household | "Invite to list" for spouse and flatmates; free base app | Pantry and nutrition are paywalled ($6.99/mo); no leftovers or batch cooking tracking; changing servings is not carried to the list |
| **SuperCook** | "Recipes from what you have": tick ingredients, get matches | Uses up food, reduces waste | Pantry bugs and data loss, inaccurate matches, missing diet filters, "load more" fails |
| **Plant Jammer** | AI-generated recipes from leftovers, flavour pairing | Speed, flavour suggestions | AI recipes that came out badly (the BBC test), slow generation, about 50/50 sentiment |
| **Yummly** | Was the big "personalised recipe" app | n/a | **Shut down in Dec 2024** (Whirlpool). Its users lost their saved recipes, and export was limited. This argues for local-first data and a recipe export. |
| **Tasty** | Short video recipes, step-by-step | Easy for beginners, big library | Ads, login and sync failures, gaps in the library |

### 1.2 List and pantry apps

| App | Best at | Praise | Complaints |
|---|---|---|---|
| **Bring!** | Shared list with a **big icon per item** in a grid; tap the icon to tick | Easy to see items at a glance; sharing "works great" | Icon mismatches when dictating, Watch bugs, monthly fee creep |
| **Listonic** | Fast free shared list, suggests items you bought before | Simple, dependable, family sharing | Aggressive ads; forced AI features ("turn it off or I leave") |
| **NoWaste** | Inventory of fridge, freezer and pantry; barcode, receipt and photo entry | Works once it is set up | "Many hours of upfront and ongoing investment", "extremely clunky" adding, one report of lost inventory |
| **Kitche** | Receipt scan to inventory, waste tracking, recipes from what you have | Editorial praise for cutting waste | Little user feedback; reportedly acquired in 2025 |
| **Pantry Check** | Barcode inventory, expiry dates, auto list, family sync | Barcode everything plus expiry dates | Free tier limited to 200 items; evidence is thin and mostly promotional |

**Lesson:** all pantry apps die from **entry effort**. NutriMind's "tap what you have in one go" stock screen, the jar levels for spices and the "I'm home, put 4 in my pantry" button are its best answers to that. Protect them, and never ask for expiry dates or exact grams.

### 1.3 Nutrition apps

| App | Best at | Praise | Complaints |
|---|---|---|---|
| **MyFitnessPal** | Biggest database, integrations | Coverage | Barcode scanner moved behind the paywall (2022 backlash), ads, crowd-sourced entries are often wrong |
| **Lose It!** | Simplest logging; "Snap It" photo | Easy, fast, friendly | Reports are Premium |
| **Cronometer** | Accuracy (verified data, micronutrients) | Reliable numbers | Dense UI; in the free tier foods are not grouped into meals |
| **Yazio** | Fasting, international, clean UI | Good free tier | Photo logging and many features are Pro |
| **Lifesum** | Beautiful, calm design, diet plans | "Nice, clean design" | Recipes and plans are Pro |

**Lesson:** people who are not dieting abandon trackers because logging is a chore. NutriMind's advantage: when you cook from the app, the meal is **logged for free** (`finishDish` logs a serving and creates a pot). Lean on that and keep manual logging minimal ("Same as last time?" and the tap grid are right).

### 1.4 Why KptnCook feels light (design and interaction, not code)

1. **One decision per screen.** The home screen shows today's 3 recipes and nothing else. No counters, no logs, no inputs.
2. **Scarcity.** Three a day ends choice overload; the 148apps review calls it the core hook.
3. **Full-bleed photography, very little chrome.** A large photo, the title and the time. No progress bars, no "x of y" counters, no explanatory sentences.
4. **Consistent, calm layout.** White background, one accent colour, one card style everywhere. Colour comes from the food, not from the UI.
5. **Native motion.** Standard push transitions, sheets you can drag down, lists that bounce, instant images (no fade).
6. **Step-by-step guide with a photo and only that step's ingredients.** NutriMind's cooking mode already matches this pattern, apart from the photos.
7. **Short paths.** Recipe, then "add missing to list", then done. No confirmation pages.
8. **It is quiet.** No AI disclaimers, no "estimate, not medical advice" texts on the main paths.

---

## 2. NutriMind screens: what works and what does not

### 2.1 What is already better than the market
- **Home stock on every dish:** the bar plus "Buy 2 things" (`components/dish-card.tsx`), and "At home / Only 200 g at home / To buy" per ingredient (`app/dish/[id].tsx`). Nobody else does this on the card.
- **Shop shows home stock while you type** ("None at home" in red, "on your list"), and has an "At home" tab for checking stock in the shop. This is exactly priority 2 and beats Paprika and Samsung Food.
- **Offline-first pantry** with an outbox ("Ticks are kept and sent later"). SuperCook and NoWaste users complain about data loss, so this matters.
- **Plates stepper feeds the shopping amounts.** Samsung Food gets this wrong.
- **Cooking mode:** ingredients for this step, heat level, "It's ready when", "Watch out", per-step timers with notifications, screen kept awake. This is KptnCook-level or better.
- **Leftovers (pots)** with food-safety hints. Samsung Food users ask for this and do not get it.
- **Honest photos:** a real photo, or the ingredients on a plate, never a fake AI picture. Keep this rule.
- **Onboarding:** 2 short questions plus one "tap what you have" screen. Competitors use 5 to 15 screens.

### 2.2 Apple HIG check

| Area | Finding | Status |
|---|---|---|
| Touch targets (44 x 44 pt) | Almost everything is 44 to 76 pt (`Chip` 44, `RoundButton` 48, `BigButton` 56, list rows 54 to 72). Text links ("Change", "Undo", "See all") use `hitSlop`/`minHeight: 44`. | Good |
| Text size | Body 15 to 17 pt, headings 22 to 40. Many 13 to 14 pt muted lines (meta text, hints), which are fine but frequent. | OK |
| Dynamic Type | `Txt` sets `maxFontSizeMultiplier={1.3}` everywhere, and `Plate` and the ring use 1. HIG expects text to grow to the accessibility sizes. Users with large text are capped at 130 %. | **Fix** |
| Contrast | Ink on white, mango and soft, and muted (#75594F) on white (about 6.4:1) and soft (about 5.7:1) all pass. White on chili about 5.7:1, passes. Watch muted on mango (about 3.6:1, fails 4.5:1 for small text) if anyone puts it there. Today the pot card is white, so it is safe. | Good |
| Safe areas | `useSafeAreaInsets` is used everywhere. Footers use `max(insets.bottom, 12)`. | Good |
| Loading states | Spinners on Shop and Pantry; "The chef is thinking" with a turning plate; a placeholder text in the Today hero while the profile loads. | OK, but the Today screen shows an empty mango block (`' '`) instead of a skeleton plate. |
| Empty states | Present and friendly on Shop, Pantry, Cook, Eat. | Good |
| Error states | "did not load, Try again" on Shop, Pantry, Profile. | Good |
| Accessibility labels | `Tap` defaults to role button; most icon buttons are labelled; `accessibilityState` is used for chips and checkboxes; live regions are set for timers and totals. `DishCard` has no `accessibilityLabel` (it reads the child texts, acceptable). The "At home" rows are `accessible` without a label (it reads the children). | Good |
| Reduce Motion | `Turning` spins forever (`withRepeat`), and the food plates ZoomIn. Nothing checks `useReducedMotion`. | **Fix (S)** |
| Dark mode | `app.json` forces `userInterfaceStyle: "light"`. Acceptable for a brand-led food app (KptnCook is light only), but a kitchen at night and the cooking screen are where dark helps. | LATER |
| Haptics | Tab press (iOS), saving a meal, adding food, timer done. **Missing** where it matters most: ticking a shop item, steppers, "Next step", pull to refresh. | **Fix (S)** |
| Sheets | `Sheet` is a `Modal` with `animationType="fade"`; there is no drag to dismiss and no detents. On iOS this feels non-native and heavy. | **Fix (M)** |
| Scroll physics | `bounces={false}` on the dish and profile screens. The screens feel "stuck". | **Fix (S)** |

### 2.3 Screen by screen

**Today (`app/(tabs)/index.tsx`).** The strongest idea and the most crowded screen. The carousel with "Cook this" and "1 of 12" is good. Problems:
- 9 blocks compete. Nutrition (priority 3) sits on the home screen of priority 1.
- "1 of 12" plus a "go" arrow button repeats what the swipe already does, and makes the menu feel like a task list.
- The time chips (20 / 45 / Any) are fine, but "Any time" is the default for most people; consider 45 as the default and a smaller control.
- The free-text `WishField` and the Cook tab's "Ask the chef" are two entry points for the same AI.
- `menuFor(...)` is recomputed on every render (no `useMemo`), and `refresh()` runs on every focus. With 83 dishes this is cheap, but combined with re-renders from three contexts it is where jank creeps in.

**Cook (`recipes.tsx`).** A good discovery feed with a cuisine strip that uses real photos (cuisine-first, as intended). Problems: the floating "Make me something" button covers the cards and sits on top of the "Show me more ideas" button; the cards alternate 3 colour schemes (mango, soft, ink), which looks busy next to each other (KptnCook uses one card style); the AI feed loads automatically on the first visit each day, which spends tokens before the user asks; there is no favourites row.

**Dish (`dish/[id].tsx`).** Clear, and the "Still to buy" box is excellent. Problems: the hero is 266 pt of mango with the photo cropped off to the right; facts sit on the left over colour. A full-width photo with the title over it would sell the dish better (priority 1 says mouth-watering photos). "I cooked this" (plain) next to "Start cooking" makes a destructive action (it takes food out of the pantry) look as important as the main one; it should be a small text button. There is no save or favourite and no share.

**Cooking mode (`cooking/[id].tsx`).** The best screen. Add swipe left and right between steps, light haptics on Next, and larger body text (19 pt is good; allow Dynamic Type). The step illustration (`Scene`) is a sensible stand-in for step photos.

**Shop (`grocery.tsx`).** Strong. Problems: ticking has no haptic and no tick animation; the 4 shelves are coarse (Mealime and Bring! use about 10 aisles: produce, dairy, meat, bakery, frozen and so on); there is no swipe to delete; there is no sharing. The `busy` flag disables every row while one add is in flight.

**Pantry (`pantry.tsx`).** The 3-column grid of round plates with bars is lovely and fast to scan. Problems: 4 stacked call-to-action rows above the shelves (search, "Planned for", reminder, "Add many foods") push the actual pantry below the fold. Merge them: the search box, then one row "Planned for 2 · Remind me".

**Eat (`eat.tsx`).** Good: "Already cooked", "Same as last time?", the tap grid, and AI text parsing. Fine as a pushed screen. Keep it off the home screen.

**Me (`profile.tsx`).** OK. The ring plus macros duplicates the Today bars; one place is enough.

**Ideas (`ideas.tsx`).** The loading screen is charming but full-screen and blocking. Stream cards in as they arrive, or show 2 skeleton cards, so it feels faster.

---

## 3. Ranked recommendations

### 3a. Missing things the market treats as standard

| # | Item | Why (which priority) | Tag | Effort |
|---|---|---|---|---|
| 1 | **Favourites / "Cook again"**: a heart on the dish and card, a "Your favourites" row first in Cook, and a boost in the Today menu | KptnCook, Paprika, Samsung Food and Tasty all have it. Without it, users cannot get back to a dish they loved (priority 1). | MUST | S to M |
| 2 | **Shared household list and pantry** (invite a partner or flatmate by link or code) | Families and flatmates are the stated users; Bring!, Listonic, KptnCook and Samsung Food all share. Needs Supabase auth (anonymous plus a magic link) and a household id on rows. | MUST (before any public launch) | L |
| 3 | **Account and backup / export** | Yummly's shutdown and the SuperCook and NoWaste data-loss reviews show that people fear losing their data. The code itself notes that "These have no place in the database yet... until there is a login" (meals, pots and dishes live only on the phone). | MUST, with item 2 | M (on top of 2) |
| 4 | **Finer shop aisles** (produce, dairy and eggs, meat and fish, bakery, frozen, dry, spices, drinks, household) | The aisle-sorted list is Mealime's most praised feature. | SHOULD | S (data mapping) |
| 5 | **Quick rating after cooking** ("Loved it / OK / Not again") on the existing Enjoy page | Feeds favourites and stops the menu from re-suggesting misses. Replaces star ratings; no public reviews. | SHOULD | S |
| 6 | **Share a recipe and share the list as text** (native share sheet) | Zero-backend sharing before item 2 exists; send the list to someone in the shop. | SHOULD | S |
| 7 | **Diet filters visible in Cook** (vegetarian, halal, no pork) beyond the "avoid" list | KptnCook users complain when "I don't eat" fails. NutriMind applies `avoid` everywhere, which is good; make it visible as a chip. | SHOULD | S |
| 8 | **Substitutions as one tap**: show "No yoghurt? Use cream" inline for missing ingredients | The ask-sheet swap exists but is hidden behind "Missing something? Ask". | SHOULD | M |
| 9 | Dark mode | Standard on iOS, useful in cooking mode at night. | LATER | M |
| 10 | Barcode or receipt scan | NoWaste and Pantry Check users say inventory entry is the pain, but a scan becomes a whole product. The tap-stock screen is better for this app. | LATER (receipt scan only) | L |

Already present, so do not rebuild: search (Cook), servings scaler (Plates), offline (pantry outbox, bundled dishes), cooking mode with timers, short onboarding.

### 3b. Design changes for "light and fast"

| # | Change | Tag | Effort |
|---|---|---|---|
| 1 | **Strip the Today screen to one job:** greeting, time chips, carousel, "Cook this". Move "What you ate" and the bars below as one compact line ("1,240 of 2,100 kcal · Add"), or move them to Me. Remove the `WishField` from Today (the AI lives in Cook). Hide "1 of 12" and the arrow button; let swipe and dots do it. Show leftovers as one slim row, not full cards. | MUST | M |
| 2 | **Native bottom sheets:** replace the `Modal` `Sheet` with Expo Router `presentation: 'formSheet'` and detents (or `@gorhom/bottom-sheet`): slide up, drag down, dim. | MUST | M |
| 3 | **Remove `bounces={false}`** on the dish and profile screens; use the bounce and a stretchy hero image instead of the mango block above. | MUST | S |
| 4 | **Instant images:** `transition={0}` for bundled `require()` photos (keep the fade only for remote URLs). Add `recyclingKey` and `cachePolicy` on remote images. | MUST | S |
| 5 | **Haptics where the thumb is:** a selection tick on chips and steppers, a light impact on shop ticks and "Next step", success on "put away". Wrap this in `Tap` with a `haptic` prop. | MUST | S |
| 6 | **One card style.** Drop the 3 rotating colour looks in `DishCard`; use a white card with the photo as the colour, and keep mango for the single hero. Colour should come from the food (the KptnCook principle). | SHOULD | S |
| 7 | **Do not refetch on every tab focus.** Refresh on app foreground and pull-to-refresh, plus only when data is older than about 60 s. Memoise `menuFor`, the Cook `cards` list, and wrap `DishCard`/`MenuPage` in `React.memo`. | SHOULD | S |
| 8 | **Dish page hero:** a full-width photo (or a large centred plate) with the title under it; the facts as one line of chips ("25 min · 540 kcal · 32 g protein"). Make "I cooked this" a small text link, not a twin button. | SHOULD | M |
| 9 | **Cook tab:** the floating "Make me something" button becomes a card in the feed (after 3 cards) or a header button; it should not cover content. Do not auto-call the AI on first open; show bundled dishes, plus "More ideas from the chef". | SHOULD | S |
| 10 | **Pantry header:** merge the 4 action rows into the search box plus one settings row. | SHOULD | S |
| 11 | **Fewer explanatory sentences** on the main paths (AI disclaimers, "estimate, not medical advice", photo notes). Keep them once, in a small info sheet, or at the end of the recipe. | SHOULD | S |
| 12 | **Reduce motion and Dynamic Type:** respect `useReducedMotion()` for `Turning`/`ZoomIn`; raise the `maxFontSizeMultiplier` to about 2 for body text and let rows grow. | SHOULD | S to M |
| 13 | **Skeletons instead of blanks:** a grey plate in the Today hero while loading; stream AI ideas in one by one on the Ideas screen. | SHOULD | S |
| 14 | Swipe between steps in cooking mode; swipe to delete in Shop. | LATER | S each |

### 3c. Features that would make it stand out (all serve the 3 priorities)

| # | Feature | Priority served | Tag | Effort |
|---|---|---|---|---|
| 1 | **"Cook from home now" guarantee on Today:** the first card is always a dish with 0 things to buy (or "1 thing"), labelled plainly. This is SuperCook's promise inside a KptnCook UI, and nobody does it well. | 1 and 2 | MUST | S (sort tweak in `menuFor`) |
| 2 | **Daily menu of 3 to 5, not 12+.** Curate harder: a mix of "use what's running out", "your cuisine", and one AI or new dish. Scarcity is what makes KptnCook feel light. Show "more" only on request. | 1 | MUST | S |
| 3 | **"Use it up" nudges:** when spinach or chicken has 1 to 2 days left, the Today menu leads with a dish that uses it ("Uses your spinach"). The data exists (`daysLeft`, `isLow`). | 1 and 2 | SHOULD | M |
| 4 | **In-store mode for Shop:** larger rows, the screen kept awake, items grouped by aisle, and the home amount shown in one glance (already there). Optional: "Only buy for these 3 dishes" (a list scoped to the dishes you picked this week). | 2 | SHOULD | M |
| 5 | **Leftovers on the menu:** a pot in the fridge appears as a menu card ("Karahi, 2 servings left, 3 min to heat"). This makes leftovers part of "what to eat today" instead of a separate card. | 1 | SHOULD | S |
| 6 | **Cuisine-first AI with real photos:** when the AI suggests a dish whose name matches one of the 83 photo dishes, show that photo (`bestOption` already does some of this). Grow the photo library for the top cuisines rather than generating images. | 1 | SHOULD | ongoing |
| 7 | **Protein-aware menu that is quiet:** keep `needsProtein`, but show it only as a small tag on cards ("High protein"), not as a sentence. Nutrition stays an add-on. | 3 | SHOULD | S |
| 8 | **Household portions:** "Cooking for 3, 1 of you is on a diet" splits the kcal per plate on the Enjoy page (partly exists with "I eat / Others eat"). | 3 | LATER | M |

### Explicitly NOT recommended (feature creep)
- A weekly meal-plan calendar (Mealime and KptnCook Pro). It adds a planning chore; "what to eat today" is the product.
- A recipe importer from the web (Paprika, Samsung Food). It brings unstructured data that breaks the at-home matching.
- Video recipes (Tasty). Too costly; photos plus steps are enough.
- Social features, comments, public ratings.
- Micronutrients, water tracking, fasting timers, wearables (Cronometer, Yazio). They pull the app towards a tracker.
- Expiry-date entry per item (NoWaste, Pantry Check). It is the main source of "too much work" reviews. Estimate from "days left" as the app already does.
- AI everywhere (Listonic users ask to turn it off). Keep AI behind one clear entry: "Ask the chef".

---

## 4. Suggested order (2 to 3 weeks of work)
1. Week 1 (feel): 3b-1 Today slim-down, 3b-3 bounce, 3b-4 instant images, 3b-5 haptics, 3c-1 "from home now" first, 3c-2 shorter menu, 3a-1 favourites.
2. Week 2 (native polish): 3b-2 native sheets, 3b-6 one card style, 3b-7 refetch and memo, 3b-8 dish hero, 3b-9 Cook button, 3a-4 aisles, 3a-5 rating, 3a-6 share as text.
3. Then: 3a-2/3 login plus household sharing plus backup (the biggest item, needed before public release), followed by 3c-3 "use it up" and 3c-4 in-store mode.

---

## Sources
- KptnCook App Store: https://apps.apple.com/us/app/kptncook-recipes-cooking/id795495986 ; 148apps review: https://www.148apps.com/reviews/kptncook-review ; JustUseApp reviews: https://justuseapp.com/en/app/795495986/kptncook-meal-planner/reviews ; DesignRush: https://www.designrush.com/best-designs/apps/kptncook
- Mealime: https://plantoeat.com/?p=37293 ; https://eathealthy365.com/our-honest-mealime-app-review/ ; https://apps.apple.com/app/id1079999103 ; https://fortune.com/article/best-meal-planning-apps/
- Paprika: https://plantoeat.com/?p=38013 ; https://www.popsci.com/diy/recipe-apps/ ; https://thesweetsetup.com/apps/best-recipe-manager-ios-mac/
- Samsung Food / Whisk: https://www.androidauthority.com/p-3517054 ; https://apps.apple.com/gb/app/id1133637674 ; https://www.plantoeat.com/?p=9210
- SuperCook: https://justuseapp.com/en/app/1477747816/supercook-recipe-by-ingredient/reviews ; https://www.trustpilot.com/review/supercook.com
- Plant Jammer: https://thehustle.co/09092020 ; https://justuseapp.com/en/app/1386136046/plant-jammer-stop-food-waste/reviews ; https://thespoon.tech/plantjammer-uses-ai-to-create-instant-flavor-mapped-recipes-for-home-cooks/
- Yummly shutdown: https://plantoeat.com/blog/2024/12/yummly-is-closing-discover-the-best-meal-planning-alternative ; https://thespoon.tech/whirlpool-lays-off-entire-team-for-cooking-and-recipe-app-yummly/ ; https://en.wikipedia.org/wiki/Yummly
- Tasty: https://justuseapp.com/en/app/1217456898/tasty/reviews ; https://unitq.com/unitq-scorecards/tasty
- Bring!: https://tapsmart.com/apps/review-bring-shopping-lists-made-easy ; https://apps.apple.com/app/bring-shopping-list-recipes/id580669177
- Listonic: https://ie.trustpilot.com/review/listonic.com ; https://justuseapp.com/en/app/331302745/listonic-grocery-shopping-list/reviews
- NoWaste: https://apps.apple.com/us/app/nowaste-food-inventory-list/id926211004 ; https://justuseapp.com/en/app/926211004/nowaste-food-inventory-list/reviews
- Kitche: https://www.tapsmart.com/apps/food-drinks/review-kitche/ ; https://www.thegrocer.co.uk/news/kitche-adds-app-feature-to-track-anti-waste-efforts-on-the-environment/675540.article
- Pantry Check: https://apps.apple.com/us/app/pantry-check-grocery-list/id966702368
- MyFitnessPal barcode paywall: https://www.pocket-lint.com/apps/news/162386-wow-myfitnesspal-put-its-popular-barcode-scanner-feature-behind-a-paywall ; https://news.slashdot.org/story/22/08/25/1955238/myfitnesspal-paywalls-barcode-scanner-that-made-counting-calories-easy
- Lose It!, Cronometer, Lifesum, Yazio: https://www.active.com/fitness/articles/lose-it-app-review ; https://fortune.com/article/cronometer-review/ ; https://feastgood.com/?p=26709 ; https://www.active.com/nutrition/articles/lifesum-review ; https://nextpit.com/best-calorie-counter-apps ; https://www.cspinet.org/article/our-guide-food-tracking-apps ; https://www.bgr.com/2246095/best-food-apps-to-track-your-calories/
- Apple HIG: https://developer.apple.com/design/human-interface-guidelines/accessibility ; https://developer.apple.com/design/human-interface-guidelines/typography ; https://developer.apple.com/design/human-interface-guidelines/playing-haptics ; https://developer.apple.com/design/human-interface-guidelines/sheets

Notes on the evidence: app-store snippets and aggregators (JustUseApp, Kimola) are small, automated samples. Several comparison pages are written by competitors (Nutrola, Fitia, Listonic). No independent UX teardown of KptnCook exists, so the "why it feels light" section combines its store listing and design-award claims with general pattern analysis, not a hands-on session with the app.
