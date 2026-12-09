import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { DISHES, type Dish } from '@/data/dishes';
import { FOODS } from '@/data/foods';
import { applySwaps, askAboutRecipe, askerFor, findIdeas, type Answer, type Idea, type Swap } from '@/utils/ai';

import { useMe } from './me';
import { usePantry } from './pantry';

/** A question somebody asked while cooking. "step" is -1 when it was asked before starting. */
export type Asked = Answer & { question: string; step: number; used: boolean };

/** Where somebody is in a recipe, with the end time of every timer by step. It survives leaving the cooking page. */
export type Place = { step: number; timers: Record<number, number> };

type Feed = Record<string, Idea[]>;
type CookContextValue = {
  /** AI ideas for one part of the feed, like "German". They stay for a day. */
  feed: Feed;
  feedReady: boolean;
  loadingKey: string | null;
  /** True when ideas could not be loaded; the user can try again. */
  failedKey: string | null;
  loadIdeas: (key: string, cuisines: string[]) => Promise<void>;
  asked: (dishId: string) => Asked[];
  askQuestion: (dish: Dish, step: number, question: string) => Promise<Asked>;
  /** Puts the new foods into this recipe, until it is cooked. */
  takeSwaps: (dishId: string, asked: Asked) => void;
  undoSwaps: (dishId: string) => void;
  swapsFor: (dishId: string) => Swap[];
  withSwaps: (dish: Dish) => Dish;
  placeOf: (dishId: string) => Place | undefined;
  setPlace: (dishId: string, place: Place) => void;
  clearCooking: (dishId: string) => void;
};

const CookContext = createContext<CookContextValue | null>(null);
const KEY = 'nutrimind.ideas';
const today = () => new Date().toDateString();

const withPictures = (idea: Idea): Idea => ({ ...idea, foods: idea.foods.map((f) => FOODS.find((x) => x.name === f.name) ?? { ...f, image: undefined }) });

export function CookProvider({ children }: { children: ReactNode }) {
  const { entries } = usePantry();
  const { profile } = useMe();
  const [feed, setFeed] = useState<Feed>({});
  const [feedReady, setFeedReady] = useState(false);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Record<string, Asked[]>>({});
  const [swaps, setSwaps] = useState<Record<string, Swap[]>>({});
  const [places, setPlaces] = useState<Record<string, Place>>({});
  const busy = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((text) => {
        const saved = text && JSON.parse(text);
        if (saved?.day === today()) setFeed(Object.fromEntries(Object.entries(saved.feed as Feed).map(([k, list]) => [k, list.map(withPictures)])));
      })
      .catch(() => {}) // Unreadable ideas are simply made again.
      .finally(() => setFeedReady(true));
  }, []);

  const loadIdeas = useCallback(async (key: string, cuisines: string[]) => {
    if (busy.current) return;
    busy.current = true;
    setLoadingKey(key);
    setFailedKey(null);
    try {
      const known = [...DISHES.filter((d) => !cuisines.length || cuisines.includes(d.cuisine)).map((d) => d.name), ...(feed[key] ?? []).map((i) => i.name)];
      const fresh = await findIdeas(5, cuisines, [], known, askerFor(profile, entries));
      const next = { ...feed, [key]: [...(feed[key] ?? []), ...fresh.filter((i) => !known.includes(i.name))] };
      setFeed(next);
      AsyncStorage.setItem(KEY, JSON.stringify({ day: today(), feed: next })).catch(() => {});
    } catch {
      setFailedKey(key);
    }
    busy.current = false;
    setLoadingKey(null);
  }, [entries, feed, profile]);

  const askQuestion = useCallback(async (dish: Dish, step: number, question: string) => {
    const now = applySwaps(dish, swaps[dish.id] ?? []);
    const answer = await askAboutRecipe(now, now.steps[step], question, askerFor(profile, entries));
    const asked: Asked = { ...answer, question, step, used: false };
    setQuestions((all) => ({ ...all, [dish.id]: [...(all[dish.id] ?? []), asked] }));
    return asked;
  }, [entries, profile, swaps]);

  const takeSwaps = useCallback((dishId: string, asked: Asked) => {
    setSwaps((all) => ({ ...all, [dishId]: [...(all[dishId] ?? []), ...asked.swaps] }));
    setQuestions((all) => ({ ...all, [dishId]: (all[dishId] ?? []).map((q) => (q === asked ? { ...q, used: true } : q)) }));
  }, []);

  const undoSwaps = useCallback((dishId: string) => {
    setSwaps((all) => ({ ...all, [dishId]: [] }));
    setQuestions((all) => ({ ...all, [dishId]: (all[dishId] ?? []).map((q) => ({ ...q, used: false })) }));
  }, []);

  const setPlace = useCallback((dishId: string, place: Place) => setPlaces((all) => ({ ...all, [dishId]: place })), []);

  const clearCooking = useCallback((dishId: string) => {
    setPlaces(({ [dishId]: _, ...rest }) => rest);
    setSwaps((all) => ({ ...all, [dishId]: [] }));
    setQuestions((all) => ({ ...all, [dishId]: [] }));
  }, []);

  const value = useMemo<CookContextValue>(() => ({
    feed, feedReady, loadingKey, failedKey, loadIdeas, askQuestion, takeSwaps, undoSwaps, setPlace, clearCooking,
    placeOf: (id) => places[id],
    asked: (id) => questions[id] ?? [],
    swapsFor: (id) => swaps[id] ?? [],
    withSwaps: (dish) => applySwaps(dish, swaps[dish.id] ?? []),
  }), [feed, feedReady, loadingKey, failedKey, loadIdeas, askQuestion, takeSwaps, undoSwaps, setPlace, clearCooking, places, questions, swaps]);

  return <CookContext.Provider value={value}>{children}</CookContext.Provider>;
}

export function useCook() {
  const value = useContext(CookContext);
  if (!value) throw new Error('useCook needs a CookProvider');
  return value;
}
