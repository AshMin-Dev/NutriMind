# NutriMind QA test report

Date: 2026-12-09. Tester: QA agent (Claude).
Build: the current uncommitted working tree of `D:\NutriMind` (copied into a test worktree; my worktree's commit ea0cc29 is older and lacks most screens).
Setup: Expo web on port 8091, fake Supabase on 127.0.0.1:8201, real Groq AI (used about 6 times).
Viewports: iPhone 390x844 and iPhone SE 375x667.
Persona: lives in Germany, cooks Pakistani and German food, avoids pork and alcohol. First tested as 1 person, then as a family of 4.

What I tested end to end: welcome (cuisines, country, foods to avoid) and the first pantry fill; Today (time buttons, swipe or next, Cook this, the wish field "something spicy with chicken", the "Almost gone" sheet, the leftovers card, What you ate); Cook (cuisine chips, search, With what I have, Make me something with 3 AI ideas); the dish page (plates + and -, Add to Shop, Ask "I have no cream"); cooking mode (timer, steps, finish); After cooking (I eat, Others eat, Undo); What did you eat ("coffee", "2 parathas and chai", tapping foods, from home vs not from home, removing a meal); Pantry (own food "Ghee", spice levels, amounts, running out, Add many); Shop (typed items, ticking, putting items away with no internet via /off then /on, the At home tab, removing an item); Me (edit profile, goal, kitchen size of 4, reminder).

I checked every data change in `/dump`. The browser console showed no errors other than the requests I made fail on purpose while offline.

**Overall:** the core loop works and the data stays right. Pantry deductions after cooking, Undo, restoring food when a meal is removed, offline put-away with a later sync, merging rows ("Eier" to Eggs, "Tomatenmark" to Tomato paste, 1 L + 250 ml milk) and scaling for 4 people all gave correct numbers in the database. Most problems are about honesty ("You have everything" when you don't) and missing feedback.

---

## Bugs

| # | Sev | Screen | Steps to reproduce | Expected | Actual | Likely file |
|---|---|---|---|---|---|---|
| 1 | **Major** | Dish page / Shop | Have no olive oil and no chilli flakes in the pantry. Open *Spaghetti aglio e olio* (also seen with Chicken Chili: paprika; Chicken karahi: ground coriander) | Spices and basics you don't have show up under "Still to buy" and go to Shop | Only fresh and main foods are listed. Olive oil, chilli flakes, paprika and ground coriander are never flagged, so the shopping list is incomplete. The Ask sheet even suggests "No paprika powder?", so the app does know. | `app/dish/[id].tsx`, `utils/ai.ts` (`needsFor` / `coverage`), state `assumed` |
| 2 | **Major** | Make me something → ideas | 4 people, 500 g chicken, no coriander. Pick Chicken + Potatoes + Tomatoes and tap "Show me 3 Pakistani ideas" | The cards show the same stock check as the dish page | Every card says **"You have everything"**. Opening Chicken Karahi then says "Still to buy: Chicken, Tomatoes, Garlic, Fresh coriander". The With-what-I-have AI cards ("You have the main foods") have the same problem. | `app/make.tsx`, `app/ideas.tsx`, `utils/ai.ts` (`atHome` only checks the name and amount > 0, not plates or amount) |
| 3 | **Major (web)** | Pantry food sheet, dish page | Pantry → tap Mango pickle → Remove. Or a dish page → "Remove this recipe" | A confirm dialog, then the item is removed | Nothing happens. `Alert.alert` with buttons does nothing in react-native-web, so removing is impossible on web. | `app/(tabs)/pantry.tsx:205`, `app/dish/[id].tsx:65` |
| 4 | **Major (web)** | Every error path | Go offline (`/off`), tick a *new* food (Quark) and tap "I'm home, put away". Also: turn on "Remind me before food runs out" | A visible error or explanation | Silent: nothing happens and no message appears. All `Alert.alert` errors are invisible on web (offline add, AI errors on Make, reminder permission). | `context/pantry.tsx` (`textOf` alerts), `app/make.tsx:43,65`, `components/low-food.tsx` `useReminder` |
| 5 | **Major** | Shop, offline | Offline, with one new food (not yet in the pantry) among the ticked items, tap "I'm home, put N in my pantry" | Known foods go in now and the new one waits in the outbox | The whole put-away fails because the insert of the new food needs internet. Ticked eggs, onions and chicken stay in the basket. It only worked after I unticked Quark. | `context/pantry.tsx` `addFoods` / `putAway` |
| 6 | Minor | iPhone SE 375x667, Today | Open Today | "Cook this" is fully visible above the tab bar | The primary button is cut by the tab bar. Its subtitle ("Buy cheddar") is hidden until you scroll. | `app/(tabs)/index.tsx` (hero height) |
| 7 | Minor | Ask sheet | Dish at 4 plates → Ask "I have no cream" | The answer refers to the plates actually set | "No changes are required **for one plate**". Plates are never passed to the prompt. Confusing when cooking for 4. | `utils/ai.ts` `askAboutRecipe`, `utils/prompts.ts` (questionPrompt) |
| 8 | Minor | Dish page | Chicken Chili at 4 plates | Quantities in the step text scale | The ingredient list scales, but AI step text still says "Add 100 ml water" (written for 1 plate) | AI step text / `utils/prompts.ts` |
| 9 | Minor | Dish page | Chicken Chili: tomatoes show 1¼ at 1 plate, 2½ at 2, **4¾** at 4 | 1¼ x 4 = 5 | Rounding to quarters at every step makes the numbers look wrong | `utils/pantry.ts` `recipeAmount` / `quarters` |
| 10 | Minor | Cook → With what I have | Turn on "With what I have" and search "daal" (4 people) | "Nothing you can make right now" or similar | "We don't have that yet, but the chef has ideas", which is false (Daal chawal exists, you just lack ingredients) | `app/(tabs)/recipes.tsx` |
| 11 | Minor | Welcome / Pantry Add many | Choose "never eat Pork" → Add many foods | Pork and Sausages hidden | Pork and Sausages still offered in the stock grid | `app/stock.tsx` (no avoid filter) |
| 12 | Minor | After cooking (Enjoy) | Cook Chicken Chili without paprika at home | Only spices the user has are offered | "Count your spices too? **Paprika powder.** We add each as full". It offers to add a spice the user does not have as *full*. | `app/enjoy.tsx`, `context/me.tsx` (`untracked` = assumed) |
| 13 | Minor | Wish field results | Type "something spicy with chicken" | Home cuisines first (Pakistani, German). The built-in Chicken karahi should appear. | AI returned Indian, Mexican, Chinese and Italian dishes. Built-in Chicken karahi is not listed. | `app/ideas.tsx`, `utils/ai.ts` `findIdeas` |
| 14 | Minor | Eat screen | Tap Eggs, then tap the grid again quickly | Taps land where you aim | Each tap adds a row to the yellow card above, so the grid jumps down about 60 px and the next tap hits a different food | `app/eat.tsx` |
| 15 | Minor | Eat screen | Type "2 parathas and chai", choose "From my kitchen" | Flour, ghee or oil and milk come out of the pantry, or the app says it can't | Nothing is taken and there is no hint. Only foods that map 1:1 (eggs, milk) are deducted. Also 2 parathas = "about 300 kcal", which is low (usually 450 to 600). | `app/eat.tsx`, `utils/ai.ts` `readEaten` |
| 16 | Minor | Pantry food sheet | Potatoes (counted "about 8") → tap "−" at home | Takes off about 1 potato | Takes off 250 g (about 2 potatoes). The step is too big for counted foods. | `app/(tabs)/pantry.tsx`, `data/foods.ts` step |
| 17 | Minor | Pantry spice sheet | Tap Turmeric → choose "Full" | The sheet closes, or there is a Done button | The sheet stays open. The only exits are Remove, Put on my list or tapping the dark backdrop. | `app/(tabs)/pantry.tsx` |
| 18 | Minor | Leftovers card / Shop remove / Enjoy Undo | Tap "I ate one", remove an item from Shop, or Undo cooking | A short toast ("Logged, Undo") | Things disappear silently. Undo jumps to Today without saying the pantry was restored. | `components/pot-card.tsx`, `app/(tabs)/grocery.tsx`, `app/enjoy.tsx` |
| 19 | Minor | Cook tab | After onboarding (`router.replace('/recipes')`) | One Cook screen | Two "Search dishes" inputs are in the DOM, so a second Cook screen stays mounted (a hidden copy) | `app/stock.tsx` `leave()`, `app/_layout.tsx` |
| 20 | Minor | Shop vs Pantry | Cold drink | The same group everywhere | Shows under "Treats" in Pantry but under "Cupboard" in Shop → At home | `app/(tabs)/grocery.tsx` grouping |
| 21 | Minor (a11y) | Welcome, Stock, Make, Edit profile choices | Screen reader / accessibility tree | Buttons have names and selected state | Cuisine circles, food circles and Choices buttons have no accessible name and no exposed selected state. Closed sheets ("Your kitchen", "Almost gone") stay in the accessibility tree on web. | `components/mango.tsx` `Choices`, `Tap`, `app/welcome.tsx`, `app/make.tsx` |
| 22 | Minor | Me | Toggle "Remind me before food runs out" on web | A note that reminders only work in the phone app | The switch silently stays off. Reminder time and shopping days can't be reached on web at all. | `app/(tabs)/profile.tsx`, `utils/notify.ts` |
| 23 | Minor | Me → server | Edit profile, set sex and activity | Saved with the profile | Only name, age, height, weight and goal reach `health_profile`. Sex, activity, avoid, kitchen, meals and leftovers live only on the phone, so a reinstall loses them. | `context/me.tsx` |

Not bugs, but noted: dish photos in web dev take more than 5 s to appear and show as blank cream circles (bundled on native, so probably fine). AI idea photos come from Wikimedia at 960 px and fade in slowly. When the browser pane was hidden, sheets stayed half-open because fade animations paused. That came from my test setup, not the app.

---

## UX suggestions per screen (ranked, most valuable first)

### 1. Dish page and stock check (biggest trust issue)
1. Treat spices and basics like other ingredients: show "To buy" for any spice not at home (bug 1). A shopping list that misses olive oil defeats priority 2 ("home stock in the shop").
2. Use the same `needsFor` check on every card (Today, Cook, Ideas, Make) so "You have everything" means the same thing everywhere (bug 2).
3. Before "I cooked this", when things are missing, show a soft warning: "You were short of garlic and parsley. Cook anyway?"
4. The two coloured bars on cards (dark vs red) have no legend. Replace them with a short text ("3 of 5 at home") or a check icon.

### 2. Today
1. On small phones, shrink the hero photo so "Cook this" and its subtitle sit above the tab bar (bug 6).
2. The "Almost gone" sheet pops up on the very first visit, right after onboarding. That is too early: the user just filled the pantry. Wait until after the first cook or the next day.
3. The leftovers card is great. Add "Throw away" to the quick button row; today it's only in the sheet ("It's all gone").
4. "What you ate": the protein bar is red at 88%, which reads as a warning. Use a calm colour and turn green when the goal is reached.
5. The wish field ("Or tell the chef") and Cook's search do similar things. Consider one entry point.

### 3. Eat ("What did you eat?")
1. Add quick taps for common Pakistani and German items: chai, roti/chapati, paratha, coffee, Brötchen, Quark.
2. Let the user edit one item of a logged meal (change paratha 2 → 1). Today the only option is to remove the whole meal.
3. Keep the tap grid in place. Show the picked list in a bottom sheet or summary bar so the grid doesn't jump (bug 14).
4. Show the "From my kitchen" result: "We took 1 egg from your pantry."

### 4. Pantry
1. Let users type an amount ("2 kg", "8 pieces") in add-food and in the food sheet. +/- in steps of 50 g or 250 g is slow for 2 kg of chicken.
2. Use a 1-piece step for counted foods (potatoes, onions, tomatoes) (bug 16).
3. Add common South Asian staples to the food list: ghee, green chillies, cardamom, cloves, cumin seeds, ajwain, basmati as its own item, atta. Also German staples: Quark, Schmand, Speck (or hide Speck when pork is avoided).
4. "Add many foods at once" greys out foods already at home, so you can't top them up there. Allow tapping to add another pack.
5. Spice sheet: close it after a level is chosen, or add Done (bug 17).
6. "Running out first: Tomatoes – Today" is unclear. Say "Runs out today".
7. Weekly defaults for 4 people (for example 800 g cheddar a week) are Western-leaning. Base the defaults on the chosen home cuisine.

### 5. Shop
1. Works well: typed amounts ("2 kg onions", "Eier 10"), ticking, the basket, offline ticks and sync.
2. Let put-away work offline for new foods too (bug 5). When some items fail, say which ones.
3. Add an Undo toast when an item is removed.
4. After "I'm home, put away", confirm briefly: "4 foods are now in your pantry."

### 6. Cook tab
1. "Mostly German +1" is cryptic. Write "German and Pakistani".
2. "For you" uses the same schnitzel photo as "German". Give it its own icon.
3. The feed shows all ~90 dishes in one scroll, including cuisines the user didn't pick (American, Thai…). Show home cuisines first and the rest behind "More cuisines".
4. "With what I have" stays on when you switch cuisine. On Pakistani it then quietly triggers an AI call. Show a chip so users know the filter is active.

### 7. Welcome / onboarding
1. Ask "How many people do you cook for?" during onboarding. Family users only find it in Me → Your kitchen, so all first amounts are for 1 person.
2. Add a "Halal" option next to Pork and Alcohol (it also covers non-halal meat and gelatine).
3. After the pantry step the user lands on **Cook**, not Today. Land on Today so the main loop starts there.
4. "Middle East…" is truncated in the cuisine grid. Use 2 lines.

### 8. After cooking (Enjoy)
1. Under "Used from your pantry", show food names, not only icons and numbers ("1" could be an onion or a lemon).
2. Allow ½ portions for "I eat".
3. Only ask "Count your spices too?" about spices the user confirms they have.

### 9. Me
1. On web, hide the reminder switch or explain that reminders are phone-only.
2. Activity factor 1.35 for "Mostly sitting" is higher than the common 1.2, so calorie targets may run about 10% high. Worth checking.
3. Save sex, activity and avoided foods to the server too (bug 23).

### What to remove or simplify
- The dark/red progress bars on cards (replace them with text, see 1.4).
- The second Cook screen instance (bug 19).
- Duplicate dish names ("Rajma" from AI vs "Rajma chawal" built-in; "Chicken Curry" AI vs "Chicken curry with rice"). Reuse the built-in dish when the AI suggests one with the same name, as already happens for karahi.
