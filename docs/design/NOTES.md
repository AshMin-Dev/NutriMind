# NutriMind UI: "Mango, lighter". Design notes

Mockups: `docs/design/index.html` (11 iPhone frames, 390 x 844 pt). Open it in a browser served from the repo root
(for example `npx serve .` then `/docs/design/index.html`), so the photo paths `../../assets/...` resolve.

Effort: **S** under a day, **M** 1 to 3 days, **L** a week or more. Tags: **MUST** (before sharing the app),
**SHOULD** (next), **LATER**.

Guiding rules
1. One job per screen. If a block does not serve that job, move it (usually to Me) or into a sheet.
2. Colour comes from the food. Screens are cream; cards are white; mango is light (a wash, a sun, a level), not a wall.
3. Chili red marks the single main action on a screen and "to buy". Nothing else is red.
4. Status is a tag (green / mango / red pill) with a word, never a sentence and never colour alone.
5. Native feel: push transitions, drag-down sheets, bounce, instant images, haptics where the thumb lands.

---

## 1. Design system

### 1.1 Colour tokens (`constants/mango.ts`)
| Token | Hex | Use | Status |
|---|---|---|---|
| `ink` | `#2A1510` | Text, selected chips/segments, secondary dark buttons | keep |
| `ink2` (was `muted`) | `#75594F` | Secondary text, meta lines (6.4:1 on white) | keep, rename |
| `ink3` | `#8A6F64` | Inactive tab icons and labels, chevrons only (about 4.4:1, use at 13 pt+ semibold) | new |
| `canvas` | `#FFFAF2` | Screen background (replaces plain white and mango blocks) | new |
| `card` | `#FFFFFF` | Cards, list groups, fields | keep (`white`) |
| `soft` | `#FFF1D2` | Stepper tracks, quiet fills, close buttons | keep |
| `mango` | `#FFB727` | Hero sun, avatar, level bars, timer play, "keep screen on" | keep |
| `mango200` | `#FFD684` | Wash gradient stop | keep (was inline) |
| `mango100` | `#FFEBC0` | "A little" tag background (text `#7A4A00`, 7:1) | new |
| `chili` | `#C22E1B` | Main action button, "to buy", low levels, destructive text | keep |
| `chili100` | `#FBE4DF` | "To buy" tag background | new |
| `leaf` | `#2E7A4B` | "All at home", ticks, plenty levels | new |
| `leaf100` | `#E2F1E6` | "At home" tag background (leaf on it 4.9:1) | new |
| `line` | `#EFE3D6` | Hairlines (0.5 pt), field outlines, empty bar tracks | keep |
| `edge` | `#DCC4AB` | Tick rings, sheet grabber | keep |

Today wash: `linear-gradient(#FFE9B5 0, #FFF3D8 300pt, #FFFAF2 560pt)`. Used on Today, Enjoy and behind sheets opened from Today.

Leaf green is the only new hue. It is needed because "at home" is the app's unique promise and currently has no
positive colour (it reuses mango or ink). Keep it to tags, ticks and level bars.

### 1.2 Type scale (Gabarito; allow Dynamic Type up to `maxFontSizeMultiplier` 2.0 for body, 1.4 for titles)
| Style | Size / line | Weight | Tracking | Use |
|---|---|---|---|---|
| Large title | 34 / 40 | 700 | -0.8 | Tab titles, Today question |
| Title 1 | 28 / 32 | 700 | -0.6 | Dish names on Today and Dish, sheet titles |
| Title 2 | 22 / 26 | 700 | -0.3 | Section headers |
| Headline | 17 / 22 | 600 | 0 | Row names, card titles |
| Body | 17 / 24 | 400 | 0 | Paragraphs (cooking steps 19 / 27) |
| Callout | 15 / 20 | 500 | 0 | Meta lines ("Pakistani · 40 min · 610 kcal") |
| Footnote | 13 / 18 | 500 | 0 | Hints, timestamps (ink2) |
| Tag | 13 / 26 pill | 600 | 0 | Status tags |
| Tab label | 10.5 | 600 | 0 | Tab bar |

