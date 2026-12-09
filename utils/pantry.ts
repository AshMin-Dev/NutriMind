import { FOODS, type BaseUnit, type Food } from '../data/foods';

export type PantryRow = { id: string | number; name: string; quantity: number | string; unit: string | null };

/** One food as the user sees it. Several saved rows of the same food count as one. */
export type PantryEntry = { key: string; food: Food; amount: number; rowIds: PantryRow['id'][] };

export type Kitchen = {
  people: number;
  meals: number;
  /** Monthly or weekly needs the user corrected, for one person cooking 10 meals a week. */
  own: Record<string, number>;
};

export const DEFAULT_KITCHEN: Kitchen = { people: 1, meals: 10, own: {} };

const clean = (text: string) => text.trim().toLowerCase();

const exact = (wanted: string) => FOODS.find((f) => clean(f.name) === wanted || f.aliases.some((a) => clean(a) === wanted));

/** How many letters are different: "chedder" and "cheddar" are 1 apart. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** Forgives one wrong letter in longer names, so a typing mistake does not become a second food. */
const almost = (wanted: string) => (wanted.length < 6 ? undefined
  : FOODS.find((f) => [f.name, ...f.aliases].some((n) => n.length > 5 && Math.abs(n.length - wanted.length) < 2 && distance(clean(n), wanted) < 2)));

// The food list never changes while the app runs, so each name is looked up only once.
const found = new Map<string, Food | undefined>();

export function findFood(name: string): Food | undefined {
  if (found.has(name)) return found.get(name);
  if (found.size > 2000) found.clear();
  const food = lookUp(name);
  found.set(name, food);
  return food;
}

function lookUp(name: string): Food | undefined {
  const wanted = clean(name);
  // "Boneless chicken breast", "large red onions": try again without words that only describe the food.
  const plain = wanted.replace(/\(.*?\)|,.*$/g, '').replace(/\b(fresh|raw|boneless|skinless|large|medium|small|ripe|red|yellow|white|plain|whole|chopped|sliced|grated|breast|thighs?|fillets?|cloves?|leaves)\b/g, '').replace(/\s+/g, ' ').trim();
  return exact(wanted) ?? (plain ? exact(plain) : undefined) ?? almost(wanted);
}

export function searchFoods(query: string): Food[] {
  const words = clean(query).split(/\s+/).filter(Boolean);
  return FOODS.filter((f) => {
    const text = clean([f.name, ...f.aliases].join(' '));
    return words.every((w) => text.includes(w));
  });
}

/** A food that is not in our list: no picture and no target, but it still works. */
export function customFood(name: string, unit: BaseUnit): Food {
  return {
    id: `own:${clean(name)}:${unit}`,
    name: name.trim(),
    aliases: [],
    unit,
    step: unit === 'pcs' ? 1 : 50,
    pack: unit === 'pcs' ? 1 : 500,
    need: 0,
    kind: 'other',
  };
}

export function toBase(quantity: number, unit: string | null): { amount: number; unit: BaseUnit } {
  switch (clean(unit ?? '')) {
    case 'kg': return { amount: quantity * 1000, unit: 'g' };
    case 'g': return { amount: quantity, unit: 'g' };
    case 'l': return { amount: quantity * 1000, unit: 'ml' };
    case 'ml': return { amount: quantity, unit: 'ml' };
    default: return { amount: quantity, unit: 'pcs' };
  }
}

const round = (n: number) => Math.round(n * 100) / 100;

/** The way amounts are saved: 1500 g becomes 1.5 kg. */
export function fromBase(amount: number, unit: BaseUnit): { quantity: number; unit: string } {
  if (unit !== 'pcs' && amount >= 1000) {
    return { quantity: Math.round(amount) / 1000, unit: unit === 'g' ? 'kg' : 'L' };
  }
  return { quantity: round(amount), unit };
}

export function formatAmount(amount: number, unit: BaseUnit): string {
  if (unit === 'pcs') return String(round(amount));
  const saved = fromBase(amount, unit);
  return `${saved.unit === unit ? Math.round(saved.quantity) : round(saved.quantity)} ${saved.unit}`;
}

/** How full the jar is. Nobody weighs turmeric. */
export const LEVELS = [
  { label: 'Full', part: 1 },
  { label: 'Half', part: 0.5 },
  { label: 'Almost empty', part: 0.1 },
  { label: 'Empty', part: 0 },
] as const;

