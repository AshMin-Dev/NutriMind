import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { say } from '../utils/say';

import { DISHES, type Dish, type Step } from '@/data/dishes';
import { FOODS, type Food } from '@/data/foods';
import { supabase } from '@/supabase';
import { mealAt, needsFor, onePlate, type MealName } from '@/utils/dishes';
import { EMPTY_PROFILE, targetsFor, toCm, toKg, type Goal, type Profile, type Targets } from '@/utils/nutrition';

import { usePantry } from './pantry';

type Amounts = { food: Food; amount: number }[];

/** Something the user ate. The numbers are copied, so a removed recipe does not change the past. */
export type Meal = {
  id: string;
  dishId: string;
  name: string;
  meal: MealName;
  at: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** The cooked dish this serving came from. */
  potId?: string;
  /** Single foods, like two eggs and toast. Kept so the same breakfast can be added again. */
  foods?: Eaten[];
  fromKitchen?: boolean;
  /** What was taken out of the pantry for it. */
  used?: Amounts;
};

/** One food on the plate, with the nutrition of exactly this amount. */
export type Eaten = { food: Food; amount: number } & Targets;

/** A dish that is cooked and waits to be eaten. */
export type Pot = {
  id: string;
  dishId: string;
  name: string;
  image?: number | string;
  foods: Food[];
  servings: number;
  left: number;
  at: string;
} & Targets;

/** untracked: spices and basics that went into the dish but are not in the pantry yet. */
/** Loved dishes come back more often and are listed under Cook again. "never" dishes are not suggested. */
export type Taste = { loved: string[]; never: string[] };
const NO_TASTE: Taste = { loved: [], never: [] };

type Cooked = { dish: Dish; potId: string; plates: number; mine: number; others: number; used: Amounts; untracked: Amounts };

type MeContextValue = {
  profile: Profile;
  profileStatus: 'loading' | 'ready' | 'error';
  loadProfile: () => Promise<void>;
  saveProfile: (profile: Profile) => Promise<boolean>;
  /** Answers that only live on this phone. Saved without touching the rest of the profile. */
  savePrefs: (prefs: Partial<Pick<Profile, 'home' | 'country' | 'started' | 'remind' | 'remindAt' | 'shopDays' | 'avoid'>>) => void;
  targets: Targets | null;
  meals: Meal[];
  dishes: Dish[];
  addDish: (dish: Dish) => void;
  removeDish: (id: string) => void;
  cooked: Cooked | null;
  /** Takes the ingredients of all plates out of the pantry. One plate is eaten now, the rest waits in a pot. */
  finishDish: (dish: Dish, plates: number) => void;
  /** Corrects who ate how much right after cooking. */
  share: (mine: number, others: number) => void;
  undoDish: () => void;
  pots: Pot[];
  eatPot: (pot: Pot) => void;
  /** Somebody else ate it, or it was thrown away: it is gone, but not counted for the user. */
  takeFromPot: (pot: Pot, servings: number) => void;
  eatFoods: (foods: Eaten[], fromKitchen: boolean) => void;
  /** Takes a meal back, together with what it took out of the pot or the pantry. */
  removeMeal: (meal: Meal) => void;
  /** Dishes the user loved, and dishes they never want to see again. */
  taste: Taste;
  rate: (dishId: string, verdict: 'loved' | 'never' | null) => void;
};

const MeContext = createContext<MeContextValue | null>(null);

// These have no place in the database yet, so they stay on this phone until there is a login.
const EXTRA_KEY = 'nutrimind.me';
const MEALS_KEY = 'nutrimind.meals';
const DISHES_KEY = 'nutrimind.dishes';
const POTS_KEY = 'nutrimind.pots';
const TASTE_KEY = 'nutrimind.taste';
/** The last profile from the server, so Today can start at once, also without internet. */
const PROFILE_KEY = 'nutrimind.profile';
const KEEP_DAYS = 60;

const GOAL_NAMES: Record<Goal, string> = { lose: 'Lose Weight', keep: 'Maintain', gain: 'Gain Weight' };

const extrasOf = ({ sex, activity, avoid, home, country, started, remind, remindAt, shopDays }: Profile) => ({ sex, activity, avoid, home, country, started, remind, remindAt, shopDays });

const store = (key: string, value: unknown) => {
  AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
};