Drop 37, 31, 30 and 46 pt one-offs; use the scale. Meta separators are " · " not commas.

### 1.3 Spacing (4-pt grid)
`4, 8, 12, 16, 20, 24, 32, 40`. Screen margin **20**. Gap between sections **24** (header to content 10).
Gap inside cards **12 to 16**. Row min height **60** (52 for settings rows). Card grid gap **12**.

### 1.4 Radii
`pill 999` (buttons, chips, segments, tags) · `24` cards · `20` list groups · `16` notes and big fields ·
`14` search field · `28` sheet top corners · circles for all photos and food drawings.

### 1.5 Elevation
- `sh1` (cards, rows, round buttons): `0 1 2 rgba(42,21,16,.06), 0 4 14 rgba(42,21,16,.06)`.
- `shPhoto` (big dish photos only): `0 26 40 -14 rgba(42,21,16,.42), 0 6 12 -4 rgba(42,21,16,.18)`.
- No borders on cards; hairlines only between rows inside a group.

### 1.6 Components
| Component | Spec |
|---|---|
| **Primary button** (`BigButton tone=main`) | 56 pt high, pill, chili, white 18/700, soft chili shadow. One per screen. Press: scale 0.97 + light haptic. |
| **Dark button** (`tone=dark`) | Same shape, ink. For "Eat a serving", "Done", "I'm home, put N away". |
| **Text action** | 15/600 chili, 44 pt hit area. "See all", "Undo", "Add both to Shop". |
| **Round button** | 44 pt (56 pt next to a primary), white, `sh1`. Glass variant over photos: white 82 % + blur. |
| **Segmented control** | White pill track with 1 pt `line` inset, 3 pt padding, segments 36 pt, selected = ink fill, white text. Selection haptic. Replaces the time `Chip`s and the Shop tabs. |
| **Chip** | 36 pt (32 compact), white with `line` inset, 15/600. Selected = ink. Optional 18 pt icon or 28 pt food drawing. |
| **Tag** | 26 pt pill, 13/600 with 14 pt icon. `ok` leaf/leaf100, `low` #7A4A00/mango100, `buy` chili/chili100, `ink` white on ink. |
| **Card** | White, radius 24, `sh1`, padding 14 to 16. **One card style everywhere** (drop the 3 rotating `LOOKS` in `DishCard`). |
| **List group** | White, radius 20, rows 60 pt, 0.5 pt `line` separators, 40 pt food circle left. |
| **Level bar** | 6 pt, radius 3, track `line`, fill mango (normal), chili (low), leaf (plenty). Always next to a word. |
| **Stepper** | `soft` pill track, 32 pt white circular − / + buttons, value 17/600 between. |
| **Sheet** | Native form sheet, radius 28, 36 x 5 grabber, detents medium/large, dim 38 % ink. Drag down to close. |
| **Dish photo** | Circle, `shPhoto`. Sizes: 292 (Today), 250 (Dish), 168 (Enjoy), 120 (Cook card), 96 (Cook again), 64 (cuisine), 40 to 44 (rows). Serve a 2x thumbnail per size class (see `PLAN.md` "small thumbnails"). |
| **Tab bar** | 83 pt incl. home indicator, canvas 88 % + blur, 0.5 pt top hairline, active ink with heavier stroke, inactive ink3. |

### 1.7 Motion and haptics
- Durations: 180 ms (press, toggle), 250 ms (tag/row change), native for push and sheets. Easing: iOS default spring.
- Images: `transition={0}` for bundled photos. No fade.
- Carousel: paging with 30 pt side inset so the next dish peeks; dots animate width 6 to 18.
- Haptics: `selection` on segments, chips, steppers, carousel page change; `light` impact on primary buttons, shop ticks,
  Next step; `success` on "put away", rating "Loved it", timer done; `warning` on Clear a pot.
