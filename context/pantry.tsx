import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';

import { FOODS, type Food } from '@/data/foods';
import { supabase } from '@/supabase';
import { DEFAULT_KITCHEN, fromBase, groceryName, groupRows, readGrocery, type GroceryItem, type GroceryRow, type Kitchen, type PantryEntry, type PantryRow } from '@/utils/pantry';

type Id = PantryRow['id'];
type Amount = { food: Food; amount: number };

/** Changes that are not on the server yet. They survive closing the app and a shop without internet. */
type Outbox = {
  amounts: Record<string, { quantity: number; unit: string }>;
  drops: Id[];
  grocery: Record<string, Partial<Pick<GroceryRow, 'name' | 'checked'>>>;
  groceryDrops: Id[];
};

type PantryContextValue = {
  entries: PantryEntry[];
  shopping: GroceryItem[];
  status: 'loading' | 'ready' | 'error';
  /** True while we show what was last saved on this phone. */
  offline: boolean;
  kitchen: Kitchen;
  setKitchen: (kitchen: Kitchen) => void;
  /** Asks the server again. Without force, only when the last answer is older than a minute. */
  refresh: (force?: boolean) => Promise<void>;
  setAmount: (entry: PantryEntry, amount: number) => void;
  addFood: (food: Food, amount: number) => Promise<boolean>;
  /** Adds many foods in one go: known ones are raised, new ones are added. */
  addFoods: (foods: Amount[]) => Promise<boolean>;
  removeEntry: (entry: PantryEntry) => void;
  /** Foods already on the list are raised to the wanted amount, or by it with `onTop`. */
  addToShopping: (wanted: Amount[], onTop?: boolean) => Promise<boolean>;
  tick: (item: GroceryItem) => void;
  setToBuy: (item: GroceryItem, amount: number) => void;
  removeFromShopping: (ids: Id[]) => void;
  /** Moves everything that is ticked into the pantry. */
  putAway: () => Promise<boolean>;
};

const PantryContext = createContext<PantryContextValue | null>(null);
const KITCHEN_KEY = 'nutrimind.kitchen';
const CACHE_KEY = 'nutrimind.pantry';
const OUTBOX_KEY = 'nutrimind.outbox';
const SAVE_DELAY = 600;
const RETRY_DELAY = 15_000;
const FRESH_FOR = 60_000;

const EMPTY: Outbox = { amounts: {}, drops: [], grocery: {}, groceryDrops: [] };
const isEmpty = (o: Outbox) => !Object.keys(o.amounts).length && !o.drops.length && !Object.keys(o.grocery).length && !o.groceryDrops.length;
const store = (key: string, value: unknown) => { AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {}); };
const NO_INTERNET = 'You need internet for this. Nothing was lost, please try again in a moment.';

// The database answers with a code. Without one the request never arrived.
const refused = (error: { code?: string } | null | undefined) => !!error?.code;
const textOf = (error: { code?: string; message: string }) => (refused(error) ? error.message : NO_INTERNET);

/** All amounts in one request. If the database does not allow that, one by one. */
async function saveAmounts(changed: { id: Id; name: string; quantity: number; unit: string }[]) {
  const all = await supabase.from('pantry_items').upsert(changed);
  if (!refused(all.error)) return all;
  const results = await Promise.all(changed.map(({ id, quantity, unit }) => supabase.from('pantry_items').update({ quantity, unit }).eq('id', id)));
  return results.find((r) => r.error) ?? results[0];
}

/** Foods that were counted in pieces and are weighed now: "4 onions a week" becomes 400 g. */
function readKitchen(saved: Partial<Kitchen>): Kitchen {
  const own = Object.fromEntries(Object.entries(saved.own ?? {}).map(([id, need]) => {
    const food = FOODS.find((f) => f.id === id);
    return [id, food?.count && food.gramsPerPiece && need < 30 ? need * food.gramsPerPiece : need];
  }));
  return { ...DEFAULT_KITCHEN, ...saved, own };
}

