import type { Dish, Scene, Step } from './dishes';

/** A dish as we write it down: the ingredients are one line, and the nutrition is worked out later. */
export type Draft = Omit<Dish, 'ingredients' | 'kcal' | 'protein' | 'carbs' | 'fat'> & { ingredients: string };

export const s = (scene: Scene, heat: number, minutes: number, title: string, uses: string, text: string, ready: string, watch: string): Step =>
  ({ scene, heat, minutes, title, uses: uses.split(' ').filter(Boolean), text, ready, watch });
