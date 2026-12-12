import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import type { Food } from '../data/foods';
import { PACK_PRICE } from '../data/prices';

export type BudgetGoal = 'save' | 'healthy' | 'muscle' | 'lose';

export type Budget = {
  amount: number;
  per: 'week' | 'month';
  people: number;
  goal: BudgetGoal;
};

export const GOALS: { value: BudgetGoal; label: string }[] = [
  { value: 'save', label: 'Save money' },
  { value: 'healthy', label: 'Eat healthier' },
  { value: 'muscle', label: 'Build muscle' },
  { value: 'lose', label: 'Lose weight' },
];

/** What one person needs a week when cooking at home and shopping at a discounter, by goal. */
const NEEDS: Record<BudgetGoal, number> = { save: 25, healthy: 35, muscle: 40, lose: 30 };
/** We plan meals with this part of the budget; the rest is kept spare for price changes and treats. */
export const PLAN_PART = 0.85;

/** About the price of an amount of a food, or undefined when we do not know it. */
export function priceOf(food: Food, amount: number) {
  const pack = PACK_PRICE[food.id];
  return pack === undefined || !food.pack ? undefined : (pack * amount) / food.pack;
}

/** In the shop you pay for whole packs. */
export function shopPrice(food: Food, amount: number) {
  const pack = PACK_PRICE[food.id];
  return pack === undefined || !food.pack ? undefined : pack * Math.max(1, Math.ceil(amount / food.pack - 0.05));
}

/** About the cost of one plate, from the amounts for one plate. */
export function plateCost(ingredients: { food: Food; amount: number }[]) {
  let sum = 0;
  for (const { food, amount } of ingredients) sum += priceOf(food, amount) ?? 0;
  return sum;
}

export const euro = (n: number, cents = true) => `€${cents ? n.toFixed(2) : Math.round(n)}`;

export const weekly = (b: Budget) => (b.per === 'week' ? b.amount : (b.amount * 12) / 52);

/** Honest check: is this budget enough for this goal? */
export function check(b: Budget) {
  const week = weekly(b);
  const enough = NEEDS[b.goal] * b.people;
  const plan = week * PLAN_PART;
  return { week, plan, spare: week - plan, enough, tight: week < enough };
}

/** Monday 00:00 of this week. */
function weekStart(now: Date) {
  const d = new Date(now.toDateString());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

type Spend = { at: string; euros: number };
type State = { budget: Budget | null; spent: Spend[] };

const BUDGET_KEY = 'nutrimind.budget';
const SPENT_KEY = 'nutrimind.spent';
let state: State = { budget: null, spent: [] };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

let loaded = false;
async function load() {
  if (loaded) return;
  loaded = true;
  try {
    const [b, s] = await Promise.all([AsyncStorage.getItem(BUDGET_KEY), AsyncStorage.getItem(SPENT_KEY)]);
    state = { budget: b ? JSON.parse(b) : null, spent: s ? JSON.parse(s) : [] };
    emit();
  } catch {
    // A budget that does not load is simply not shown.
  }
}

export function saveBudget(budget: Budget | null) {
  state = { ...state, budget };
  emit();
  if (budget) AsyncStorage.setItem(BUDGET_KEY, JSON.stringify(budget)).catch(() => {});
  else AsyncStorage.removeItem(BUDGET_KEY).catch(() => {});
}

/** What was bought, so the week's money left is right. Only the last 8 weeks are kept. */
export function addSpend(euros: number) {
  if (!(euros > 0)) return;
  const keep = Date.now() - 56 * 86_400_000;
  state = { ...state, spent: [...state.spent.filter((s) => new Date(s.at).getTime() > keep), { at: new Date().toISOString(), euros }] };
  emit();
  AsyncStorage.setItem(SPENT_KEY, JSON.stringify(state.spent)).catch(() => {});
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  load();
  return () => listeners.delete(l);
};

export function useBudget(now = new Date()) {
  const { budget, spent } = useSyncExternalStore(subscribe, () => state, () => state);
  const start = weekStart(now);
  const spentWeek = spent.filter((s) => new Date(s.at).getTime() >= start).reduce((sum, s) => sum + s.euros, 0);
  const week = budget ? weekly(budget) : 0;
  return { budget, spentWeek, week, left: week - spentWeek };
}
