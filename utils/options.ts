import type { Meal, Pot, Taste } from '../context/me';
import type { Dish } from '../data/dishes';
import type { Food } from '../data/foods';
import { atHome, coverage, type Idea } from './ai';
import { plateCost } from './budget';
import { fits, missingFor } from './dishes';
import type { Kitchen, PantryEntry } from './pantry';
import type { Profile } from './nutrition';

/** One thing to eat, ready for a card: a dish with a recipe, or an idea whose recipe the AI still writes. */
export type Option = {
  id: string;
  name: string;
  cuisine: string;
  minutes: number;
  image?: number | string;
  credit?: string;
  foods: Food[];
  kcal?: number;
  protein?: number;
  have: number;
  all: number;
  missing: Food[];
  idea?: Idea;
  /** One sentence about the taste, for dishes we know. */
  line?: string;
  /** About the cost of one plate in euros, for dishes with amounts. */
  cost?: number;
  /** Already cooked: plates of it wait in the fridge. */
  pot?: Pot;
};

/** Leftovers sit on the table first: they are ready in 3 minutes and must be eaten before they spoil. */
export const potOption = (pot: Pot, cuisine: string): Option => ({
  id: `pot-${pot.id}`, name: pot.name, cuisine, minutes: 3, image: pot.image, foods: pot.foods, kcal: pot.kcal, protein: pot.protein,
  have: pot.foods.length, all: pot.foods.length, missing: [], pot,
});

export const mainFoods = (dish: Dish) => dish.ingredients.map((i) => i.food).filter((f) => f.kind !== 'spice').slice(0, 6);

export const dishOption = (d: Dish, plates: number, entries: PantryEntry[]): Option => ({
  id: d.id, name: d.name, cuisine: d.cuisine, minutes: d.minutes, image: d.image, credit: d.credit, foods: mainFoods(d), kcal: d.kcal, protein: d.protein, line: d.line, cost: plateCost(d.ingredients),
  ...coverage(d, plates, entries), missing: missingFor(d, plates, entries).map((n) => n.food),
});

export const ideaOption = (idea: Idea, entries: PantryEntry[]): Option => ({
  id: idea.id, name: idea.name, cuisine: idea.cuisine, minutes: idea.minutes, foods: idea.foods, idea,
  have: atHome(idea.foods, entries), all: idea.foods.length, missing: idea.foods.filter((f) => !entries.some((e) => e.amount > 0 && e.food.name === f.name)),
});

/** An idea as a card. When we already have this dish, its finished recipe is used. */
export function bestOption(idea: Idea, dishes: Dish[], avoid: Profile['avoid'], plates: number, entries: PantryEntry[]): Option {
  const own = dishes.find((d) => fits(d, avoid) && (d.id === idea.id || d.name.toLowerCase() === idea.name.toLowerCase()));
  return own ? dishOption(own, plates, entries) : ideaOption(idea, entries);
}

/** Ideas that are still new: not something the user avoids, and not a dish we already have. */
export const freshIdeas = (ideas: Idea[], dishes: Dish[], profile: Profile) =>
  ideas.filter((i) => !i.contains.some((c) => profile.avoid.includes(c)) && !dishes.some((d) => d.id === i.id || d.name.toLowerCase() === i.name.toLowerCase()));

/** The same number for one dish on one day, so the menu changes daily but not while you look at it. */
function dice(text: string) {
  let hash = 7;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) % 9973;
  return hash / 9973;
}

type Wanted = {
  dishes: Dish[]; ideas: Idea[]; profile: Profile; entries: PantryEntry[]; kitchen: Kitchen;
  minutes: number; breakfast: boolean; now: Date; meals: Meal[]; pots: Pot[]; needsProtein: boolean; taste?: Taste;
};

/** What to eat today: little shopping, food from home first, but never the same thing again and again. */
/** A few good dishes are easier to choose from than many. The Cook tab has the rest. */
export const MENU_SIZE = 5;

export function menuFor({ dishes, ideas, profile, entries, kitchen, minutes, breakfast, now, meals, pots, needsProtein, taste }: Wanted): Option[] {
  const days = (at: string) => (now.getTime() - Date.parse(at)) / 86_400_000;
  const recent = new Set([...meals.filter((m) => days(m.at) < 4).map((m) => m.dishId), ...pots.filter((p) => p.left > 0).map((p) => p.dishId)]);
  const options = [
    ...dishes.filter((d) => d.when.includes(breakfast ? 'breakfast' : 'main') && fits(d, profile.avoid)).map((d) => dishOption(d, kitchen.people, entries)),
    ...(breakfast ? [] : freshIdeas(ideas, dishes, profile).map((i) => ideaOption(i, entries))),
  ].filter((o) => o.minutes <= minutes && !recent.has(o.id) && !taste?.never.includes(o.id));

  const day = now.toDateString();
  const score = (o: Option) => Math.min(o.missing.length, 6) - (profile.home.includes(o.cuisine) ? 1.5 : 0) - (o.image ? 10 : 0) - (needsProtein && (o.protein ?? 0) >= 30 ? 1 : 0) - (taste?.loved.includes(o.id) ? 2 : 0) + dice(o.id + day) * 3;
  const left = options.map((o) => ({ o, score: score(o) })).sort((a, b) => a.score - b.score).map((x) => x.o);
  // Our photo dishes come first on the table. Among them, one that works with what is at home leads,
  // so the answer to "what can I eat now" comes first.
  const photos = left.some((o) => o.image);
  const ready = left.findIndex((o) => !o.missing.length && !o.idea && (!photos || o.image));
  if (ready > 0) left.unshift(...left.splice(ready, 1));

  // Two dishes from the same kitchen in a row are enough.
  const menu: Option[] = left.length ? [left.shift()!] : [];
  while (left.length && menu.length < MENU_SIZE) {
    const last = menu.slice(-2);
    const other = last.length === 2 && last[0].cuisine === last[1].cuisine ? left.findIndex((o) => o.cuisine !== last[0].cuisine) : 0;
    menu.push(...left.splice(Math.max(0, other), 1));
  }
  return menu;
}

export const buyLine = (o: Option) =>
  !o.missing.length ? (o.idea ? 'You have the main foods' : 'You have everything')
    : o.missing.length > 2 ? `${o.missing.length} things to buy` : `Buy ${o.missing.map((f) => f.name.toLowerCase()).join(' and ')}`;

/** Opens the recipe, or the page where the AI writes it first. */
export const linkTo = (o: Option) => (o.idea
  ? { pathname: '/writing' as const, params: { id: o.id, name: o.name, cuisine: o.cuisine, foods: o.foods.map((f) => f.name).join('|'), image: '', credit: '' } }
  : { pathname: '/dish/[id]' as const, params: { id: o.id } });
