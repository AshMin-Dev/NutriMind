import type { Avoid, Dish, Scene, Step } from '../data/dishes';
import { FOODS, type Food } from '../data/foods';
import { needsFor, onePlate } from './dishes';
import { nutritionOf, type Profile } from './nutrition';
import { formatAmount, readFood, type PantryEntry } from './pantry';
import { findPhotos } from './photos';
import { ANSWER_SHAPE, AVOIDS, EATEN_SHAPE, eatenPrompt, IDEAS_SHAPE, ideasPrompt, questionPrompt, RECIPE_SHAPE, recipePrompt, SCENES, type Asker } from './prompts';

/** A dish the AI suggests. The full recipe is written when somebody opens it. */
export type Idea = { id: string; name: string; cuisine: string; minutes: number; foods: Food[]; contains: Avoid[]; image?: string; credit?: string };
/** One food somebody ate, with the nutrition of this amount. "about" marks a guess by the AI. */
export type Plateful = { food: Food; amount: number; kcal: number; protein: number; carbs: number; fat: number; about?: boolean };
/** "from" is the id of an ingredient; the amount is for one plate. */
export type Swap = { from: string; to: Food; amount: number };
export type Answer = { answer: string; swaps: Swap[] };

const INCOMPLETE = 'The AI answer was incomplete. Please try again.';
const wait = (seconds: number) => new Promise((done) => setTimeout(done, seconds * 1000));