async function read<T>(key: string, fallback: T): Promise<T> {
  try {
    const saved = await AsyncStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

/** Picture numbers change with every app version, so saved foods get them again from our list. */
const freshFood = <T extends { food: Food; amount: number }>(item: T): T => {
  const known = FOODS.find((f) => f.id === item.food.id || f.name.toLowerCase() === item.food.name.toLowerCase());
  if (known?.id !== item.food.id) return { ...item, food: { ...item.food, image: known?.image } };
  // Onions and potatoes were counted before and are weighed now.
  const amount = item.food.unit === 'pcs' && known.unit === 'g' ? item.amount * (known.gramsPerPiece ?? 100) : item.amount;
  return { ...item, food: known, amount };
};
// Only our own plate photos: a web photo saved by an older version is no longer shown.
const photoOf = (dishId: string, _image?: number | string) => DISHES.find((d) => d.id === dishId)?.image;

const withPictures = (dish: Dish): Dish => {
  const ingredients = dish.ingredients.map(freshFood);
  // Recipes saved by an older version have steps that are only a sentence.
  const steps = (dish.steps as (Step | string)[]).map((s, i): Step =>
    typeof s === 'string' ? { title: `Step ${i + 1}`, text: s, scene: 'mix', heat: 0, minutes: 0, uses: i ? [] : ingredients.map((x) => x.food.id), ready: '', watch: '' } : s);
  return onePlate({ ...dish, cuisine: dish.cuisine ?? '', line: dish.line ?? '', tools: dish.tools ?? '', ingredients, steps, image: photoOf(dish.id, dish.image) });
};

/** One plate out of a pot. */
const serving = (pot: Pot, at: Date): Meal => ({
  id: String(at.getTime()), dishId: pot.dishId, potId: pot.id, name: pot.name, meal: mealAt(at), at: at.toISOString(),
  kcal: pot.kcal, protein: pot.protein, carbs: pot.carbs, fat: pot.fat,
});

export function MeProvider({ children }: { children: ReactNode }) {
  const { entries, kitchen, setAmount } = usePantry();
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [rowId, setRowId] = useState<string | number | null>(null);
  const [profileStatus, setProfileStatus] = useState<MeContextValue['profileStatus']>('loading');
  const [meals, setMeals] = useState<Meal[]>([]);
  const [aiDishes, setAiDishes] = useState<Dish[]>([]);
  const [cooked, setCooked] = useState<Cooked | null>(null);
  const [pots, setPots] = useState<Pot[]>([]);
  const [taste, setTaste] = useState<Taste>(NO_TASTE);

  const loadProfile = useCallback(async () => {
    const [{ data, error }, extra] = await Promise.all([
      supabase.from('health_profile').select('*').limit(1).maybeSingle(),
      read<Partial<Profile>>(EXTRA_KEY, {}),
    ]);
    if (error) {
      setProfile((p) => ({ ...p, ...extra }));
      // With a saved profile the app keeps working; only a first start without internet is an error.
      setProfileStatus((s) => (s === 'ready' ? s : 'error'));
      return;
    }
    const goal = (Object.keys(GOAL_NAMES) as Goal[]).find((g) => GOAL_NAMES[g] === data?.goal) ?? 'keep';
    setRowId(data?.id ?? null);
    const next: Profile = {
      ...EMPTY_PROFILE,
      ...extra,
      goal,
      name: data?.name ?? '',
      age: data?.age ? Number(data.age) : null,
      height: data?.height ? toCm(Number(data.height), data.height_unit) : null,
      weight: data?.weight ? toKg(Number(data.weight), data.weight_unit) : null,
    };
    setProfile((p) => ({ ...next, ...extrasOf(p.started ? p : next) }));
    store(PROFILE_KEY, { profile: next, rowId: data?.id ?? null });
    setProfileStatus('ready');
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after loading
    read<{ profile: Profile; rowId: string | number | null } | null>(PROFILE_KEY, null).then((saved) => {
      if (!saved) return;
      setProfileStatus((s) => {
        if (s !== 'loading') return s;
        setProfile({ ...EMPTY_PROFILE, ...saved.profile });
        setRowId(saved.rowId);
        return 'ready';
      });
    });
    loadProfile();
    // Something done in the first moment, before the saved lists were read, is kept and added to them.
    const merge = <T extends { id: string }>(key: string, saved: T[], set: (f: (all: T[]) => T[]) => void) => set((early) => {
      if (!early.length) return saved;
      const next = [...saved.filter((s) => !early.some((e) => e.id === s.id)), ...early];
      store(key, next);
      return next;
    });
    read<Meal[]>(MEALS_KEY, []).then((saved) => {
      const oldest = Date.now() - KEEP_DAYS * 86_400_000;
      merge(MEALS_KEY, saved.filter((m) => Date.parse(m.at) > oldest).map((m) => ({ ...m, foods: m.foods?.map(freshFood) })), setMeals);
    });
    read<Pot[]>(POTS_KEY, []).then((saved) => merge(POTS_KEY, saved.map((p) => ({ ...p, image: photoOf(p.dishId, p.image), foods: p.foods.map((food) => freshFood({ food, amount: 1 }).food) })), setPots));
    read<Dish[]>(DISHES_KEY, []).then((saved) => merge(DISHES_KEY, saved.map(withPictures), setAiDishes));
    read<Taste>(TASTE_KEY, NO_TASTE).then((saved) => setTaste((early) => (early === NO_TASTE ? { ...NO_TASTE, ...saved } : early)));
  }, [loadProfile]);

  const saveProfile = useCallback(async (next: Profile) => {
    const row = { name: next.name.trim(), age: next.age, height: next.height, height_unit: 'cm', weight: next.weight, weight_unit: 'kg', goal: GOAL_NAMES[next.goal] };
    const { data, error } = rowId
      ? await supabase.from('health_profile').update(row).eq('id', rowId).select()
      : await supabase.from('health_profile').insert([row]).select();
    if (error) {
      say('Could not save your profile', error.message);
      return false;
    }
    if (data?.[0]) setRowId(data[0].id);
    store(EXTRA_KEY, extrasOf(next));
    store(PROFILE_KEY, { profile: { ...next, name: row.name }, rowId: data?.[0]?.id ?? rowId });
    setProfile({ ...next, name: row.name });
    return true;
  }, [rowId]);

  const savePrefs = useCallback<MeContextValue['savePrefs']>((prefs) => {
    // Built on the newest state, so two quick taps never undo each other. Storing twice does no harm.
    setProfile((p) => {
      const next = { ...p, ...prefs };
      store(EXTRA_KEY, extrasOf(next));
      return next;
    });
  }, []);

  // Every change is built on the newest list, so two quick taps never lose one. Storing twice does no harm.
  const changeMeals = useCallback((change: (all: Meal[]) => Meal[]) => {
    setMeals((all) => { const next = change(all); store(MEALS_KEY, next); return next; });
  }, []);

  const changePots = useCallback((change: (all: Pot[]) => Pot[]) => {
    setPots((all) => { const next = change(all); store(POTS_KEY, next); return next; });
  }, []);

  const changeDishes = useCallback((change: (all: Dish[]) => Dish[]) => {
    setAiDishes((all) => { const next = change(all); store(DISHES_KEY, next); return next; });
  }, []);

  const addDish = useCallback((dish: Dish) => changeDishes((all) => [dish, ...all.filter((d) => d.id !== dish.id)]), [changeDishes]);
  const removeDish = useCallback((id: string) => changeDishes((all) => all.filter((d) => d.id !== id)), [changeDishes]);

  const takeOut = useCallback((wanted: Amounts) => {
    const used: Amounts = [];
    for (const { food, amount } of wanted) {
      const entry = entries.find((e) => e.key === food.id);
      const take = Math.min(entry?.amount ?? 0, amount);
      if (!entry || take <= 0) continue;
      setAmount(entry, entry.amount - take);
      used.push({ food, amount: take });
    }
    return used;
  }, [entries, setAmount]);

  const putBack = useCallback((used: Amounts) => {
    for (const { food, amount } of used) {
      const entry = entries.find((e) => e.key === food.id);
      if (entry) setAmount(entry, entry.amount + amount);
    }
  }, [entries, setAmount]);

  const finishDish = useCallback((dish: Dish, plates: number) => {
    const needs = needsFor(dish, plates, entries);
    const used = takeOut(needs);
    const at = new Date();
    const { kcal, protein, carbs, fat } = dish;
    const pot: Pot = {
      id: String(at.getTime()), dishId: dish.id, name: dish.name, image: dish.image, servings: plates, at: at.toISOString(), kcal, protein, carbs, fat,
      left: 0, foods: dish.ingredients.map((i) => i.food).filter((f) => f.kind !== 'spice').slice(0, 6),
    };
    // Most people eat right after cooking. The next page lets them correct it.
    const others = Math.min(kitchen.people - 1, plates - 1);
    changeMeals((all) => [...all, serving(pot, at)]);
    changePots((all) => [{ ...pot, left: plates - 1 - others }, ...all]);
    setCooked({ dish, potId: pot.id, plates, mine: 1, others, used, untracked: needs.filter((n) => n.state === 'assumed').map(({ food, amount }) => ({ food, amount })) });
  }, [changeMeals, changePots, entries, kitchen.people, takeOut]);

  const share = useCallback((mine: number, others: number) => {
    const pot = cooked && pots.find((p) => p.id === cooked.potId);
    if (!cooked || !pot || mine < 0 || others < 0 || mine + others > cooked.plates) return;
    const at = new Date(pot.at);
    changeMeals((all) => [...all.filter((m) => m.potId !== pot.id), ...Array.from({ length: mine }, (_, i) => ({ ...serving(pot, at), id: `${pot.id}-${i}` }))]);
    changePots((all) => all.map((p) => (p.id === pot.id ? { ...p, left: cooked.plates - mine - others } : p)));
    setCooked({ ...cooked, mine, others });
  }, [changeMeals, changePots, cooked, pots]);

  const undoDish = useCallback(() => {
    if (!cooked) return;
    putBack(cooked.used);
    changeMeals((all) => all.filter((m) => m.potId !== cooked.potId));
    changePots((all) => all.filter((p) => p.id !== cooked.potId));
    setCooked(null);
  }, [changeMeals, changePots, cooked, putBack]);

  const takeFromPot = useCallback((pot: Pot, servings: number) => {
    changePots((all) => all.map((p) => (p.id === pot.id ? { ...p, left: Math.max(0, p.left - servings) } : p)));
  }, [changePots]);

  const eatPot = useCallback((pot: Pot) => {
    changeMeals((all) => [...all, serving(pot, new Date())]);
    takeFromPot(pot, 1);
  }, [changeMeals, takeFromPot]);

  const eatFoods = useCallback((foods: Eaten[], fromKitchen: boolean) => {
    const at = new Date();
    // Only what was really there is taken out, so removing the meal later puts back the right amount.
    const used = fromKitchen ? takeOut(foods) : [];
    const sum = (key: keyof Targets) => Math.round(foods.reduce((total, f) => total + f[key], 0));
    const main = foods.filter((f) => f.food.kind !== 'spice');
    const names = (main.length ? main : foods).map((f) => f.food.name);
    changeMeals((all) => [...all, {
      id: String(at.getTime()), dishId: '', meal: mealAt(at), at: at.toISOString(),
      name: names.length > 2 ? `${names.slice(0, 2).join(', ')} and ${names.length - 2} more` : names.join(' and '),
      kcal: sum('kcal'), protein: sum('protein'), carbs: sum('carbs'), fat: sum('fat'),
      foods, fromKitchen, used,
    }]);
  }, [changeMeals, takeOut]);

  const removeMeal = useCallback((meal: Meal) => {
    changeMeals((all) => all.filter((m) => m.id !== meal.id));
    if (meal.used) putBack(meal.used);
    if (meal.potId) changePots((all) => all.map((p) => (p.id === meal.potId ? { ...p, left: Math.min(p.servings, p.left + 1) } : p)));
  }, [changeMeals, changePots, putBack]);

  const rate = useCallback((dishId: string, verdict: 'loved' | 'never' | null) => {
    setTaste((all) => {
      const loved = all.loved.filter((id) => id !== dishId);
      const never = all.never.filter((id) => id !== dishId);
      const next = { loved: verdict === 'loved' ? [dishId, ...loved] : loved, never: verdict === 'never' ? [dishId, ...never] : never };
      store(TASTE_KEY, next);
      return next;
    });
  }, []);

  const dishes = useMemo(() => [...aiDishes, ...DISHES.filter((d) => !aiDishes.some((a) => a.id === d.id))], [aiDishes]);
  const targets = useMemo(() => targetsFor(profile), [profile]);

  const value = useMemo(
    () => ({ profile, profileStatus, loadProfile, saveProfile, savePrefs, targets, meals, dishes, addDish, removeDish, cooked, finishDish, share, undoDish, pots, eatPot, takeFromPot, eatFoods, removeMeal, taste, rate }),
    [profile, profileStatus, loadProfile, saveProfile, savePrefs, targets, meals, dishes, addDish, removeDish, cooked, finishDish, share, undoDish, pots, eatPot, takeFromPot, eatFoods, removeMeal, taste, rate],
  );

  return <MeContext.Provider value={value}>{children}</MeContext.Provider>;
}

export function useMe() {
  const value = useContext(MeContext);
  if (!value) throw new Error('useMe needs a MeProvider');
  return value;
}

export function mealsOn(meals: Meal[], day: Date) {
  const list = meals.filter((m) => new Date(m.at).toDateString() === day.toDateString());
  const sum = (key: 'kcal' | 'protein' | 'carbs' | 'fat') => list.reduce((total, m) => total + m[key], 0);
  return { list, kcal: sum('kcal'), protein: sum('protein'), carbs: sum('carbs'), fat: sum('fat') };
}