- Respect `useReducedMotion()`: no spin (`Turning`), no ZoomIn, cross-fade instead of slides.

### 1.8 Accessibility
- Hit areas 44 pt minimum; primary 56.
- Dynamic Type: remove the global 1.3 cap; rows grow in height; carousel name wraps to 2 lines at XL sizes.
- Colour is never the only signal: tags and bars always carry a word.
- VoiceOver: dish slide reads "Tarka daal, Pakistani, 30 minutes, 480 kcal, all at home. Double tap to open."
  Shop row reads "Tomatoes, 4, for karahi, none at home. Not in basket." with `accessibilityState.checked`.
- Timer and kcal totals as polite live regions (already done, keep).

---

## 2. Screen by screen

### 2.1 Today (frames 1 and 2) — `app/(tabs)/index.tsx`
Job: pick what to eat now.

| # | Change | Tag | Effort |
|---|---|---|---|
| 1 | Layout top to bottom: status, 44 pt row (day part 15/500 ink2 + 40 pt ink avatar), Large title, segmented control (20 min / 45 min / Any time), carousel (photo 292, 30 pt side inset), dots, primary row (Cook this + 56 pt heart), one footnote line. | MUST | M |
| 2 | Background: cream with mango wash gradient instead of solid mango hero (`styles.hero`, `styles.above`). Pull-to-refresh area shows the wash top colour `#FFE9B5`. | MUST | S |
| 3 | Status as a tag on the photo, overlapping its bottom edge by 15 pt: "All at home" (leaf), "Buy 1 thing" (mango), "Buy 2 things" (chili). Replaces the `buyLine` subtitle in the button. | MUST | S |
| 4 | Remove: "1 of 12" + arrow button (`styles.swap`), `WishField` (AI lives in Cook), "What you ate" heading, bars, protein sentence, meal list. | MUST | S |
| 5 | Keep one footnote: "1,240 of 2,100 kcal today · Add what you ate" (opens the Eat sheet). If no target: "Add what you ate". | MUST | S |
| 6 | 3 to 5 dishes; first needs nothing bought. Dots under the carousel, no counter. | MUST | S (logic in `menuFor`) |
| 7 | Heart button next to "Cook this" saves the current dish (favourite). Filled chili when saved, `success` haptic. | MUST | S |
| 8 | **Leftover:** a pot with servings left becomes slide 1. Ink "In your fridge" tag top-left of photo, mango tag "2 servings · eat by Thursday" (chili "Eat it today" / "Better not eat it" when due or past). Name stays the dish name; meta "Ready in 3 min · 610 kcal a serving". Primary turns ink "Eat a serving" (or "Clear it" when past). "···" round button opens a sheet: Eat 2, Clear it. Footnote: food-safety hint. Removes `PotCard` blocks above the time buttons. | MUST | M |
| 9 | Loading: grey `soft` circle 292 + two `line` bars (skeleton) instead of the blank mango block. Empty for a time: "Nothing this quick at home" + button "Show 45 min". Error: menu works offline, so only a toast "Showing your last pantry". | SHOULD | S |
| 10 | "Use it up" tag on a slide ("Uses your spinach") when an ingredient has 1 to 2 days left. | SHOULD | M |

Move: nutrition and meal log to Me (frame 11). AI wish to Cook. Pots into the carousel.

### 2.2 Cook (frame 3) — `app/(tabs)/recipes.tsx`, `components/dish-card.tsx`
Job: browse when the Today menu is not enough.