export function levelOf(food: Food, amount: number) {
  const part = amount / food.pack;
  return part <= 0 ? LEVELS[3] : part < 0.2 ? LEVELS[2] : part < 0.7 ? LEVELS[1] : LEVELS[0];
}

/** What is at home, the way people say it: "Half" for a spice, "1 kg" for onions. */
export const homeAmount = (amount: number, food: Food) => (food.kind === 'spice' ? levelOf(food, amount).label : formatAmount(amount, food.unit));

/** "about 10", for foods that are weighed but easier to imagine one by one. */
export const piecesText = (amount: number, food: Food) => (food.count && food.gramsPerPiece && amount > 0 ? `about ${Math.max(1, Math.round(amount / food.gramsPerPiece))}` : '');

const PARTS = ['', '¼', '½', '¾'];
const quarters = (n: number) => {
  const rounded = Math.max(1, Math.round(n * 4));
  return `${Math.floor(rounded / 4) || ''}${PARTS[rounded % 4]}`;
};

/** Amounts the way a cook reads them: "½ tsp", "2 cloves", "1½". */
export function recipeAmount(amount: number, food: Food): string {
  if (food.unit === 'pcs') return quarters(amount);
  if (food.count && food.gramsPerPiece) return quarters(amount / food.gramsPerPiece);
  if (food.cloves) return Math.round(amount / 5) <= 1 ? '1 clove' : `${Math.round(amount / 5)} cloves`;
  const spoons = food.spoon ? amount / food.spoon : 0;
  if (!spoons || spoons > 18) return formatAmount(amount, food.unit);
  if (spoons < 0.2) return 'a pinch';
  return spoons < 3 ? `${quarters(spoons)} tsp` : `${quarters(Math.round((spoons / 3) * 2) / 2)} tbsp`;
}

// What one piece weighs in a recipe or on a plate: a slice of bread, a clove of garlic.
const PIECE: Record<string, number> = { garlic: 5, ginger: 10, bread: 40, mushroom: 20, cheddar: 20, mozzarella: 125, salmon: 130, beef: 150, pork: 150, prawns: 12, broccoli: 300, tofu: 200, basil: 1, parsley: 3, coriander: 3, butter: 10, olives: 4 };

/**
 * Finds the food for a saved name and turns its amount into our unit.
 * In the kitchen "2 kidney beans" means two tins; in a recipe one piece is a slice or a clove.
 */
export function readFood(name: string, quantity: number, unit: string | null, inRecipe = false): { food: Food; amount: number } {
  const known = findFood(name);
  const word = clean(unit ?? '');
  const spoons = word === 'tsp' ? quantity : word === 'tbsp' ? quantity * 3 : 0;
  const cloves = word === 'cloves' || word === 'clove';
  const base = spoons ? { amount: spoons * (known?.spoon ?? 4), unit: known?.unit === 'ml' ? 'ml' as const : 'g' as const }
    : cloves ? { amount: quantity * 5, unit: 'g' as const } : toBase(quantity, unit);
  if (known && known.unit === base.unit) return { food: known, amount: base.amount };
  // 1 ml weighs about 1 g. Close enough for an estimate.
  if (known && known.unit !== 'pcs' && base.unit !== 'pcs') return { food: known, amount: base.amount };
  if (known?.gramsPerPiece && base.unit === 'g') return { food: known, amount: Math.round(base.amount / known.gramsPerPiece * 4) / 4 };
  if (known && base.unit === 'pcs') {
    const piece = known.gramsPerPiece ?? (inRecipe ? PIECE[known.id] ?? (known.kind === 'spice' ? known.spoon ?? 3 : known.pack / 5) : known.pack);
    return { food: known, amount: base.amount * piece };
  }
  // Food we do not know, or litres of something we count: show it exactly as saved.
  const food = customFood(name, base.unit);
  return { food: known ? { ...food, image: known.image } : food, amount: base.amount };
}

export function groupRows(rows: PantryRow[]): PantryEntry[] {
  const entries = new Map<string, PantryEntry>();
  for (const row of rows) {
    const { food, amount } = readFood(row.name, Number(row.quantity) || 0, row.unit);
    const entry = entries.get(food.id);
    if (entry) {
      entry.amount += amount;
      entry.rowIds.push(row.id);
    } else {
      entries.set(food.id, { key: food.id, food, amount, rowIds: [row.id] });
    }
  }
  return [...entries.values()];
}

