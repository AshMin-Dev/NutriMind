import type { AVOIDS, SCENES } from '../utils/prompts';
import { nutritionOf } from '../utils/nutrition';
import { CREDITS } from './credits';
import { FOODS, type Food } from './foods';
import { EAST } from './menu-east';
import { MORE } from './menu-more';
import { WEST } from './menu-west';
import { s, type Draft } from './step';

export type Avoid = (typeof AVOIDS)[number];
export type Scene = (typeof SCENES)[number];

export type Step = {
  title: string;
  text: string;
  scene: Scene;
  /** 0 none, 1 low, 2 medium, 3 high */
  heat: number;
  /** Length of the timer; 0 means there is none. */
  minutes: number;
  /** Ids of the foods that go in now. */
  uses: string[];
  ready: string;
  watch: string;
};

export type Dish = {
  id: string;
  cuisine: string;
  name: string;
  /** For "Enjoy your ..." */
  short: string;
  /** One sentence about the taste. */
  line: string;
  /** Other words people search for. */
  aliases: string[];
  /** A picture in the app, or the address of a real photo found for an AI dish. */
  image?: number | string;
  /** Who took the photo, when the licence asks for it. */
  credit?: string;
  minutes: number;
  /** Nutrition for one plate, worked out from the ingredients. */
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  when: ('breakfast' | 'main')[];
  contains: Avoid[];
  tools: string;
  /** Amounts for one plate. */
  ingredients: { food: Food; amount: number }[];
  steps: Step[];
  /** Made by AI for this user. */
  ai?: boolean;
};

/** Reads "rice 75, garlic 2 cloves, salt 0.5 tsp". Without a word the number is in the unit of the food. */
function need(text: string): Dish['ingredients'] {
  return text.split(',').map((part) => {
    const [id, count, word] = part.trim().split(' ');
    const food = FOODS.find((f) => f.id === id);
    if (!food) throw new Error(`Unknown food in a dish: ${id}`);
    const factor = word === 'tsp' ? food.spoon ?? 3 : word === 'tbsp' ? 3 * (food.spoon ?? 3) : word === 'cloves' ? 5 : food.count ? food.gramsPerPiece ?? 100 : 1;
    return { food, amount: Number(count) * factor };
  });
}