| # | Change | Tag | Effort |
|---|---|---|---|
| 1 | Large title "Cook" + favourites heart button (opens "Saved" list). Search field 44 pt under the title. | MUST | S |
| 2 | Cuisine strip: 64 pt photo circles, labels 13 pt; first item "For you" (ink circle, mango sparkle). Keep. | keep | – |
| 3 | Filter chips row: "With what I have" (default on, house icon), "Under 30 min", "Vegetarian", "Halal". Replaces the "With what I have" heading and makes diet visible. | SHOULD | S |
| 4 | New "Cook again" row: 96 pt photos with names, favourites + "Loved it" dishes, newest first. Hidden when empty. | MUST | S |
| 5 | One card style: white card radius 24, 2-column grid, 120 pt photo centred, name 17/600, meta 13, status tag, small heart top-right. Remove `LOOKS` rotation and the off-card cropped plate. | SHOULD | S |
| 6 | Remove the floating "Make me something" button. Put an ink "Ask the chef" card after the 4th dish (text field: "Something spicy with the chicken I have…") and keep "For you" in the strip. No automatic AI call on first visit. | SHOULD | S |
| 7 | AI results stream in as cards (2 skeleton cards while waiting) instead of the full-screen loader in `ideas.tsx`. | SHOULD | M |

### 2.3 Dish detail (frame 4) — `app/dish/[id].tsx`
Job: decide and start.

| # | Change | Tag | Effort |
|---|---|---|---|
| 1 | Hero: mango sun (large circle, only its lower arc visible) behind a 250 pt centred photo; glass round buttons Back / Share / Heart at 54 pt from top. Replaces the 266 pt mango block with the cropped plate. | SHOULD | M |
| 2 | Title 1 name, then a row of white fact tags: time, kcal, protein, cuisine. Replaces `Fact` columns. | SHOULD | S |
| 3 | Card: "7 of 9 at home" + leaf bar, and the plates stepper on the right (plates change the shopping amounts). | SHOULD | S |
| 4 | "Still to buy" group first with the text action "Add both to Shop"; then "At home" group with leaf tags; "Only a little" uses the mango tag. | MUST | S |
| 5 | Sticky footer on a canvas gradient: "Start cooking" primary; under it a text link "Already made it? **I cooked this**". | MUST | S |
| 6 | Remove `bounces={false}`; photo scales 1.0 to 1.15 on overscroll. | MUST | S |
| 7 | Share: native share sheet with name, ingredients and steps as text. | SHOULD | S |
| 8 | "Missing something? Ask" becomes an inline swap under a missing ingredient ("No yoghurt? Use cream"). | LATER | M |

### 2.4 Cooking step (frame 5) — `app/cooking/[id].tsx`
Job: follow one step hands-busy.

| # | Change | Tag | Effort |
|---|---|---|---|
| 1 | Top bar: 44 pt close (X), dish name 15/500 ink2, "3/6" 17/600. Under it 6 segmented progress bars (4 pt, done ink, current mango, next line). | SHOULD | S |
| 2 | Scene: keep `Scene`, 180 pt, heat level as a chili tag on it ("High heat" with flame). | SHOULD | S |
| 3 | Step title (Title 1 26) + body 19/27, Dynamic Type up to 2x. | MUST | S |
| 4 | "For this step" as photo chips (28 pt food + name + amount). | SHOULD | S |
| 5 | Timer card: 40 pt tabular digits, hint line, 56 pt mango play button; running state shows a ring and Pause. Notification when the app is in the background (exists). | keep/SHOULD | S |
| 6 | "Ready when" as a leaf note; "Watch out" as a chili100 note, only when present. | SHOULD | S |
| 7 | Bottom: 56 pt round Back + primary "Next step". Last step: primary "I cooked this" goes to Enjoy. Swipe left/right between steps, light haptic, keep awake. | MUST (haptic) / LATER (swipe) | S |

### 2.5 After cooking (frame 6) — `app/enjoy.tsx`
Job: close the loop in one tap.

