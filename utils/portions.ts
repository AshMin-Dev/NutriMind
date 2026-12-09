import type { Food } from '../data/foods';
import type { Plateful } from './ai';
import { nutritionOf } from './nutrition';
import { recipeAmount } from './pantry';

// What people really take: a glass, a slice, a handful.
const PORTIONS: Record<string, { amount: number; one: string; many: string }> = {
  milk: { amount: 200, one: 'glass', many: 'glasses' },
  bread: { amount: 40, one: 'slice', many: 'slices' },
  cheddar: { amount: 20, one: 'slice', many: 'slices' },
  yoghurt: { amount: 150, one: 'bowl', many: 'bowls' },
  oats: { amount: 50, one: 'bowl', many: 'bowls' },
  butter: { amount: 5, one: 'tsp', many: 'tsp' },
  honey: { amount: 7, one: 'tsp', many: 'tsp' },
  peanuts: { amount: 30, one: 'handful', many: 'handfuls' },
  cucumber: { amount: 0.25, one: 'quarter', many: 'quarters' },
  feta: { amount: 40, one: 'piece', many: 'pieces' },
  mozzarella: { amount: 60, one: 'half ball', many: 'half balls' },
};

/** Foods people eat without a recipe. */
export const SNACKS = ['eggs', 'bread', 'milk', 'banana', 'yoghurt', 'cheddar', 'oats', 'butter', 'honey', 'avocado', 'tomato', 'cucumber', 'carrot', 'peanuts', 'feta', 'mozzarella', 'cola'];

export const portionOf = (food: Food) => PORTIONS[food.id]?.amount ?? (food.unit === 'pcs' ? 1 : food.count ? food.gramsPerPiece ?? 100 : food.kind === 'spice' ? food.spoon ?? 5 : 50);

export function portionText(food: Food, amount: number) {
  const p = PORTIONS[food.id];
  if (!p) return recipeAmount(amount, food);
  const n = Math.round((amount / p.amount) * 2) / 2;
  return n < 0.5 ? recipeAmount(amount, food) : `${Math.floor(n) || ''}${n % 1 ? '½' : ''} ${n > 1 ? p.many : p.one}`;
}

/** The same food with another amount. A guess by the AI grows and shrinks with it. */
export function resize(item: Plateful, amount: number): Plateful {
  if (item.food.per100) return { ...item, amount, ...nutritionOf([{ food: item.food, amount }], 1) };
  const part = amount / item.amount;
  const of = (n: number) => Math.round(n * part);
  return { ...item, amount, kcal: of(item.kcal), protein: of(item.protein), carbs: of(item.carbs), fat: of(item.fat) };
}

export const plateful = (food: Food, amount = portionOf(food)): Plateful => ({ food, amount, ...nutritionOf([{ food, amount }], 1) });