// Every recipe here was written and checked by hand. Photos: see assets/dishes/SOURCES.md.
const DRAFTS: Draft[] = [
  {
    id: 'biryani', cuisine: 'Pakistani', name: 'Chicken biryani', short: 'biryani', line: 'Layers of spiced chicken and fluffy rice, steamed together.', aliases: ['meat', 'Reis'],
    image: require('../assets/dishes/biryani.webp'), minutes: 75, when: ['main'], contains: ['Meat', 'Milk'], tools: 'A heavy pot with a tight lid, a second pot for the rice and a sieve.',
    ingredients: 'rice 85, chicken 180, onion 1, tomato 1, yoghurt 60, ginger 8, garlic 2 cloves, oil 1.5 tbsp, chillipowder 0.5 tsp, turmeric 0.25 tsp, corianderpowder 1 tsp, cumin 0.5 tsp, garammasala 0.5 tsp, coriander 4, salt 0.75 tsp',
    steps: [
      s('mix', 0, 15, 'Marinate the chicken', 'chicken yoghurt ginger garlic chillipowder turmeric corianderpowder', 'Grate the ginger and garlic. Cut the chicken into big pieces and mix it with the yoghurt, ginger, garlic, chilli, turmeric and ground coriander. Wash the rice until the water is clear, then let it soak in fresh water.', 'Every piece is coated and the rice grains have turned white.', 'Don’t skip soaking the rice. Dry grains break when they steam.'),
      s('fry', 2, 12, 'Brown the onions', 'onion oil', 'Slice the onion very thin. Fry it in the oil, stirring often. Take one third out for the top.', 'The onions are an even deep brown, like caramel.', 'They go from brown to burnt in seconds. Take them off the heat a little early.'),
      s('simmer', 2, 20, 'Cook the chicken', 'tomato cumin salt', 'Add the cumin, the chicken with its marinade, the chopped tomato and half of the salt. Fry for 5 minutes, then cover and simmer on low heat.', 'The chicken is white all the way through, and thick sauce is left at the bottom.', 'If the sauce is thin, take the lid off for the last minutes. A wet sauce makes mushy rice.'),
      s('boil', 3, 6, 'Half-cook the rice', 'rice', 'Boil plenty of water with the rest of the salt. Add the drained rice and drain it again after about 6 minutes.', 'A grain breaks easily but still has a firm, white middle.', 'Don’t cook it until soft. It finishes in the steam.'),
      s('rest', 1, 15, 'Layer and steam', 'garammasala coriander', 'Spread the rice over the chicken. Top with the brown onions, garam masala and chopped coriander. Put a clean towel under the lid, close it tightly and fold the ends up, away from the heat. Keep the heat as low as it goes.', 'Steam comes out when you open it and the rice stands up in long grains.', 'Don’t stir now. Lift it out from the side with a flat spoon, so you keep the layers.'),
    ],
  },
  {
    id: 'karahi', cuisine: 'Pakistani', name: 'Chicken karahi', short: 'karahi', line: 'Chicken in a thick tomato and ginger sauce, with fresh roti.', aliases: ['curry', 'meat', 'roti', 'Hähnchen'],
    image: require('../assets/dishes/karahi.webp'), minutes: 45, when: ['main'], contains: ['Meat', 'Gluten'], tools: 'A wide pan or wok, a flat pan and a rolling pin.',
    ingredients: 'chicken 220, tomato 3, garlic 3 cloves, ginger 15, flour 70, oil 1.5 tbsp, chillipowder 0.5 tsp, cumin 1 tsp, corianderpowder 1 tsp, pepper 0.25 tsp, garammasala 0.25 tsp, coriander 5, salt 0.75 tsp',
    steps: [
      s('mix', 0, 0, 'Make the dough', 'flour', 'Mix the flour with a pinch of salt and about 40 ml of water for each plate. Knead for 3 minutes and cover it. Grate the garlic and half of the ginger, cut the rest of the ginger into thin sticks, and halve the tomatoes.', 'The dough is soft and no longer sticks to your hands.', 'Add the water slowly. If it gets sticky, add a little more flour.'),
      s('fry', 3, 8, 'Brown the chicken', 'chicken oil garlic ginger', 'Heat the oil and fry the chicken pieces for 6 minutes. Then add the garlic and grated ginger for 2 minutes, stirring.', 'The chicken is golden outside and the raw garlic smell is gone.', 'Don’t fill the pan too much, or the chicken boils instead of browning.'),
      s('simmer', 2, 10, 'Melt the tomatoes', 'tomato salt', 'Put the tomatoes in with the cut side down, add the salt and cover. After 10 minutes pull off the loose skins with a fork.', 'The tomatoes fall apart when you press them.', 'No water needed. If it starts to stick, turn the heat down.'),
      s('fry', 3, 10, 'Reduce the sauce', 'chillipowder cumin corianderpowder pepper', 'Add the chilli, cumin, ground coriander and pepper. Turn up the heat and keep stirring and crushing the tomatoes.', 'The sauce is thick, the oil shows at the edge, and the biggest piece of chicken has no pink inside.', 'Stir all the time near the end. Thick sauce burns quickly.'),
      s('fry', 3, 0, 'Bake the rotis', '', 'Make small balls from the dough and roll them thin. Bake each one in a very hot, dry pan for about 1 minute per side, pressing with a cloth.', 'There are brown spots on both sides and the roti puffs up.', 'A pan that is not hot enough makes hard, dry roti.'),
      s('serve', 0, 0, 'Finish', 'garammasala coriander', 'Top the karahi with the garam masala, the ginger sticks and chopped coriander. Eat it straight from the pan with the rotis.', 'You smell fresh ginger.', 'Garam masala goes in at the very end. Long cooking makes it bitter.'),
    ],
  },
  {
    id: 'daalchawal', cuisine: 'Pakistani', name: 'Daal chawal', short: 'daal chawal', line: 'Soft red lentils with sizzling garlic and cumin, over rice.', aliases: ['dal', 'Linsen', 'Reis'],
    image: require('../assets/dishes/daal.webp'), minutes: 35, when: ['main'], contains: ['Milk'], tools: 'Two pots with lids and a small pan.',
    ingredients: 'redlentils 70, rice 75, tomato 1, onion 0.5, garlic 2 cloves, butter 2 tsp, oil 1 tsp, turmeric 0.25 tsp, chillipowder 0.25 tsp, cumin 0.5 tsp, coriander 3, salt 0.5 tsp',
    steps: [
      s('chop', 0, 0, 'Wash and chop', '', 'Wash the lentils and the rice separately until the water is almost clear. Chop the tomato and onion small. Slice the garlic thin.', 'The water over the lentils is no longer cloudy.', 'Unwashed lentils foam a lot and boil over.'),
      s('simmer', 2, 20, 'Simmer the lentils', 'redlentils tomato onion turmeric', 'Put the lentils, tomato, onion and turmeric in a pot with 300 ml of water for each plate. Bring to the boil, spoon off the foam, then simmer half covered.', 'The lentils have lost their shape and look creamy when you stir.', 'If it gets too thick, add hot water, not cold.'),
      s('boil', 1, 12, 'Cook the rice', 'rice', 'Start this while the lentils simmer. Put the rice in a pot with 150 ml of water for each plate and a pinch of salt. Bring to the boil, cover and turn to the lowest heat.', 'All the water is gone and the rice is soft.', 'Don’t lift the lid. Let it rest for 5 minutes after cooking.'),
      s('mix', 1, 0, 'Season the lentils', 'salt chillipowder', 'Stir the salt and chilli into the lentils and whisk for a few seconds.', 'It runs slowly off the spoon, like thick soup.', 'Add salt only now. Salted early, lentils stay hard longer.'),
      s('fry', 2, 2, 'Make the tarka', 'butter oil garlic cumin', 'Melt the butter with the oil in the small pan. Add the cumin, wait 10 seconds, then add the garlic and stir.', 'The garlic is light gold and the cumin smells nutty.', 'Stop at light gold. It keeps getting darker in the hot fat.'),
      s('serve', 0, 0, 'Pour and serve', 'coriander', 'Pour the hot tarka over the lentils right away. Top with chopped coriander and serve with the rice.', 'It sizzles loudly when it hits the lentils.', 'Keep your face back, hot fat can spit.'),
    ],
  },
  {
    id: 'paratha', cuisine: 'Pakistani', name: 'Cheese paratha', short: 'paratha', line: 'Crisp, flaky flatbread with melted cheese and a little chilli.', aliases: ['bread', 'roti', 'Käse', 'Brot'],
    image: require('../assets/dishes/paratha.webp'), minutes: 35, when: ['breakfast', 'main'], contains: ['Gluten', 'Milk'], tools: 'A flat pan, a rolling pin and a grater.',
    ingredients: 'flour 100, cheddar 45, chilliflakes 0.25 tsp, oil 2 tsp, salt 0.25 tsp',
    steps: [
      s('mix', 0, 15, 'Make the dough', 'flour salt', 'Mix the flour and salt with about 60 ml of water for each plate. Knead for 5 minutes, cover and let it rest.', 'The dough is smooth, and a dent springs back slowly.', 'Don’t skip the rest. Tired dough tears when you roll it.'),
      s('chop', 0, 0, 'Prepare the filling', 'cheddar chilliflakes', 'Grate the cheese and mix it with the chilli flakes.', 'The cheese is fine and loose.', 'Big lumps of cheese poke holes in the dough.'),
      s('mix', 0, 0, 'Fill and roll', '', 'Roll a ball of dough to the size of your hand. Put the cheese in the middle, pull the edges together and pinch them shut. Turn it over and roll gently until it is about as thin as a pencil.', 'It is round, flat and the cheese stays inside.', 'Press lightly from the middle outwards. If cheese comes out, cover the hole with flour.'),
      s('fry', 2, 6, 'Fry until crisp', 'oil', 'Bake the paratha in a dry pan for 1 minute per side. Then brush it with oil and fry each side for 2 minutes more, pressing it down.', 'Both sides are golden with brown spots, and the edges are crisp.', 'Too much heat burns the outside while the dough stays raw.'),
    ],
  },
  {
    id: 'omelette', cuisine: 'Pakistani', name: 'Masala omelette', short: 'omelette', line: 'A quick, spicy omelette with onion, tomato and coriander.', aliases: ['anda', 'Eier', 'Omelett'],
    image: require('../assets/dishes/omelette.webp'), minutes: 12, when: ['breakfast', 'main'], contains: ['Eggs', 'Milk'], tools: 'A non-stick pan, a bowl and a fork.',
    ingredients: 'eggs 3, onion 0.5, tomato 0.5, cheddar 15, coriander 4, oil 2 tsp, chillipowder 0.25 tsp, turmeric 0.125 tsp, salt 0.25 tsp',
    steps: [
      s('chop', 0, 0, 'Chop small', 'onion tomato coriander', 'Chop the onion very small. Take the wet seeds out of the tomato and chop the rest. Chop the coriander and grate the cheese.', 'Everything is smaller than a pea.', 'Wet tomato seeds make the omelette soggy.'),
      s('mix', 0, 0, 'Beat the eggs', 'eggs chillipowder turmeric salt', 'Beat the eggs with the spices and salt for 30 seconds. Stir in the vegetables.', 'You see small bubbles and no streaks of egg white.', 'Fry it right away. Salted vegetables start to lose water.'),
      s('fry', 2, 3, 'Fry the first side', 'oil', 'Heat the oil, pour everything in and spread it out. Leave it alone for a moment, then loosen the edge.', 'The edge is golden and the top is almost set.', 'High heat makes it rubbery. Medium is enough.'),
      s('fry', 2, 2, 'Turn and finish', 'cheddar', 'Turn it over with a plate or a wide spatula. Sprinkle the cheese on top and fold it.', 'No liquid egg comes out when you press the middle.', 'Not sure about turning? Cover the pan for 2 minutes instead.'),
    ],
  },
  {
    id: 'chickencurry', cuisine: 'Indian', name: 'Chicken curry with rice', short: 'chicken curry', line: 'A homely, gently spiced curry with yoghurt and tomato.', aliases: ['salan', 'meat', 'Hähnchen', 'Reis'],
    image: require('../assets/dishes/curry.webp'), minutes: 50, when: ['main'], contains: ['Meat', 'Milk'], tools: 'A wide pot with a lid and a small pot for the rice.',
    ingredients: 'chicken 180, rice 75, onion 1, tomato 1.5, yoghurt 50, garlic 2 cloves, ginger 8, oil 1 tbsp, turmeric 0.25 tsp, chillipowder 0.5 tsp, corianderpowder 1 tsp, cumin 0.5 tsp, garammasala 0.25 tsp, salt 0.75 tsp',
    steps: [
      s('chop', 0, 0, 'Prepare everything', '', 'Chop the onion small, grate the garlic and ginger, chop the tomatoes and cut the chicken into big pieces. Wash the rice.', 'Everything stands ready in small bowls.', 'Use a separate board and knife for the raw chicken, and wash your hands.'),
      s('fry', 2, 10, 'Brown the onions', 'oil cumin onion', 'Heat the oil, add the cumin, and after 10 seconds the onion. Stir often.', 'The onions are golden brown, not just soft.', 'This is where the taste comes from. Don’t rush it.'),
      s('fry', 2, 6, 'Fry the spices', 'garlic ginger turmeric chillipowder corianderpowder tomato', 'Stir in the garlic and ginger for 1 minute. Add the turmeric, chilli and ground coriander, then the tomatoes.', 'The tomatoes are soft and the oil shows at the edge.', 'If the spices stick, add a spoon of water. Burnt spices taste bitter.'),
      s('simmer', 1, 25, 'Simmer the chicken', 'chicken yoghurt salt', 'Add the chicken and salt and turn the pieces for 3 minutes. Take the pot off the heat, stir in the yoghurt, add 100 ml of water for each plate and put it back, covered.', 'The thickest piece has no pink inside, and clear juice runs out.', 'Yoghurt splits when it is too hot. Stir it in slowly, off the heat.'),
      s('boil', 1, 12, 'Cook the rice', 'rice', 'Start this when the curry needs 15 more minutes. Add 150 ml of water for each plate and a pinch of salt, bring to the boil, cover and turn to the lowest heat.', 'The water is gone and the grains are soft.', 'Leave the lid on for 5 minutes after cooking.'),
      s('serve', 0, 0, 'Finish', 'garammasala', 'Stir the garam masala into the curry, let it stand for 2 minutes and serve.', 'The sauce covers the back of a spoon.', 'Too thin? Cook it without the lid for a few minutes.'),
    ],
  },
  {
    id: 'cholechawal', cuisine: 'Indian', name: 'Chole chawal', short: 'chole chawal', line: 'Chickpeas in a dark, tangy sauce with white rice.', aliases: ['chana', 'Kichererbsen', 'Reis'],
    image: require('../assets/dishes/cholechawal.webp'), minutes: 40, when: ['main'], contains: [], tools: 'A wide pan and a pot with a lid.',
    ingredients: 'chickpeas 150, rice 75, onion 1, tomato 1.5, garlic 2 cloves, ginger 8, oil 1 tbsp, cumin 0.5 tsp, corianderpowder 1 tsp, turmeric 0.25 tsp, chillipowder 0.5 tsp, garammasala 0.25 tsp, lemon 0.25, coriander 3, salt 0.5 tsp',
    steps: [
      s('chop', 0, 0, 'Prepare everything', '', 'Chop the onion small. Grate the garlic, ginger and tomatoes. Drain and rinse the cooked chickpeas, and wash the rice.', 'The grated tomato looks like a thick juice.', 'Dry chickpeas need a night in water and an hour of boiling first. This recipe uses cooked ones.'),
      s('fry', 2, 10, 'Brown the onion', 'oil cumin onion', 'Heat the oil, add the cumin for 10 seconds, then fry the onion, stirring often.', 'The onion is deep golden brown.', 'Pale onions make a pale, sweet sauce. Give them time.'),
      s('fry', 2, 8, 'Build the sauce', 'garlic ginger tomato corianderpowder turmeric chillipowder', 'Add the garlic and ginger for 1 minute, then the tomato and the ground spices. Keep stirring.', 'The sauce is thick and the oil separates at the edge.', 'Add a splash of water if it sticks.'),
      s('simmer', 1, 15, 'Simmer the chickpeas', 'chickpeas salt', 'Add the chickpeas, the salt and 100 ml of water for each plate. Crush a few chickpeas against the pan and simmer.', 'The sauce is creamy and holds on to the chickpeas.', 'Crushing a few is the trick. Without it the sauce stays watery.'),
      s('boil', 1, 12, 'Cook the rice', 'rice', 'Start this together with the simmering. Add 150 ml of water for each plate and a pinch of salt, bring to the boil, cover and cook on the lowest heat.', 'The water is gone and the grains are soft.', 'Don’t lift the lid while it cooks.'),
      s('serve', 0, 0, 'Finish', 'garammasala lemon coriander', 'Stir in the garam masala and the lemon juice. Serve with the rice and chopped coriander.', 'It tastes a little sour and fresh at the end.', 'Taste before you add more salt. Lemon makes it taste saltier.'),
    ],
  },
  {
    id: 'chanamasala', cuisine: 'Indian', name: 'Chana masala with roti', short: 'chana masala', line: 'Spicy chickpeas with soft bread straight from the pan.', aliases: ['curry', 'bread', 'Kichererbsen'],
    image: require('../assets/dishes/chana.webp'), minutes: 40, when: ['main'], contains: ['Gluten'], tools: 'A wide pan, a flat pan and a rolling pin.',
    ingredients: 'chickpeas 150, flour 80, onion 1, tomato 1, garlic 2 cloves, ginger 8, oil 1 tbsp, cumin 0.5 tsp, corianderpowder 1 tsp, turmeric 0.25 tsp, chillipowder 0.5 tsp, garammasala 0.25 tsp, salt 0.5 tsp',
    steps: [
      s('mix', 0, 0, 'Make the dough', 'flour', 'Mix the flour with a pinch of salt and about 45 ml of water for each plate. Knead for 4 minutes and cover it while you cook.', 'The dough is soft and smooth.', 'Sticky is easy to fix with flour. Dry dough makes hard roti.'),
      s('fry', 2, 10, 'Brown the onion', 'oil cumin onion', 'Chop the onion small. Heat the oil, add the cumin for 10 seconds, then the onion.', 'The onion is golden brown.', 'Stir more often near the end, so the edges don’t burn.'),
      s('fry', 2, 7, 'Build the sauce', 'garlic ginger tomato corianderpowder turmeric chillipowder', 'Add the grated garlic and ginger for 1 minute. Then add the chopped tomato and the ground spices.', 'The tomato has melted and the oil shows at the edge.', 'Add a spoon of water if the spices stick.'),
      s('simmer', 1, 12, 'Simmer the chickpeas', 'chickpeas salt garammasala', 'Add the cooked, drained chickpeas, the salt and 100 ml of water for each plate. Crush a few of them. Stir in the garam masala at the end.', 'The sauce is thick enough to pick up with bread.', 'Too thin? Crush a few more chickpeas.'),
      s('fry', 3, 0, 'Bake the rotis', '', 'Roll small balls of dough very thin. Bake each one in a very hot, dry pan for about 1 minute per side.', 'Brown spots on both sides, and it puffs up.', 'Keep the finished ones in a clean towel, so they stay soft.'),
    ],
  },
  {
    id: 'shakshuka', cuisine: 'Middle Eastern', name: 'Shakshuka', short: 'shakshuka', line: 'Eggs cooked softly in a warm tomato and pepper sauce.', aliases: ['anda', 'Eier', 'Tomaten'],
    image: require('../assets/dishes/shakshuka.webp'), minutes: 35, when: ['breakfast', 'main'], contains: ['Eggs', 'Milk'], tools: 'A wide pan with a lid.',
    ingredients: 'eggs 2, tomato 4, bellpepper 0.5, onion 0.5, garlic 2 cloves, feta 35, oliveoil 1 tbsp, cumin 0.5 tsp, paprika 1 tsp, chilliflakes 0.25 tsp, parsley 4, salt 0.25 tsp',
    steps: [
      s('chop', 0, 0, 'Chop the vegetables', '', 'Chop the onion, pepper and tomatoes into small cubes. Slice the garlic thin.', 'The cubes are about as big as a chickpea.', 'Keep the tomato juice. It becomes the sauce.'),
      s('fry', 2, 8, 'Soften the vegetables', 'oliveoil onion bellpepper', 'Fry the onion and pepper in the oil, stirring now and then.', 'Both are soft and the onion is see-through.', 'Crunchy peppers stay crunchy in the sauce, so give them the full time.'),
      s('fry', 2, 1, 'Wake up the spices', 'garlic cumin paprika chilliflakes', 'Add the garlic, cumin, paprika and chilli flakes and stir for 1 minute.', 'It smells warm and a little smoky.', 'Paprika burns fast. Have the tomatoes ready.'),
      s('simmer', 2, 14, 'Cook the sauce', 'tomato salt', 'Add the tomatoes and salt. Let it bubble without a lid and crush the tomatoes with your spoon.', 'A line drawn with the spoon stays open for a moment.', 'Too watery? The eggs will sink. Cook it longer.'),
      s('simmer', 1, 6, 'Add the eggs', 'eggs', 'Make a small well for each egg and break it in. Cover the pan and turn the heat down.', 'The whites are firm and the yolks still move a little.', 'They keep cooking in the hot sauce. For firm yolks, wait 3 more minutes.'),
      s('serve', 0, 0, 'Finish', 'feta parsley', 'Crumble the feta on top, add chopped parsley and bring the pan to the table.', 'The feta is warm but not melted.', 'Feta is salty. Taste before you add more salt.'),
    ],
  },
  {
    id: 'spaghetti', cuisine: 'Italian', name: 'Tomato spaghetti', short: 'spaghetti', line: 'A slow, sweet tomato sauce with garlic and a little chilli.', aliases: ['noodles', 'Nudeln', 'Tomaten'],
    image: require('../assets/dishes/spaghetti.webp'), minutes: 35, when: ['main'], contains: ['Gluten', 'Milk'], tools: 'A wide pan, a big pot, a knife and a cup.',
    ingredients: 'pasta 100, tomato 3, tomatopaste 1 tbsp, onion 0.5, garlic 2 cloves, oliveoil 1 tbsp, chilliflakes 0.25 tsp, oregano 0.5 tsp, sugar 0.25 tsp, parmesan 10, salt 1.5 tsp',
    steps: [
      s('chop', 0, 0, 'Chop everything first', '', 'Cut the onion into small cubes. Slice the garlic thin. Chop the tomatoes into rough pieces and keep all the juice.', 'The onion cubes are about as big as a pea, so they cook evenly.', 'Don’t crush the garlic. Tiny bits burn much faster than slices.'),
      s('fry', 1, 8, 'Soften the onion', 'oliveoil onion', 'Warm the oil in the wide pan for one minute. Add the onion and a pinch of the salt. Stir every minute or so and let it take its time.', 'The onion is soft and see-through, and smells sweet.', 'If the edges turn brown, the pan is too hot. Lower the heat and add a spoon of water.'),
      s('fry', 2, 2, 'Wake up the garlic', 'garlic chilliflakes tomatopaste', 'Add the garlic, chilli flakes and tomato paste. Keep stirring, and press the paste flat against the pan.', 'The paste turns from bright red to a darker brick red.', 'Garlic burns in seconds and then tastes bitter. Don’t walk away here.'),
      s('simmer', 1, 15, 'Let the sauce simmer', 'tomato oregano sugar', 'Add the tomatoes with their juice, the oregano and the sugar. Put a lid on, half open, and stir now and then.', 'The sauce is thick. Pull a spoon through it and the line stays open for a moment.', 'If it gets dry before the tomatoes fall apart, add a splash of water.'),
      s('boil', 3, 9, 'Boil the pasta', 'pasta salt', 'Start this when the sauce still needs 10 minutes. Boil a big pot of water, add the rest of the salt, then the pasta. Stir in the first minute.', 'Bite one: soft outside, still a little firm in the middle.', 'Before you drain it, save one cup of the cooking water. You need it next.'),
      s('serve', 2, 1, 'Bring it together', 'parmesan', 'Put the pasta into the sauce with a few spoons of the cooking water. Turn it over and over for one minute. Serve right away with the parmesan on top.', 'The sauce shines and sticks to the pasta instead of lying in the pan.', 'Add the water slowly. You can add more, but you can’t take it out.'),
    ],
  },
  {
    id: 'pizza', cuisine: 'Italian', name: 'Pizza margherita', short: 'pizza', line: 'Crisp edges, sweet tomato, soft mozzarella and fresh basil.', aliases: ['Käse', 'cheese'],
    image: require('../assets/dishes/pizza.webp'), minutes: 100, when: ['main'], contains: ['Gluten', 'Milk'], tools: 'A big bowl, a baking tray and a very hot oven.',
    ingredients: 'flour 140, yeast 0.5 tsp, sugar 0.25 tsp, oliveoil 2 tsp, tinnedtomato 80, mozzarella 90, oregano 0.25 tsp, basil 3, salt 0.5 tsp',
    steps: [
      s('mix', 0, 8, 'Knead the dough', 'flour yeast sugar salt', 'Mix the flour, yeast, sugar and most of the salt. Add about 90 ml of lukewarm water and half of the oil for each plate. Knead for 8 minutes.', 'The dough is smooth and springs back when you press it.', 'Hot water kills yeast. It should feel like your hand, not warmer.'),
      s('rest', 0, 60, 'Let it rise', '', 'Cover the bowl with a damp towel and leave it in a warm place.', 'The dough is about twice as big.', 'A cold kitchen only means more time. Wait for the size, not the clock.'),
      s('bake', 3, 20, 'Heat the oven', '', 'Set the oven to its highest heat, at least 240 °C, with the tray inside. Do this 20 minutes before the dough is ready. Tear the mozzarella and let it drain.', 'The tray is as hot as the oven.', 'A cold tray gives a soft, pale bottom.'),
      s('mix', 0, 0, 'Shape and top', 'tinnedtomato oregano mozzarella', 'Press the dough out on baking paper with your fingers, from the middle to the edge. Mix the tomatoes with the oregano and the rest of the salt. Spread them thin and add the mozzarella.', 'The base is thin and the edge is a little thicker.', 'Less sauce is better. Too much makes it soggy.'),
      s('bake', 3, 10, 'Bake', '', 'Slide the pizza with its paper onto the hot tray.', 'The edge has dark brown spots and the cheese bubbles.', 'Look after 7 minutes. Every oven is different.'),
      s('serve', 0, 0, 'Finish', 'basil oliveoil', 'Add the basil leaves and the rest of the oil. Wait 2 minutes, then cut.', 'The cheese no longer runs away when you cut.', 'Basil goes on after baking, or it turns black.'),
    ],
  },
  {
    id: 'vegrice', cuisine: 'Chinese', name: 'Vegetable fried rice', short: 'fried rice', line: 'Hot, savoury rice with crunchy carrots and spring onions.', aliases: ['Reis', 'Gemüse'],
    image: require('../assets/dishes/vegrice.webp'), minutes: 30, when: ['main'], contains: ['Gluten'], tools: 'A wok or wide pan and a pot.',
    ingredients: 'rice 85, carrot 1, springonion 2, peas 40, garlic 2 cloves, oil 1 tbsp, soysauce 1 tbsp, pepper 0.125 tsp, salt 0.125 tsp',
    steps: [
      s('boil', 1, 12, 'Cook the rice', 'rice', 'Wash the rice. Add 130 ml of water for each plate, bring to the boil, cover and cook on the lowest heat.', 'The water is gone and the grains are just soft.', 'Cold rice from yesterday is even better. Keep it in the fridge and use it within one day.'),
      s('rest', 0, 5, 'Cool it and chop', '', 'Spread the rice on a plate, so the steam can leave. Cut the carrot into small cubes, slice the spring onions and chop the garlic.', 'The grains feel dry and don’t stick together.', 'Wet, hot rice turns to mush in the pan.'),
      s('fry', 3, 4, 'Fry the vegetables', 'oil carrot peas garlic', 'Heat the oil until it shimmers. Fry the carrots and peas for 3 minutes, then add the garlic for 1 minute.', 'The carrots are bright orange and still have a bite.', 'Keep everything moving, the pan is very hot.'),
      s('fry', 3, 4, 'Fry the rice', 'soysauce pepper salt', 'Add the rice and press out the lumps. Pour the soy sauce around the edge of the pan, season and toss.', 'Every grain has colour and some are a little crisp.', 'Fry at most two plates at a time, or it steams instead of frying.'),
      s('serve', 0, 0, 'Finish', 'springonion', 'Take the pan off the heat and stir in the spring onions.', 'The green is still bright.', 'Taste before adding salt. Soy sauce is already salty.'),
    ],
  },
  {
    id: 'chowmein', cuisine: 'Chinese', name: 'Beef chow mein', short: 'chow mein', line: 'Springy noodles with tender beef and crisp cabbage.', aliases: ['noodles', 'Nudeln', 'Rind'],
    image: require('../assets/dishes/chowmein.webp'), minutes: 30, when: ['main'], contains: ['Meat', 'Gluten', 'Eggs'], tools: 'A wok or wide pan, a pot and a small bowl.',
    ingredients: 'eggnoodles 90, beef 120, cabbage 80, carrot 0.5, springonion 2, garlic 2 cloves, ginger 5, soysauce 1.5 tbsp, sugar 0.5 tsp, oil 1 tbsp, pepper 0.25 tsp',
    steps: [
      s('chop', 0, 10, 'Slice and marinate', 'beef soysauce', 'Slice the beef very thin, across the lines in the meat. Mix it with one third of the soy sauce. Cut the cabbage and carrot into thin strips, the spring onions into finger-long pieces, and chop the garlic and ginger.', 'The slices are as thin as a coin.', 'Put the beef in the freezer for 15 minutes first. Firm meat is easier to slice.'),
      s('boil', 3, 4, 'Cook the noodles', 'eggnoodles', 'Boil the noodles for 1 minute less than the packet says. Rinse them cold and drain well.', 'They are bendy but still firm.', 'Wet noodles stick to the pan. Shake them dry.'),
      s('fry', 3, 2, 'Sear the beef', 'oil', 'Heat half of the oil until it shimmers. Spread the beef out, leave it for 1 minute, turn it and take it out.', 'It is brown outside and just cooked.', 'Don’t cook it longer. It goes back into the pan later.'),
      s('fry', 3, 3, 'Fry the vegetables', 'garlic ginger cabbage carrot', 'Add the rest of the oil, then the garlic and ginger for 20 seconds, then the cabbage and carrot.', 'The vegetables shine and still crunch.', 'If water collects, the heat is too low.'),
      s('fry', 3, 3, 'Toss everything', 'sugar pepper springonion', 'Add the noodles, beef, spring onions, sugar, pepper and the rest of the soy sauce. Lift and turn with two spoons.', 'The noodles are evenly brown and steaming hot.', 'Lift, don’t stir, or the noodles break.'),
    ],
  },
  {
    id: 'padthai', cuisine: 'Thai', name: 'Prawn pad thai', short: 'pad thai', line: 'Sweet, sour and salty noodles with prawns and peanuts.', aliases: ['noodles', 'shrimp', 'Garnelen', 'Nudeln'],
    image: require('../assets/dishes/padthai.webp'), minutes: 35, when: ['main'], contains: ['Fish', 'Eggs', 'Nuts'], tools: 'A wok or wide pan, a bowl and a small cup.',
    ingredients: 'ricenoodles 80, prawns 120, eggs 1, beansprouts 60, springonion 2, garlic 2 cloves, peanuts 15, lime 1, fishsauce 1.5 tbsp, sugar 1 tbsp, chilliflakes 0.25 tsp, oil 1 tbsp',
    steps: [
      s('rest', 0, 20, 'Soak the noodles', 'ricenoodles', 'Cover the noodles with warm water, not boiling. Meanwhile chop the garlic and peanuts and cut the spring onions into finger-long pieces.', 'The noodles bend easily but are still firm in the middle.', 'Boiled noodles turn to glue in the pan. Only soak them.'),
      s('mix', 0, 0, 'Mix the sauce', 'fishsauce sugar lime', 'Stir the fish sauce, the sugar and the juice of three quarters of the lime until the sugar is gone.', 'It tastes strong: salty, sour and sweet at once.', 'Too strong is right. The noodles soften the taste.'),
      s('fry', 3, 3, 'Cook the prawns', 'oil prawns garlic', 'Heat the oil and fry the prawns for 1 minute per side. Add the garlic for the last 30 seconds, then take everything out.', 'The prawns are pink all over and curled like a C.', 'Curled into a tight O means overcooked and rubbery.'),
      s('fry', 3, 4, 'Fry the noodles', '', 'Put the drained noodles and the sauce in the pan. Toss until the sauce is soaked up.', 'The noodles are soft and glossy, and the pan is almost dry.', 'Still hard? Add 2 spoons of water and keep tossing.'),
      s('fry', 3, 2, 'Add the egg', 'eggs springonion beansprouts', 'Push the noodles aside, break in the egg and stir until it sets. Add the prawns, spring onions and bean sprouts and toss for 1 minute.', 'There is no wet egg left and the sprouts are hot.', 'Cook bean sprouts until steaming hot. Raw ones can carry germs.'),
      s('serve', 0, 0, 'Finish', 'peanuts chilliflakes', 'Top with the peanuts and chilli flakes. Serve with the last piece of lime.', 'You taste crunchy, soft, sour and sweet in one bite.', 'Serve right away. Rice noodles stick together when they cool.'),
    ],
  },
  {
    id: 'ramen', cuisine: 'Japanese', name: 'Pork ramen', short: 'ramen', line: 'Noodles in a deep miso broth with pork and a soft egg.', aliases: ['noodle soup', 'miso', 'Suppe'],
    image: require('../assets/dishes/ramen.webp'), minutes: 40, when: ['main'], contains: ['Meat', 'Pork', 'Eggs', 'Gluten'], tools: 'Two pots and a pan.',
    ingredients: 'eggnoodles 90, pork 120, eggs 1, sweetcorn 30, springonion 1, garlic 2 cloves, ginger 8, misopaste 1.5 tbsp, soysauce 1 tbsp, stock 1 tsp, oil 2 tsp, chilliflakes 0.25 tsp',
    steps: [
      s('boil', 3, 7, 'Boil the eggs', 'eggs', 'Lower the eggs into boiling water. After the timer put them into ice-cold water and peel them.', 'The white is firm and the yolk is like thick honey.', 'For small children, older people or in pregnancy, boil the eggs for 10 minutes.'),
      s('fry', 3, 8, 'Fry the pork', 'pork oil soysauce', 'Slice the pork half a finger thick. Fry it in the oil for about 3 minutes per side. Add the soy sauce at the end and turn the meat in it.', 'It is brown and shiny, and the thickest slice has no pink inside.', 'Add the soy sauce late, because it burns.'),
      s('simmer', 1, 12, 'Cook the broth', 'garlic ginger chilliflakes stock', 'Chop the garlic and ginger and fry them for 1 minute in a pot with a little fat from the pork. Add the chilli flakes, the stock powder and 400 ml of water for each plate. Simmer.', 'The broth smells of ginger and is steaming.', 'Don’t salt it. The miso comes next.'),
      s('mix', 0, 0, 'Stir in the miso', 'misopaste', 'Take the pot off the heat. Mix the miso with a ladle of broth in a cup until smooth, then pour it back.', 'There are no lumps, and the broth is cloudy.', 'Don’t boil miso. It loses its taste.'),
      s('boil', 3, 3, 'Cook the noodles', 'eggnoodles', 'Cook the noodles in a separate pot, 1 minute less than the packet says. Drain them.', 'They are still springy when you bite.', 'Cooked in the broth, they make it thick and starchy.'),
      s('serve', 0, 0, 'Fill the bowl', 'sweetcorn springonion', 'Put the noodles in a bowl and pour the hot broth over them. Top with pork, the halved egg, sweetcorn and sliced spring onion.', 'The noodles are covered and everything is hot.', 'Eat it right away. Noodles keep soaking up broth.'),
    ],
  },
  {
    id: 'tacos', cuisine: 'Mexican', name: 'Street tacos', short: 'tacos', line: 'Warm tortillas with spiced beef, fresh salsa and lime.', aliases: ['beef', 'mince', 'Hackfleisch'],
    image: require('../assets/dishes/tacos.webp'), minutes: 25, when: ['main'], contains: ['Meat', 'Gluten'], tools: 'A wide pan, a dry flat pan and a bowl.',
    ingredients: 'tortilla 3, mincedbeef 130, tomato 1, onion 0.5, lettuce 0.125, coriander 6, lime 0.5, garlic 1 cloves, oil 1 tsp, cumin 0.5 tsp, paprika 1 tsp, chillipowder 0.25 tsp, oregano 0.25 tsp, salt 0.5 tsp',
    steps: [
      s('chop', 0, 0, 'Chop the toppings', 'lettuce', 'Chop the onion and tomato very small. Cut the lettuce into thin strips, and chop the coriander and garlic.', 'The pieces are small enough to stay in a taco.', 'Dry the lettuce well, or the taco gets wet.'),
      s('mix', 0, 0, 'Mix the salsa', 'tomato onion coriander lime', 'Mix the tomato with half of the onion, half of the coriander, half of the lime juice and a pinch of salt.', 'Some juice collects at the bottom after a few minutes.', 'Drain off the juice before you fill the tacos.'),
      s('fry', 3, 8, 'Brown the beef', 'mincedbeef oil', 'Heat the oil and press the beef flat into the pan. Leave it for 3 minutes, then break it up and fry on.', 'It is dark brown with crisp bits, and no pink is left.', 'Stirring too early makes it grey and watery.'),
      s('fry', 2, 3, 'Add the spices', 'garlic cumin paprika chillipowder oregano salt', 'Add the rest of the onion, the garlic, the spices, the salt and 2 spoons of water for each plate.', 'The water is gone and the meat is glossy.', 'The water stops the spices from burning.'),
      s('fry', 3, 0, 'Warm the tortillas', 'tortilla', 'Heat each tortilla in a dry, hot pan for about 30 seconds per side. Keep them in a towel.', 'They are soft, warm and have a few brown spots.', 'Cold tortillas break when you fold them.'),
      s('serve', 0, 0, 'Fill and eat', '', 'Fill the tortillas with beef, salsa and lettuce. Finish with the rest of the coriander and lime.', 'You can still close the taco.', 'Less filling is more. Make a second one instead.'),
    ],
  },
  {
    id: 'greeksalad', cuisine: 'Greek', name: 'Greek salad', short: 'salad', line: 'Juicy tomatoes, cucumber, olives and a big piece of feta.', aliases: ['Salat', 'feta'],
    image: require('../assets/dishes/greeksalad.webp'), minutes: 15, when: ['main'], contains: ['Milk'], tools: 'A big bowl and a knife.',
    ingredients: 'tomato 2, cucumber 0.5, onion 0.25, bellpepper 0.5, olives 30, feta 80, oliveoil 1.5 tbsp, vinegar 1 tsp, oregano 0.5 tsp, salt 0.25 tsp',
    steps: [
      s('chop', 0, 0, 'Cut the vegetables', 'cucumber bellpepper', 'Cut the tomatoes into wedges, the cucumber into thick half moons and the pepper into rings. Slice the onion very thin.', 'The pieces are big enough for a fork.', 'Onion too sharp? Put it in cold water for 5 minutes.'),
      s('mix', 0, 5, 'Salt the tomatoes', 'tomato onion salt', 'Put the tomatoes and onion in the bowl, sprinkle with the salt and wait.', 'There is some tomato juice at the bottom. It becomes your dressing.', 'Use little salt. Feta and olives bring a lot.'),
      s('mix', 0, 0, 'Dress the salad', 'oliveoil vinegar olives', 'Add the cucumber, pepper, olives, vinegar and most of the oil. Mix gently with your hands or two spoons.', 'Everything shines a little.', 'Add the dressing just before you eat, or it gets watery.'),
      s('serve', 0, 0, 'Add the feta', 'feta oregano', 'Put the feta on top in one piece. Sprinkle with the oregano and the rest of the oil. Eat it with bread if you like.', 'The feta is still whole.', 'Feta tastes better when it is not ice cold. Take it out 10 minutes earlier.'),
    ],
  },
  {
    id: 'schnitzel', cuisine: 'German', name: 'Schnitzel with potatoes', short: 'schnitzel', line: 'Thin, crisp pork with golden potatoes and lemon.', aliases: ['meat', 'Kartoffeln'],
    image: require('../assets/dishes/schnitzel.webp'), minutes: 45, when: ['main'], contains: ['Meat', 'Pork', 'Eggs', 'Gluten'], tools: 'Two wide pans, a pot, three flat plates and something heavy and flat.',
    ingredients: 'pork 150, potato 2, eggs 0.5, flour 15, breadcrumbs 35, oil 2 tbsp, lemon 0.25, parsley 4, pepper 0.125 tsp, salt 0.75 tsp',
    steps: [
      s('boil', 2, 15, 'Boil the potatoes', 'potato', 'Peel the potatoes, cut them into thick slices and start them in cold water with half of the salt. Drain them and let the steam out.', 'A knife goes in, but the slices don’t fall apart.', 'Wet potatoes don’t get crisp. Let them dry for 5 minutes.'),
      s('mix', 0, 0, 'Pound the meat', 'pork pepper salt', 'Put the pork between two sheets of baking paper. Beat it with a small pan until it is as thin as your little finger. Season both sides.', 'It is the same thickness everywhere.', 'Thick parts stay raw while thin parts dry out.'),
      s('mix', 0, 0, 'Bread it', 'flour eggs breadcrumbs', 'Turn the meat in flour and shake it off. Pull it through the beaten egg, then lay it in the breadcrumbs and turn it.', 'It is covered everywhere with a loose coat.', 'Don’t press the crumbs on. Loose crumbs puff up and get crisp.'),
      s('fry', 2, 10, 'Fry the potatoes', '', 'Fry the potato slices in one third of the oil. Turn them only once or twice.', 'Both sides are golden and crisp.', 'Leave them alone. They only stick while they are not brown yet.'),
      s('fry', 3, 6, 'Fry the schnitzel', 'oil', 'Heat the rest of the oil in the other pan. It is ready when a crumb sizzles right away. Fry about 3 minutes per side and move the pan gently.', 'It is golden brown, and the meat is white inside with clear juice.', 'Oil that is not hot enough soaks into the crumbs and makes them greasy.'),
      s('serve', 0, 0, 'Serve', 'lemon parsley', 'Let it drain on kitchen paper for a moment. Serve with the potatoes, lemon and chopped parsley.', 'It crackles when you cut it.', 'Don’t cover it. Steam makes the crust soft.'),
    ],
  },
  {
    id: 'bratwurst', cuisine: 'German', name: 'Bratwurst with mash', short: 'bratwurst', line: 'Browned sausages with warm sauerkraut and soft mash.', aliases: ['Wurst', 'sausage', 'Kartoffelpüree'],
    image: require('../assets/dishes/bratwurst.webp'), minutes: 40, when: ['main'], contains: ['Meat', 'Pork', 'Milk'], tools: 'A wide pan, two pots and a potato masher.',
    ingredients: 'sausage 2, potato 2.5, sauerkraut 150, onion 0.5, milk 50, butter 1 tbsp, oil 1 tsp, sugar 0.5 tsp, mustard 2 tsp, pepper 0.125 tsp, salt 0.5 tsp',
    steps: [
      s('boil', 2, 20, 'Boil the potatoes', 'potato salt', 'Peel the potatoes and cut them into equal pieces. Start them in cold water with the salt.', 'They fall off a knife when you lift them.', 'Pieces of different sizes cook unevenly and make lumps.'),
      s('simmer', 1, 15, 'Warm the sauerkraut', 'onion sauerkraut sugar', 'Slice the onion and soften it for 5 minutes in half of the butter. Add the sauerkraut, the sugar and a small glass of water. Cover and simmer.', 'It is soft, hot and only a little sour.', 'Very sour? Rinse the sauerkraut once before cooking.'),
      s('fry', 2, 12, 'Fry the sausages', 'sausage oil', 'Fry the sausages slowly in the oil and turn them every 2 minutes.', 'They are brown all around, and the middle is hot and no longer pink or soft.', 'Don’t prick them and don’t rush. High heat makes them burst.'),
      s('mix', 0, 0, 'Mash the potatoes', 'milk butter pepper', 'Drain the potatoes and let them steam for 1 minute. Mash them with the rest of the butter, warm milk and pepper.', 'The mash is smooth and falls slowly off the spoon.', 'Never use a blender. It turns the mash into glue.'),
      s('serve', 0, 0, 'Serve', 'mustard', 'Put everything on a warm plate with the mustard on the side.', 'The mash is still steaming.', 'Warm the plates. Mash cools quickly.'),
    ],
  },
  {
    id: 'potatosoup', cuisine: 'German', name: 'Potato soup', short: 'potato soup', line: 'Creamy, mild and filling, with carrots and parsley.', aliases: ['Kartoffelsuppe', 'Suppe'],
    image: require('../assets/dishes/potatosoup.webp'), minutes: 35, when: ['main'], contains: ['Milk'], tools: 'A big pot and a hand blender or masher.',
    ingredients: 'potato 2.5, carrot 1, onion 0.5, garlic 1 cloves, butter 2 tsp, cream 40, stock 1.5 tsp, parsley 4, pepper 0.125 tsp, salt 0.125 tsp',
    steps: [
      s('chop', 0, 0, 'Cut the vegetables', '', 'Peel the potatoes and the carrot and cut them into small cubes. Chop the onion and garlic.', 'The cubes are about as big as a dice.', 'Smaller cubes cook faster, so keep them even.'),
      s('fry', 2, 5, 'Start with butter', 'butter onion garlic carrot', 'Melt the butter and soften the onion and carrot. Add the garlic for the last minute.', 'The onion is see-through and smells sweet.', 'It should not turn brown, or the soup gets dark.'),
      s('simmer', 1, 18, 'Simmer the soup', 'potato stock', 'Add the potatoes, the stock powder and 350 ml of water for each plate. Bring to the boil, then cover and simmer.', 'The potatoes break when you press them with a spoon.', 'Too little time leaves grainy soup. Test two or three pieces.'),
      s('mix', 1, 0, 'Blend it', 'cream', 'Take the pot off the heat and blend the soup for a few seconds. Stir in the cream and warm it up again.', 'It is creamy, with a few pieces if you like.', 'Blend only briefly. Too long makes potatoes sticky.'),
      s('serve', 0, 0, 'Season and serve', 'pepper salt parsley', 'Taste it first, then add the pepper and salt. Top with chopped parsley.', 'It tastes round, not flat.', 'Stock is already salty, so taste before you add salt.'),
    ],
  },
  {
    id: 'pancakes', cuisine: 'American', name: 'Pancakes', short: 'pancakes', line: 'Thick and fluffy, with melting butter and honey.', aliases: ['breakfast', 'Pfannkuchen'],
    image: require('../assets/dishes/pancakes.webp'), minutes: 25, when: ['breakfast'], contains: ['Gluten', 'Milk', 'Eggs'], tools: 'A non-stick pan, two bowls and a whisk.',
    ingredients: 'flour 75, milk 100, eggs 0.5, bakingpowder 1 tsp, sugar 2 tsp, butter 1 tbsp, honey 1 tbsp, salt 0.125 tsp',
    steps: [
      s('mix', 0, 0, 'Mix the dry things', 'flour bakingpowder sugar salt', 'Stir the flour, baking powder, sugar and salt together in the bigger bowl.', 'There are no lumps of baking powder.', 'Old baking powder doesn’t rise. It should fizz in hot water.'),
      s('mix', 0, 5, 'Make the batter', 'milk eggs butter', 'Melt half of the butter. Whisk it with the milk and egg, pour it into the dry bowl and stir about 15 times. Let it rest.', 'It is thick and still a little lumpy.', 'Don’t stir it smooth. That makes flat, tough pancakes.'),
      s('fry', 2, 3, 'Fry the first side', '', 'Wipe the warm pan with a little butter. Pour in small rounds of batter and wait.', 'Bubbles open on top and the edge looks dry.', 'The first one is a test. Too dark means lower heat.'),
      s('fry', 2, 2, 'Turn once', '', 'Turn them over once and don’t press them down.', 'They are golden, and the middle springs back when you touch it.', 'Pressing pushes out the air you want to keep.'),
      s('serve', 0, 0, 'Serve', 'honey', 'Stack the pancakes with the rest of the butter and the honey.', 'The butter starts to melt.', 'Making many? Keep them warm in the oven at 80 °C.'),
    ],
  },
  {
    id: 'bananaoats', cuisine: 'American', name: 'Banana oats', short: 'banana oats', line: 'Creamy porridge with cinnamon and sweet banana.', aliases: ['porridge', 'Haferflocken', 'Banane'],
    image: require('../assets/dishes/bananaoats.webp'), minutes: 10, when: ['breakfast'], contains: ['Gluten', 'Milk'], tools: 'A small pot and a spoon.',
    ingredients: 'oats 55, milk 250, banana 1, cinnamon 0.25 tsp, honey 1 tsp, salt 0.0625 tsp',
    steps: [
      s('simmer', 2, 3, 'Warm the milk', 'milk salt', 'Warm the milk with the pinch of salt and stir now and then.', 'Small bubbles show at the edge.', 'Stay with it. Milk boils over in a second.'),
      s('simmer', 1, 5, 'Cook the oats', 'oats cinnamon', 'Stir in the oats and cinnamon. Turn the heat down and keep stirring slowly.', 'It is creamy, and the spoon leaves a track.', 'It gets thicker as it cools. Stop while it still looks a bit loose.'),
      s('serve', 0, 0, 'Add the banana', 'banana honey', 'Slice the banana on top and finish with the honey.', 'The banana gets a little soft from the heat.', 'A ripe banana with brown dots is sweet enough. Then leave out the honey.'),
    ],
  },
];

// The new plate photos: same plate, angle and light for every dish. They replace the older photo and need no credit.
const PLATES: Record<string, number> = {
  biryani: require('../assets/plates/biryani.jpg'),
  karahi: require('../assets/plates/karahi.jpg'),
  daalchawal: require('../assets/plates/daal.jpg'),
  omelette: require('../assets/plates/omelette.jpg'),
  shakshuka: require('../assets/plates/shakshuka.jpg'),
  schnitzel: require('../assets/plates/schnitzel.jpg'),
};

export const DISHES: Dish[] = [...DRAFTS, ...EAST, ...WEST, ...MORE].map((d) => {
  const ingredients = need(d.ingredients);
  // A food with no step of its own is used in the first step, where everything is prepared.
  const used = new Set(d.steps.flatMap((x) => x.uses));
  const loose = ingredients.map((i) => i.food.id).filter((id) => !used.has(id));
  const steps = loose.length ? d.steps.map((x, i) => (i ? x : { ...x, uses: [...x.uses, ...loose] })) : d.steps;
  const plate = PLATES[d.id];
  return { ...d, image: plate ?? d.image, credit: plate ? undefined : CREDITS[d.id], ingredients, steps, ...nutritionOf(ingredients) };
});