const scale = (k: Kitchen) => (k.people * k.meals) / 10;

export function needFor(food: Food, kitchen: Kitchen): number {
  if (!food.need) return 0;
  const need = (kitchen.own[food.id] ?? food.need) * scale(kitchen);
  return food.unit === 'pcs' ? Math.max(1, Math.round(need)) : Math.max(10, Math.round(need / 10) * 10);
}

/** Turns "I need this much" into the value stored in Kitchen.own. */
export function ownNeed(need: number, kitchen: Kitchen): number {
  return need / scale(kitchen);
}

export const isMonthly = (food: Food) => food.kind === 'dry' || food.kind === 'spice';

export function daysLeft(food: Food, amount: number, kitchen: Kitchen): number {
  const need = needFor(food, kitchen);
  return need ? Math.floor((amount / need) * (isMonthly(food) ? 30 : 7)) : Infinity;
}

export function isLow(food: Food, amount: number, kitchen: Kitchen): boolean {
  if (food.kind === 'spice') return levelOf(food, amount).part < 0.5;
  // Fresh food the user never set a need for is simply gone or not.
  if (!needFor(food, kitchen)) return food.kind !== 'treat' && amount <= 0;
  return daysLeft(food, amount, kitchen) < (isMonthly(food) ? 7 : 3);
}

/** What to buy to reach the target, rounded up to whole packs. */
export function amountToBuy(food: Food, amount: number, kitchen: Kitchen): number {
  if (food.kind === 'spice') return food.pack;
  const missing = needFor(food, kitchen) - amount;
  return Math.max(1, Math.ceil(missing / food.pack)) * food.pack;
}

// The shopping table has no amount column yet, so the amount is part of the name: "Rice (2 kg)".
export function groceryName(food: Food, amount: number): string {
  return `${food.name} (${formatAmount(amount, food.unit)})`;
}

export type GroceryRow = { id: string | number; name: string; checked: boolean | null };
export type GroceryItem = { id: GroceryRow['id']; food: Food; amount: number; checked: boolean };

/** Reads "Rice (2 kg)" back. Names without an amount count as one usual pack. */
export function readGrocery(row: GroceryRow): GroceryItem {
  const checked = !!row.checked;
  const match = row.name.match(/^(.+?)\s*\(([\d.,]+)\s*(kg|g|l|ml|pcs)?\)\s*$/i);
  const amount = match ? Number(match[2].replace(',', '.')) : NaN;
  if (match && amount > 0) return { id: row.id, checked, ...readFood(match[1], amount, match[3] ?? 'pcs') };
  const food = findFood(row.name) ?? customFood(row.name, 'pcs');
  return { id: row.id, checked, food, amount: food.pack };
}

/** Reads a line like in a notes app: "2 kg onions", "eggs 10" or just "milk", which means one usual pack. */
export function readWish(text: string): { name: string; food: Food; amount: number } {
  const unit = '(kg|g|l|ml|pcs|x)?';
  const front = text.match(new RegExp(`^([0-9]+(?:[.,][0-9]+)?) *${unit} +(.+)$`, 'i'));
  const back = text.match(new RegExp(`^(.+?) +([0-9]+(?:[.,][0-9]+)?) *${unit}$`, 'i'));
  const [name, count, word] = front ? [front[3], front[1], front[2]] : back ? [back[1], back[2], back[3]] : [text, '', ''];
  const number = Number(count.replace(',', '.'));
  const measure = word && word.toLowerCase() !== 'x' ? word : 'pcs';
  if (number > 0) return { name, ...readFood(name, number, measure) };
  const food = findFood(name) ?? customFood(name, 'pcs');
  return { name, food, amount: food.pack };
}

export function isOnList(food: Food, list: GroceryItem[]): boolean {
  return list.some((item) => !item.checked && item.food.id === food.id);
}

/** Whole packs for foods we know, the exact amount for the rest. */
export function packsFor(food: Food, missing: number): number {
  return food.kind === 'other' ? Math.ceil(missing) : Math.ceil(missing / food.pack) * food.pack;
}
