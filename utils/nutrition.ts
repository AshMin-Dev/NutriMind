import type { Avoid } from '../data/dishes';
import type { Food } from '../data/foods';

export type Goal = 'lose' | 'keep' | 'gain';
export type Sex = 'Male' | 'Female';

export type Profile = {
  name: string;
  age: number | null;
  /** cm */
  height: number | null;
  /** kg */
  weight: number | null;
  goal: Goal;
  sex: Sex | null;
  /** 0 mostly sitting, 1 on my feet, 2 very active */
  activity: number;
  avoid: Avoid[];
  /** Cuisines that feel like home. Empty means a bit of everything. */
  home: string[];
  /** Where the user lives and shops. */
  country: string;
  /** False until the user has answered the first questions. */
  started: boolean;
  /** Tell me when food runs low. */
  remind: boolean;
  /** The hour of the reminder, chosen by the user. */
  remindAt: number;
  /** Days they usually shop, 0 is Sunday. Empty means any day. */
  shopDays: number[];
};

export const EMPTY_PROFILE: Profile = { name: '', age: null, height: null, weight: null, goal: 'keep', sex: null, activity: 0, avoid: [], home: [], country: '', started: false, remind: false, remindAt: 18, shopDays: [] };

export const GOALS: { value: Goal; label: string }[] = [
  { value: 'lose', label: 'Lose weight' },
  { value: 'keep', label: 'Keep my weight' },
  { value: 'gain', label: 'Gain weight' },
];
export const ACTIVITY = ['Mostly sitting', 'On my feet', 'Very active'];
export const LIMITS = { age: [14, 100], height: [120, 220], weight: [35, 250] } as const;

export type Targets = { kcal: number; protein: number; carbs: number; fat: number };

/** Daily needs (Mifflin-St Jeor). Null until age, height and weight are known. */
export function targetsFor(p: Profile): Targets | null {
  if (!p.age || !p.height || !p.weight) return null;
  // Without a sex we use the middle of the two formulas.
  const base = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'Male' ? 5 : p.sex === 'Female' ? -161 : -78);
  const change = p.goal === 'gain' ? 300 : p.goal === 'lose' && mayLose(p) ? -400 : 0;
  const kcal = Math.round(Math.max(base, base * [1.35, 1.55, 1.75][p.activity] + change) / 50) * 50;
  const protein = Math.round(p.weight * 1.6);
  const fat = Math.round((kcal * 0.3) / 9);
  return { kcal, protein, fat, carbs: Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4)) };
}

/** No eating less for people who are still growing or already at a low weight. */
export function mayLose(p: Profile): boolean {
  return !!p.age && !!p.height && !!p.weight && p.age >= 18 && p.weight / (p.height / 100) ** 2 >= 18.5;
}

/** The old screen saved feet as "5.9", meaning 5 feet 9 inches. */
export function toCm(value: number, unit: string | null): number {
  if (unit !== 'ft') return Math.round(value);
  const [feet, inches = '0'] = String(value).split('.');
  return Math.round(Number(feet) * 30.48 + (Number(inches) <= 11 ? Number(inches) * 2.54 : Number(`0.${inches}`) * 30.48));
}

export function toKg(value: number, unit: string | null): number {
  return Math.round(unit === 'lbs' ? value * 0.4536 : value);
}

const grams = (food: Food, amount: number) => (food.unit === 'pcs' ? amount * (food.gramsPerPiece ?? 0) : amount);

/** Adds up the nutrition of the ingredients. Foods we have no numbers for are left out. */
export function nutritionOf(ingredients: { food: Food; amount: number }[], step = 10): Targets {
  const sum = [0, 0, 0, 0];
  for (const { food, amount } of ingredients) food.per100?.forEach((n, i) => { sum[i] += (n * grams(food, amount)) / 100; });
  const [kcal, protein, carbs, fat] = sum.map(Math.round);
  return { kcal: Math.round(kcal / step) * step, protein, carbs, fat };
}
