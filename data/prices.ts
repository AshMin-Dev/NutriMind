/**
 * Typical price in euros for one usual pack (`food.pack`), at a German discounter (Aldi, Lidl, Penny) in 2026.
 * These are our own estimates, shown with "≈". They are checked by hand against the shops' websites once a month;
 * we never copy prices automatically from shop websites (their terms forbid it).
 */
export const PACK_PRICE: Record<string, number> = {
  // Cupboard
  rice: 1.89, redlentils: 1.49, flour: 0.79, oats: 0.69, kidneybeans: 0.79, tomatopaste: 0.65, brownlentils: 1.29,
  greenlentils: 1.49, blacklentils: 1.99, chanadaal: 1.99, chickpeas: 0.79, pasta: 0.89, sugar: 1.19, bread: 1.49,
  tinnedtomato: 0.59, coconutmilk: 1.29, sweetcorn: 0.89, peas: 1.29, olives: 1.39, sauerkraut: 0.99, eggnoodles: 1.29,
  ricenoodles: 1.69, tortilla: 1.49, breadcrumbs: 0.89, peanuts: 1.49, oil: 2.29, oliveoil: 4.99, stock: 1.39,
  soysauce: 1.49, vinegar: 0.49, fishsauce: 2.49, misopaste: 3.49, honey: 3.99, mustard: 0.59, bakingpowder: 0.39,
  yeast: 0.39, cola: 2.49,
  // Spices
  salt: 0.29, pepper: 1.29, turmeric: 0.99, cumin: 1.29, corianderpowder: 0.99, chillipowder: 0.99, garammasala: 1.49,
  currypowder: 0.99, paprika: 0.89, oregano: 0.89, cinnamon: 0.99, chilliflakes: 0.99,
  // Fridge
  chicken: 4.49, milk: 1.09, eggs: 2.29, cheddar: 1.99, yoghurt: 1.19, feta: 1.79, butter: 2.29, cream: 0.99,
  parmesan: 2.49, mozzarella: 0.89, tofu: 1.79, mincedbeef: 4.29, beef: 7.99, pork: 4.49, sausage: 2.49,
  prawns: 4.99, salmon: 4.49,
  // Fresh
  tomato: 1.69, onion: 1.29, ginger: 0.69, garlic: 0.69, banana: 1.29, carrot: 1.09, springonion: 0.79,
  potato: 2.49, bellpepper: 1.99, cucumber: 0.69, lemon: 1.19, lime: 1.29, mushroom: 1.49, broccoli: 1.49,
  courgette: 1.39, spinach: 1.79, cabbage: 1.29, lettuce: 1.09, avocado: 1.99, beansprouts: 1.29, coriander: 0.99,
  parsley: 0.99, basil: 1.49,
};