| # | Change | Tag | Effort |
|---|---|---|---|
| 1 | Wash background, 168 pt photo, "Enjoy your karahi" (Large title), footnote "Saved as dinner · 610 kcal · 38 g protein". | SHOULD | S |
| 2 | **"How was it?"**: three 84 pt cards: Loved it (heart, fills chili), It was OK, Not again (fills ink). Confirm line under them. Loved it = favourite + menu boost; Not again = hidden from menu (undo in Me > Food). `success` haptic. | MUST | S |
| 3 | One list group: Left over stepper ("2 servings", "You'll find it on Today"), "Taken from your pantry" + Undo, one row per low food with "+ Shop". Replaces three big boxes. | SHOULD | S |
| 4 | Spice explanation sentence moves to a sheet from Pantry. | SHOULD | S |
| 5 | Bottom ink "Done" returns to Today. | MUST | S |

### 2.6 What did you eat (frame 7) — `app/eat.tsx`
Job: log in seconds; priority 3, so it is a sheet.

| # | Change | Tag | Effort |
|---|---|---|---|
| 1 | Present as a native form sheet (large detent) from the Today footnote and from Me. Title 1 + 36 pt close. | MUST | M |
| 2 | Meal segmented control (Breakfast / Lunch / Dinner / Snack), pre-selected by time of day. | SHOULD | S |
| 3 | Text field 52 pt first ("2 parathas and a chai…") with mic (dictation). | SHOULD | S |
| 4 | "Already cooked" pots as rows with a 36 pt chili + button. "Same as last time?" as chips. "Or just tap" 4-column grid of 62 pt food drawings; selected = chili ring. | keep | S |
| 5 | Primary shows the running total: "Add to lunch · 290 kcal"; disabled until something is picked. Light haptic per add, success on save. | SHOULD | S |
| 6 | AI parse error: inline under the field "Could not read that. Try fewer words or tap below." | SHOULD | S |

### 2.7 Pantry (frame 8) — `app/(tabs)/pantry.tsx`
Job: see and fix what is at home.

| # | Change | Tag | Effort |
|---|---|---|---|
| 1 | Header: Large title + 44 pt ink "+" (Add many foods). Search "Find or add food" under it. | SHOULD | S |
| 2 | Replace the 4 stacked action rows with 2 compact chips: "For 2 people ▾" (planned for), "Remind me Saturdays" (bell icon). | SHOULD | S |
| 3 | "Running out" section: up to 3 white cards (56 pt food, name, red/amber status word), text action "Add 3 to Shop". | SHOULD | S |
| 4 | Shelves: 3-column grid, 76 pt food drawings, name 15/600, 6 pt level bar (mango; chili when low). Tap opens the level sheet (drag-down). | keep / SHOULD | S |
| 5 | Empty: one card "Tap what you have at home, all in one go" + primary. Error: existing "Try again" card in the new card style. Offline banner as a footnote line. | keep | S |

### 2.8 Shop, in the store (frame 9) — `app/(tabs)/grocery.tsx`
Job: buy the right things fast.

| # | Change | Tag | Effort |
|---|---|---|---|
| 1 | Header: Large title + mango "keep screen on" round toggle + Share (list as text). | SHOULD | S |
| 2 | Segmented control "To buy · 6 / At home" replaces the current tabs. | SHOULD | S |
| 3 | Add field "Add an item" with live "None at home / on your list" hints (exists). | keep | – |
| 4 | Aisles: Fruit and veg, Meat and fish, Dairy and eggs, Bakery, Dry and tins, Spices, Frozen, Drinks, Household. | SHOULD | S |
| 5 | Row 60 pt: 28 pt tick ring on the left (thumb side), 40 pt food, "Tomatoes · 4" 17/600, sub "For karahi · none at home" (red part only when none). Tick: leaf fill, light haptic, strike-through, row slides into "In your basket · N" (collapsed). | MUST (haptic) / SHOULD | S |
| 6 | Floating ink "I'm home, put 2 away" 52 pt above the tab bar when the basket is not empty; success haptic. | SHOULD | S |
| 7 | Swipe left to delete; long-press to edit amount. | LATER | S |
| 8 | Do not disable every row while one add is in flight (`busy`). | SHOULD | S |