async function ask(prompt: string, name: string, schema: object, temperature: number): Promise<any> {
  for (let attempt = 1; ; attempt++) {
    // A request that hangs must not block the app: after 45 seconds it counts as no answer.
    const stop = new AbortController();
    const limit = setTimeout(() => stop.abort(), 45_000);
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.EXPO_PUBLIC_GROQ_KEY}` },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        reasoning_effort: 'low',
        response_format: { type: 'json_schema', json_schema: { name, strict: true, schema } },
        messages: [{ role: 'user', content: prompt }],
        temperature,
      }),
      signal: stop.signal,
    }).catch(() => { throw new Error(stop.signal.aborted ? 'The AI took too long. Please try again.' : 'No internet connection.'); })
      .finally(() => clearTimeout(limit));
    const data = await response.json().catch(() => null);
    if (response.ok) {
      try {
        return JSON.parse(data.choices[0].message.content);
      } catch {
        if (attempt > 1) throw new Error(INCOMPLETE);
        continue;
      }
    }
    if (attempt > 2) throw new Error(response.status === 429 ? 'The AI needs a short break. Please try again in a minute.' : INCOMPLETE);
    // 429: too many questions in one minute. 400: the answer had the wrong shape. Both can work a moment later.
    if (response.status === 429) {
      const seconds = Number(response.headers.get('retry-after')) || 10;
      if (seconds > 40) throw new Error('The AI needs a break. Please try again later.');
      await wait(seconds + 1);
    } else if (response.status !== 400 && response.status < 500) {
      throw new Error('The AI is not available right now.');
    }
  }
}

export const askerFor = (profile: Profile, entries: PantryEntry[]): Asker => ({
  avoid: profile.avoid,
  country: profile.country,
  pantry: entries.filter((e) => e.amount > 0 && e.food.kind !== 'treat').map((e) => `${e.food.name} (${formatAmount(e.amount, e.food.unit)})`).join(', '),
  foods: FOODS.filter((f) => f.kind !== 'treat').map((f) => f.name).join(', '),
});

const clamp = (value: unknown, min: number, max: number) => {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) throw new Error(INCOMPLETE);
  return Math.min(max, Math.max(min, n));
};
const words = (value: unknown) => String(value ?? '').trim();
const isWater = (name: string) => /^((ice|hot|warm|cold|lukewarm|boiling|pasta|cooking) )*water$/i.test(name);

// A second look at the ingredients, because the AI can forget to name an allergen.
const HAS: Partial<Record<Avoid, RegExp>> = {
  Pork: /pork|ham\b|bacon|salami|prosciutto|pancetta|chorizo|lard|bratwurst|sausage/i,
  Meat: /chicken|beef|pork|lamb|mutton|turkey|duck|veal|mince|ham\b|bacon|salami|prosciutto|pancetta|chorizo|sausage/i,
  Fish: /fish|salmon|tuna|cod\b|prawn|shrimp|anchov|mussel|squid|crab|oyster/i,
  Milk: /\bmilk|butter\b|cream|cheese|cheddar|feta|parmesan|mozzarella|yogh?urt|ghee|paneer/i,
  Eggs: /\beggs?\b|mayonnaise/i,
  Nuts: /nuts?\b|almond|cashew|pistachio|pecan/i,
  Gluten: /wheat|flour|pasta|spaghetti|bread|soy sauce|couscous|bulgur|barley|egg noodles|semolina/i,
  Alcohol: /wine(?! vinegar)|beer|sake|mirin|rum\b|vodka|brandy|sherry/i,
};
const NOT = /coconut (milk|cream)|peanut butter|nutmeg|butter beans|coconuts?\b|rice (flour|noodles)|(corn|chickpea|gram) flour|gluten-free/gi;

export function containsOf(names: string[], said: unknown): Avoid[] {
  const text = names.join(', ').replace(NOT, (m) => (/peanut/i.test(m) ? 'peanuts' : ''));
  return AVOIDS.filter((a) => (Array.isArray(said) && said.includes(a)) || HAS[a]?.test(text));
}

const refuse = (contains: Avoid[], avoid: readonly Avoid[]) => {
  if (contains.some((c) => avoid.includes(c))) throw new Error('The AI suggested something you avoid. Please try again.');
};

/** Turns the AI answer into a dish that works everywhere in the app. Throws if it is unusable. */
export function readRecipe(data: any, id: string, cuisine: string): Dish {
  const ingredients: Dish['ingredients'] = [];
  const ids = new Map<string, string>();
  for (const i of Array.isArray(data?.ingredients) ? data.ingredients : []) {
    const name = words(i?.name);
    if (!name || !(Number(i.amount) > 0) || isWater(name)) continue;
    const { food, amount } = readFood(name, Number(i.amount), words(i.unit), true);
    const same = ingredients.find((x) => x.food.id === food.id);
    ids.set(name.toLowerCase(), food.id);
    if (same) same.amount += amount;
    else ingredients.push({ food, amount: amount || 0.25 });
  }
  const steps: Step[] = (Array.isArray(data?.steps) ? data.steps : []).filter((s: any) => words(s?.text)).map((s: any, i: number) => ({
    title: words(s.title) || `Step ${i + 1}`,
    text: words(s.text),
    scene: (SCENES as readonly string[]).includes(s.scene) ? (s.scene as Scene) : 'mix',
    heat: clamp(s.heat ?? 0, 0, 3),
    minutes: clamp(s.minutes ?? 0, 0, 600),
    uses: [...new Set((Array.isArray(s.uses) ? s.uses : []).map((u: unknown) => ids.get(words(u).toLowerCase())).filter(Boolean) as string[])],
    ready: words(s.ready),
    watch: words(s.watch),
  }));
  if (!words(data?.name) || !ingredients.length || steps.length < 2) throw new Error(INCOMPLETE);
  // Each food is shown once, in the step where it goes into the pan, not where it is only cut.
  for (const { food } of ingredients) {
    const at = steps.filter((s) => s.uses.includes(food.id));
    const keep = at.find((s) => s.scene !== 'chop') ?? at[0];
    for (const s of at) if (s !== keep) s.uses = s.uses.filter((u) => u !== food.id);
  }
  // Our own food numbers are better than a guess. The guess is only used when we do not know the main foods.
  const known = ingredients.filter((i) => i.food.per100).length / ingredients.length;
  const guess = { kcal: clamp(data.kcal, 1, 3000), protein: clamp(data.protein, 0, 300), carbs: clamp(data.carbs, 0, 500), fat: clamp(data.fat, 0, 300) };
  return {
    id, cuisine, ai: true,
    name: words(data.name), short: words(data.name).toLowerCase(), line: words(data.line), aliases: [],
    minutes: clamp(data.minutes, 1, 600),
    ...(known > 0.85 ? nutritionOf(ingredients) : guess),
    when: ['main'],
    contains: containsOf(ingredients.map((i) => i.food.name), data.contains),
    tools: words(data.tools),
    ingredients, steps,
  };
}

/** Writes the whole recipe for an idea or a wish like "something with rice". */
export async function writeRecipe(wish: { id: string; name: string; cuisine: string; foods?: Food[]; image?: string; credit?: string }, asker: Asker): Promise<Dish> {
  const main = wish.foods?.length ? `, with ${wish.foods.map((f) => f.name).join(', ')}` : '';
  const dish = onePlate({ ...readRecipe(await ask(recipePrompt(`${wish.name}${wish.cuisine ? ` (${wish.cuisine})` : ''}${main}`, asker), 'recipe', RECIPE_SHAPE, 0.4), wish.id, wish.cuisine), image: wish.image, credit: wish.credit });
  refuse(dish.contains, asker.avoid as Avoid[]);
  return dish;
}

export async function findIdeas(count: number, cuisines: string[], picked: string[], not: string[], asker: Asker, wish = ''): Promise<Idea[]> {
  const data = await ask(ideasPrompt(count, cuisines.join(', '), picked.join(', '), not.join(', '), asker, wish.slice(0, 160)), 'ideas', IDEAS_SHAPE, 0.8);
  const list: any[] = Array.isArray(data?.ideas) ? data.ideas : [];
  if (wish && !list.length) throw new Error('I only help with food. Tell me what you feel like eating.');
  const photos = await findPhotos(list.map((i) => words(i?.article)));
  const stamp = Date.now().toString(36);
  const ideas: Idea[] = list.map((i: any, n: number) => {
    const names = (Array.isArray(i?.foods) ? i.foods : []).map(words).filter(Boolean).slice(0, 6);
    const foods: Food[] = names.map((name: string) => readFood(name, 1, 'pcs').food).filter((f: Food, at: number, all: Food[]) => all.findIndex((x) => x.name === f.name) === at);
    return { id: `ai-${stamp}-${n}`, name: words(i?.name), cuisine: words(i?.cuisine) || cuisines[0] || '', minutes: clamp(i?.minutes ?? 30, 1, 600), foods, contains: containsOf(names, i?.contains), image: photos[n]?.uri, credit: photos[n]?.credit };
  });
  const good = ideas.filter((i) => i.name && i.foods.length && !i.contains.some((c) => (asker.avoid as Avoid[]).includes(c)));
  if (!good.length) throw new Error('No good idea this time. Please try again.');
  return good;
}

/** "2 fried eggs and 2 toast" becomes foods with amounts. Our own food table is used wherever it can be. */
export async function readEaten(said: string, asker: Asker): Promise<Plateful[]> {
  const data = await ask(eatenPrompt(said.slice(0, 200), asker.foods), 'eaten', EATEN_SHAPE, 0.1);
  const foods = (Array.isArray(data?.foods) ? data.foods : []).filter((f: any) => words(f?.name) && Number(f.amount) > 0).slice(0, 12).map((f: any): Plateful => {
    const { food, amount } = readFood(words(f.name), Number(f.amount), words(f.unit), true);
    if (food.per100) return { food, amount, ...nutritionOf([{ food, amount }], 1) };
    return { food, amount, kcal: clamp(f.kcal, 0, 3000), protein: clamp(f.protein, 0, 300), carbs: clamp(f.carbs, 0, 500), fat: clamp(f.fat, 0, 300), about: true };
  });
  if (!foods.length) throw new Error('I could not find any food in that. Try “2 eggs and a glass of milk”.');
  return foods;
}

export async function askAboutRecipe(dish: Dish, step: Step | undefined, question: string, asker: Asker): Promise<Answer> {
  const recipe = `${dish.name}: ${dish.ingredients.map((i) => `${i.food.name} ${formatAmount(i.amount, i.food.unit)}`).join(', ')}.\n${dish.steps.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`).join('\n')}`;
  const data = await ask(questionPrompt(recipe, step ? `${step.title}. ${step.text}` : '', question.slice(0, 300), asker), 'answer', ANSWER_SHAPE, 0.3);
  if (!words(data?.answer)) throw new Error(INCOMPLETE);
  const swaps: Swap[] = [];
  for (const s of Array.isArray(data.swaps) ? data.swaps.slice(0, 3) : []) {
    const from = dish.ingredients.find((i) => i.food.name.toLowerCase() === words(s?.from).toLowerCase())?.food ?? readFood(words(s?.from), 1, 'pcs').food;
    const { food, amount } = readFood(words(s?.to), Number(s?.amount), words(s?.unit), true);
    const allowed = !containsOf([food.name], []).some((c) => (asker.avoid as Avoid[]).includes(c));
    if (allowed && amount > 0 && from.id !== food.id && dish.ingredients.some((i) => i.food.id === from.id)) swaps.push({ from: from.id, to: food, amount });
  }
  return { answer: words(data.answer), swaps };
}

/** The same dish with the foods the user really has. Shopping, nutrition and the pantry then follow. */
export function applySwaps(dish: Dish, swaps: Swap[]): Dish {
  return swaps.reduce<Dish>((d, { from, to, amount }) => {
    if (!d.ingredients.some((i) => i.food.id === from)) return d;
    const ingredients = d.ingredients.filter((i) => i.food.id !== from && i.food.id !== to.id);
    const before = d.ingredients.find((i) => i.food.id === to.id)?.amount ?? 0;
    ingredients.splice(d.ingredients.findIndex((i) => i.food.id === from), 0, { food: to, amount: amount + before });
    const steps = d.steps.map((s) => ({ ...s, uses: [...new Set(s.uses.map((u) => (u === from ? to.id : u)))] }));
    const known = ingredients.every((i) => i.food.per100);
    return { ...d, ingredients, steps, ...(known ? nutritionOf(ingredients) : {}) };
  }, dish);
}

/** How many of the foods are at home, for the bar on a card. */
export function atHome(foods: Food[], entries: PantryEntry[]) {
  return foods.filter((f) => entries.some((e) => e.amount > 0 && e.food.name === f.name)).length;
}

export function coverage(dish: Dish, plates: number, entries: PantryEntry[]) {
  const needs = needsFor(dish, plates, entries);
  return { have: needs.filter((n) => n.state !== 'short').length, all: needs.length };
}
