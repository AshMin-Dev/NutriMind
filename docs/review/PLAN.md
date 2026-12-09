# NutriMind: review and plan (9 December 2026)

Four reviews ran side by side: speed and code, design and other apps, database and safety, photos.
The full reports are in this folder: `speed.md`, `design.md`, `backend.md`, `photos.md`.

## Already done today (branch `overnight-menu-shop`)

- **Speed:** the Today menu is about 200 times faster to work out (243 ms to 1 ms on a computer).
  Switching tabs no longer reloads from the internet, hidden screens stop drawing, photos show at once,
  and the cooking timer draws once a second.
- **Safer saving:** two quick taps never lose a meal or leftover; an early tap after opening no longer
  wipes older meals; one failed save no longer stops all later saving; AI requests give up after 45 s.
- **What I ate:** single words and every drink work (coffee, chai, water, KitKat).
- **Photos:** 10 weak photos replaced (masala omelette, aloo paratha, khichdi, green curry, chicken
  noodle soup, mac and cheese, quesadilla, shawarma, burrito, banana oats).

## Where NutriMind is already ahead

Few apps link pantry, recipes and the shopping list at all: only Paprika and paid Samsung Food do.
NutriMind shows on every dish what is at home and what to buy, and the Shop knows home stock.
The offline list, leftovers, cooking mode and the short start are at or above market level.

## Plan, in order

### 1. Feel light like KptnCook (about 3 days)
| What | Why |
|---|---|
| Today shows only: greeting, time buttons, the dish photos, "Cook this". Nutrition moves lower or to Me. | KptnCook's home is just 3 recipes. Ours has 9 blocks. |
| First dish is always one you can cook with nothing to buy. | Answers "what to eat today" at once. |
| 3 to 5 dishes a day instead of 12. | Less choice feels faster. |
| Sheets you can drag down, bounce when scrolling, small vibrations on ticks and buttons. | Feels like a real iPhone app. |
| Profile kept on the phone, so the menu shows instantly, even offline. | Start-up waits for the internet now. |
| Small thumbnails for small circles. | Phone decodes 800 px photos for 50 px circles. |
| Favourites and "Cook again", and "Loved it / Not again" after cooking. | Standard in every recipe app, and makes the menu learn. |

### 2. Safe to share with anyone (about 4 to 5 days, must happen before sharing)
| What | Why |
|---|---|
| Sign-in without password (Supabase anonymous sign-in). | Today everyone with the app shares one database. |
| Row rules (RLS): each person only sees their own rows. | Anyone can now read or wipe all data, incl. weight and age. |
| AI through a small server function with a daily limit, then a new Groq key. | The key is inside the app and can be stolen. |
| Allergies, profile, meals and leftovers saved on the server. | Lost on a new phone; lost allergies is a safety risk. |
| Database backup and the schema saved in git. | No way back if something goes wrong. |
| Privacy note and "delete my data". | Needed for the App Store. |

The migration keeps all existing data: back up, add, copy, then lock.

### 3. Family and flatmates (about 3 days)
Shared kitchen with invite link, shared pantry and list, "I'm home, put it away" as one safe step.

### 4. Quality (ongoing)
Crash reports (Sentry), tests for allergy and amount rules, separate test and real database,
15 more dishes with good free photos (nihari, yakhni pulao, chapli kebab, palak paneer, Rouladen, lasagne and more).

## Still open on photos
- White karahi: no better free photo exists; brighten the current one.
- Bratkartoffeln, lentil soup, sweet and sour chicken: the better photos show bacon, meat or pork that
  the recipe does not have, so they were not used. Our own photo would be best.
- Dal makhani: the better photo's licence is not certain, so it was not used.

## Not recommended (does not serve the three goals)
Recipe import from websites, videos, social features, micronutrients, fasting, expiry dates per item,
AI on every screen. A full meal-plan calendar is also not advised; a light "plan the next days"
using the leftovers idea would fit better.