### 2.9 Shop, "At home" (frame 10)
Job: "do I still have lemons?" in the aisle.

| # | Change | Tag | Effort |
|---|---|---|---|
| 1 | Field "Do I have…?" filters as you type; footnote "From your pantry, updated today at 11:02" (offline OK). | SHOULD | S |
| 2 | Same aisles as the list. Row: food, name, 96 pt level bar + word tag (Plenty / About half / A little / None). | SHOULD | S |
| 3 | Low foods get a "+ List" chip; foods already on the list show an outlined "On list" tag. | SHOULD | S |

### 2.10 Me (frame 11) — `app/(tabs)/profile.tsx`
Job: your day and your settings.

| # | Change | Tag | Effort |
|---|---|---|---|
| 1 | Header: 56 pt mango avatar with initial, name Title 1, footnote "Cooks for 2 · Pakistani, Italian", "Edit" text action. | SHOULD | S |
| 2 | "Your day" card: 84 pt kcal ring (mango), protein line with chili bar, today's meals as rows (38 pt photo, meal, name, kcal), soft "Add what you ate" button. This is the only nutrition block in the app. | MUST | S |
| 3 | Settings as one grouped list: "Cuisines and foods to avoid", "Body and daily target", "Reminders" (value on the right), each pushing a screen. Later rows: "Not again dishes", "Export my data", "Delete my data". | SHOULD | S |
| 4 | No target yet: the card shows "How much should I eat? Add height and weight" instead of the ring. | keep | S |
| 5 | Remove `bounces={false}`. | MUST | S |

### 2.11 Sheets everywhere — `components/mango.tsx` `Sheet`, `meal-sheet`, `kitchen-sheet`, `ask-sheet`, `pot-card`
Replace the fade `Modal` with Expo Router `presentation: 'formSheet'` (`sheetAllowedDetents`, `sheetGrabberVisible`) or
`@gorhom/bottom-sheet`. Radius 28, grabber, dim 38 %, drag to dismiss. **MUST, M.**

---

## 3. What moves where

| Element | From | To |
|---|---|---|
| Nutrition bars, ring, protein sentence | Today, Me (duplicated) | Me "Your day" card only; one footnote line on Today |
| Meal log ("What you ate") | Today | Me "Your day" card |
| "Add" (eat) | Today heading button | Today footnote link + Me card button, both open the Eat sheet |
| `WishField` (AI wish) | Today | Cook "Ask the chef" card |
| "Make me something" floating button | Cook | Removed; "Ask the chef" card + "For you" circle |
| `PotCard` leftovers | Above Today time buttons | Slide 1 of the Today carousel |
| "1 of 12" + arrow | Today | Removed (dots) |
| "I cooked this" | Twin button on Dish | Text link under Start cooking; last step of cooking |
| Favourites | – | Heart on Today, Dish, Cook cards; "Cook again" row in Cook |
| Rating | – | Enjoy "How was it?" |
| Planned-for, reminder, add-many rows | Pantry header (4 rows) | 2 chips + header "+" |
| Spice explanation | Enjoy | Info sheet in Pantry |
| Disclaimers ("estimate, not medical advice", AI notes) | Main paths | Once, in Me > Body and daily target, and at the end of AI recipes |

---

## 4. Order of work (fits the plan's week 1 and 2)
1. **Week 1 (MUST):** tokens + type scale in `mango.ts`; Today layout (2.1 #1 to #8); haptics in `Tap`; instant images; bounce;
   Dish footer + still-to-buy first; Enjoy rating; favourites heart + Cook again row; Me "Your day" card.
2. **Week 2 (SHOULD):** native sheets; one card style in Cook + Ask the chef card; Dish hero; Pantry header; Shop aisles,
   segmented control, floating put-away; Eat as a sheet with segmented meal and running total; skeletons.
3. **Later:** swipe between steps, swipe to delete, inline swaps, dark mode for cooking mode.
