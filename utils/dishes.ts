import type { Avoid, Dish, Step } from '../data/dishes';
import type { Food } from '../data/foods';
import { nutritionOf } from './nutrition';
import { findFood, packsFor, type PantryEntry } from './pantry';

export type MealName = 'Breakfast' | 'Lunch' | 'Dinner';

export function mealAt(date: Date): MealName {
  const hour = date.getHours();
  return hour >= 4 && hour < 11 ? 'Breakfast' : hour >= 11 && hour < 16 ? 'Lunch' : 'Dinner';
}

export type Need = {
  food: Food;
  amount: number;
  have: number;
  /**
   * other: it is at home, but saved in a unit we cannot compare, like 2 pieces of chicken.
   * assumed: a spice or basic the user never added. Most kitchens have it, so it is not shopping.
   */
  state: 'home' | 'other' | 'assumed' | 'short';
};

export function needsFor(dish: Dish, plates: number, entries: PantryEntry[]): Need[] {
  return dish.ingredients.map(({ food, amount }) => {
    const total = food.id === 'eggs' ? Math.ceil(amount * plates) : amount * plates;
    const entry = entries.find((e) => e.key === food.id);
    const have = entry?.amount ?? 0;
    if (!entry && food.kind === 'spice') return { food, amount: total, have, state: 'assumed' };
    if (have >= total) return { food, amount: total, have, state: 'home' };
    const other = entries.some((e) => e.key !== food.id && e.amount > 0 && findFood(e.food.name)?.id === food.id);
    return { food, amount: total, have, state: other ? 'other' : 'short' };
  });
}

/** Foods that go in now, or, when nothing goes in yet, the foods the text talks about ("Chop the tomato"). */
export function foodsIn(step: Step, dish: Dish): string[] {
  if (step.uses.length) return step.uses;
  const single = (word: string) => word.replace(/oes$/, 'o').replace(/s$/, '');
  const words = step.text.toLowerCase().split(/[^a-zà-ÿ]+/).map(single);
  const talksOf = (food: Food) => words.includes(single(food.name.toLowerCase().split(' ').pop() ?? ''));
  return dish.ingredients.map((i) => i.food).filter((f) => f.kind !== 'spice' && talksOf(f)).map((f) => f.id);
}

/**
 * The AI sometimes writes a whole pot and calls it one plate. Nobody eats 1,900 kcal of karahi,
 * so such a recipe is divided until a plate is a plate. Pantry and nutrition are right again.
 */
export function onePlate(dish: Dish): Dish {
  if (!dish.ai || dish.kcal <= 1150) return dish;
  const people = Math.max(2, Math.round(dish.kcal / 700));
  const ingredients = dish.ingredients.map((i) => ({ ...i, amount: i.amount / people }));
  const known = ingredients.every((i) => i.food.per100 || i.food.kind === 'spice');
  const part = (n: number) => Math.round(n / people);
  return { ...dish, ingredients, ...(known ? nutritionOf(ingredients) : { kcal: part(dish.kcal), protein: part(dish.protein), carbs: part(dish.carbs), fat: part(dish.fat) }) };
}

export const missingFor = (dish: Dish, plates: number, entries: PantryEntry[]) =>
  needsFor(dish, plates, entries).filter((n) => n.state === 'short');

export const toBuy = (missing: Need[]) => missing.map((n) => ({ food: n.food, amount: packsFor(n.food, n.amount - n.have) }));

export const fits = (dish: Dish, avoid: Avoid[]) => !dish.contains.some((c) => avoid.includes(c));

export function searchDishes(dishes: Dish[], query: string): Dish[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return dishes.filter((d) => {
    const text = [d.name, d.cuisine, ...d.aliases, ...d.ingredients.map((i) => i.food.name)].join(' ').toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

/** Least shopping first, then the dish that takes the most time you have. Food from home may need two things more. */
export function rankDishes(dishes: Dish[], plates: number, entries: PantryEntry[], home: string[] = []): { dish: Dish; missing: Need[] }[] {
  const score = (d: { dish: Dish; missing: Need[] }) => d.missing.length - (home.includes(d.dish.cuisine) ? 2 : 0);
  return dishes
    .map((dish) => ({ dish, missing: missingFor(dish, plates, entries) }))
    .sort((a, b) => score(a) - score(b) || b.dish.minutes - a.dish.minutes);
}

export function buyText(missing: Need[]): string {
  if (!missing.length) return 'Nothing';
  return missing.length > 2 ? `${missing.length} things` : missing.map((m) => m.food.name.toLowerCase()).join(', ');
}