export function PantryProvider({ children }: { children: ReactNode }) {
  const [rows, setRows] = useState<PantryRow[]>([]);
  const [groceryRows, setGroceryRows] = useState<GroceryRow[]>([]);
  const [status, setStatus] = useState<PantryContextValue['status']>('loading');
  const [offline, setOffline] = useState(false);
  const [kitchen, setKitchenState] = useState<Kitchen>(DEFAULT_KITCHEN);
  // The newest data, readable right away without waiting for the next render.
  const now = useRef({ rows: [] as PantryRow[], grocery: [] as GroceryRow[] });
  const outbox = useRef<Outbox>(EMPTY);
  const sending = useRef<Promise<boolean>>(Promise.resolve(true));
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const started = useRef<Promise<void> | null>(null);
  /** Counts changes, so an answer that was already on its way cannot hide a newer change. */
  const edits = useRef(0);
  /** When the server was last asked. Switching tabs does not ask again within a short time. */
  const loaded = useRef(0);

  const show = useCallback((next: Partial<typeof now.current>) => {
    now.current = { ...now.current, ...next };
    if (next.rows) setRows(next.rows);
    if (next.grocery) setGroceryRows(next.grocery);
    edits.current += 1;
    store(CACHE_KEY, now.current);
  }, []);

  const setKitchen = useCallback((next: Kitchen) => {
    setKitchenState(next);
    store(KITCHEN_KEY, next);
  }, []);

  /** What was on the phone when the app was closed. Read once, before anything is loaded or sent. */
  const start = useCallback(() => {
    started.current ??= AsyncStorage.multiGet([KITCHEN_KEY, CACHE_KEY, OUTBOX_KEY])
      .then(([[, savedKitchen], [, cache], [, waiting]]) => {
        if (savedKitchen) setKitchenState(readKitchen(JSON.parse(savedKitchen)));
        if (waiting) outbox.current = { ...EMPTY, ...JSON.parse(waiting) };
        if (cache) {
          const { rows: savedRows, grocery } = JSON.parse(cache);
          show({ rows: savedRows, grocery });
          setStatus('ready');
        }
      })
      .catch(() => {}); // Unreadable data on the phone: the server has it too.
    return started.current;
  }, [show]);

  useEffect(() => { start(); }, [start]);

  const load = useCallback(async (): Promise<void> => {
    const before = edits.current;
    const [pantry, grocery] = await Promise.all([
      supabase.from('pantry_items').select('*').order('created_at', { ascending: true }),
      supabase.from('grocery_items').select('id, name, checked').order('created_at', { ascending: true }),
    ]);
    if (pantry.error || grocery.error) {
      setOffline(true);
      setStatus((s) => (s === 'ready' ? s : 'error'));
      return;
    }
    if (before !== edits.current) return load();
    loaded.current = Date.now();
    // Changes that are still waiting here are newer than the server.
    const { amounts, drops, grocery: changes, groceryDrops } = outbox.current;
    const fresh = {
      rows: (pantry.data as PantryRow[]).filter((r) => !drops.includes(r.id)).map((r) => ({ ...r, ...amounts[String(r.id)] })),
      grocery: (grocery.data as GroceryRow[]).filter((r) => !groceryDrops.includes(r.id)).map((r) => ({ ...r, ...changes[String(r.id)] })),
    };
    // Nothing new: keep the same lists, so no screen has to draw itself again.
    if (JSON.stringify(fresh.rows) !== JSON.stringify(now.current.rows)) show({ rows: fresh.rows });
    if (JSON.stringify(fresh.grocery) !== JSON.stringify(now.current.grocery)) show({ grocery: fresh.grocery });
    setOffline(false);
    setStatus('ready');
  }, [show]);

  /** Sends everything that waits. One request for all amounts, so a dish is saved completely or not at all. */
  const send = useCallback(async (): Promise<boolean> => {
    await start();
    const box = outbox.current;
    if (isEmpty(box)) return true;

    const done = (change: (o: Outbox) => Outbox) => {
      outbox.current = change(outbox.current);
      store(OUTBOX_KEY, outbox.current);
    };
    // Keeps what changed again while we were sending.
    const without = <T,>(all: Record<string, T>, sent: Record<string, T>) => Object.fromEntries(Object.entries(all).filter(([id, v]) => sent[id] !== v));

    const changed = now.current.rows.filter((r) => box.amounts[String(r.id)]).map((r) => ({ id: r.id, name: r.name, ...box.amounts[String(r.id)] }));
    const steps: (() => PromiseLike<{ error: { code?: string; message: string } | null }>)[] = [];
    const after: (() => void)[] = [];
    if (changed.length) steps.push(() => saveAmounts(changed));
    else steps.push(async () => ({ error: null }));
    after.push(() => done((o) => ({ ...o, amounts: without(o.amounts, box.amounts) })));
    if (box.drops.length) {
      steps.push(() => supabase.from('pantry_items').delete().in('id', box.drops));
      after.push(() => done((o) => ({ ...o, drops: o.drops.filter((id) => !box.drops.includes(id)) })));
    }
    for (const [id, change] of Object.entries(box.grocery)) {
      steps.push(() => supabase.from('grocery_items').update(change).eq('id', id));
      after.push(() => done((o) => ({ ...o, grocery: without(o.grocery, { [id]: change }) })));
    }
    if (box.groceryDrops.length) {
      steps.push(() => supabase.from('grocery_items').delete().in('id', box.groceryDrops));
      after.push(() => done((o) => ({ ...o, groceryDrops: o.groceryDrops.filter((id) => !box.groceryDrops.includes(id)) })));
    }

    for (let i = 0; i < steps.length; i++) {
      const { error } = await steps[i]();
      if (error && !refused(error)) {
        setOffline(true);
        return false;
      }
      after[i]();
      if (error) {
        // The server will never take this change, so show what it really has.
        Alert.alert('Could not save a change', error.message);
        await load();
        return false;
      }
    }
    setOffline(false);
    return isEmpty(outbox.current) ? true : send();
  }, [load, start]);

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    // An unexpected error must not stop all later saving, so it counts as "not sent yet".
    sending.current = sending.current.then(send).catch(() => false).then((ok) => {
      // No internet: keep everything and try again by itself.
      if (!ok && !isEmpty(outbox.current)) {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => flush(), RETRY_DELAY);
      }
      return ok;
    });
    return sending.current;
  }, [send]);

  const queue = useCallback((change: (o: Outbox) => Outbox) => {
    outbox.current = change(outbox.current);
    store(OUTBOX_KEY, outbox.current);
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY);
  }, [flush]);

  const refresh = useCallback(async (force = false) => {
    await start();
    await flush();
    if (force || Date.now() - loaded.current > FRESH_FOR) await load();
  }, [flush, load, start]);

  const entries = useMemo(() => groupRows(rows), [rows]);
  const shopping = useMemo(() => groceryRows.map(readGrocery), [groceryRows]);

  const setAmount = useCallback((entry: PantryEntry, amount: number) => {
    const [id, ...extraIds] = entry.rowIds;
    const saved = fromBase(Math.max(0, amount), entry.food.unit);
    show({ rows: now.current.rows.filter((r) => !extraIds.includes(r.id)).map((r) => (r.id === id ? { ...r, ...saved } : r)) });
    queue((o) => ({ ...o, amounts: { ...o.amounts, [String(id)]: saved }, drops: [...o.drops, ...extraIds] }));
  }, [queue, show]);

  const addFoods = useCallback(async (foods: Amount[]) => {
    const current = groupRows(now.current.rows);
    const fresh = foods.filter((f) => !current.some((e) => e.key === f.food.id));
    // New foods first: if that fails, nothing has changed and the user can simply try again.
    if (fresh.length) {
      const { data, error } = await supabase.from('pantry_items').insert(fresh.map(({ food, amount }) => ({ name: food.name, ...fromBase(amount, food.unit) }))).select();
      if (error) {
        Alert.alert('Could not add this', textOf(error));
        return false;
      }
      show({ rows: [...now.current.rows, ...(data as PantryRow[])] });
    }
    for (const { food, amount } of foods) {
      const entry = current.find((e) => e.key === food.id);
      if (entry) setAmount(entry, entry.amount + amount);
    }
    return true;
  }, [setAmount, show]);

  const addFood = useCallback((food: Food, amount: number) => addFoods([{ food, amount }]), [addFoods]);

  const removeEntry = useCallback((entry: PantryEntry) => {
    show({ rows: now.current.rows.filter((r) => !entry.rowIds.includes(r.id)) });
    queue((o) => ({ ...o, drops: [...o.drops, ...entry.rowIds] }));
  }, [queue, show]);

  const changeGrocery = useCallback((id: Id, change: Outbox['grocery'][string]) => {
    show({ grocery: now.current.grocery.map((r) => (r.id === id ? { ...r, ...change } : r)) });
    queue((o) => ({ ...o, grocery: { ...o.grocery, [String(id)]: { ...o.grocery[String(id)], ...change } } }));
  }, [queue, show]);

  const tick = useCallback((item: GroceryItem) => changeGrocery(item.id, { checked: !item.checked }), [changeGrocery]);
  const setToBuy = useCallback((item: GroceryItem, amount: number) => changeGrocery(item.id, { name: groceryName(item.food, amount) }), [changeGrocery]);

  const addToShopping = useCallback(async (wanted: Amount[], onTop = false) => {
    const list = now.current.grocery.map(readGrocery);
    const open = (food: Food) => list.find((i) => !i.checked && i.food.id === food.id);
    const fresh = wanted.filter((w) => !open(w.food));
    if (fresh.length) {
      const { data, error } = await supabase
        .from('grocery_items')
        .insert(fresh.map(({ food, amount }) => ({ name: groceryName(food, amount), price: 0, store: 'Both', checked: false })))
        .select('id, name, checked');
      if (error) {
        Alert.alert('Could not add to your list', textOf(error));
        return false;
      }
      show({ grocery: [...now.current.grocery, ...(data as GroceryRow[])] });
    }
    for (const { food, amount } of wanted) {
      const item = open(food);
      if (item && (onTop || item.amount < amount)) setToBuy(item, onTop ? item.amount + amount : amount);
    }
    return true;
  }, [setToBuy, show]);

  const removeFromShopping = useCallback((ids: Id[]) => {
    show({ grocery: now.current.grocery.filter((r) => !ids.includes(r.id)) });
    queue((o) => ({
      ...o,
      grocery: Object.fromEntries(Object.entries(o.grocery).filter(([id]) => !ids.some((x) => String(x) === id))),
      groceryDrops: [...o.groceryDrops, ...ids],
    }));
  }, [queue, show]);

  const putAway = useCallback(async () => {
    const ticked = now.current.grocery.map(readGrocery).filter((i) => i.checked);
    // The same food can be on the list twice, so add it up first.
    const bought = new Map<string, Amount>();
    for (const { food, amount } of ticked) bought.set(food.id, { food, amount: amount + (bought.get(food.id)?.amount ?? 0) });
    if (!(await addFoods([...bought.values()]))) return false;
    removeFromShopping(ticked.map((i) => i.id));
    return true;
  }, [addFoods, removeFromShopping]);

  const value = useMemo(
    () => ({ entries, shopping, status, offline, kitchen, setKitchen, refresh, setAmount, addFood, addFoods, removeEntry, addToShopping, tick, setToBuy, removeFromShopping, putAway }),
    [entries, shopping, status, offline, kitchen, setKitchen, refresh, setAmount, addFood, addFoods, removeEntry, addToShopping, tick, setToBuy, removeFromShopping, putAway],
  );

  return <PantryContext.Provider value={value}>{children}</PantryContext.Provider>;
}

export function usePantry() {
  const value = useContext(PantryContext);
  if (!value) throw new Error('usePantry needs a PantryProvider');
  return value;
}
