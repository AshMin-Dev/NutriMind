import { s, type Draft } from './step';

// Photos from Wikimedia Commons. Who took them is in credits.ts and is shown on the recipe page.
export const WEST: Draft[] = [
  {
    id: 'bolognese', cuisine: 'Italian', name: 'Spaghetti bolognese', short: 'bolognese', line: 'The classic: pasta with a slow, meaty tomato sauce.', aliases: ['pasta', 'Nudeln', 'Hackfleisch', 'ragu'],
    image: require('../assets/dishes/bolognese.webp'), minutes: 55, when: ['main'], contains: ['Meat', 'Milk', 'Gluten'], tools: 'A heavy pan with a lid and a big pot.',
    ingredients: 'pasta 85, mincedbeef 100, tinnedtomato 150, onion 0.5, carrot 0.5, garlic 1 cloves, tomatopaste 1 tsp, parmesan 10, oliveoil 2 tsp, oregano 0.5 tsp, pepper 0.25 tsp, salt 0.5 tsp',
    steps: [
      s('fry', 2, 8, 'Soften the vegetables', 'onion carrot oliveoil', 'Chop the onion and carrot very small and fry them gently in the oil.', 'They are soft and smell sweet.', 'Small pieces melt into the sauce.'),
      s('fry', 3, 7, 'Brown the meat', 'mincedbeef garlic tomatopaste', 'Turn up the heat and add the meat. Break it up, then add the chopped garlic and tomato paste for 1 minute.', 'The meat is brown, not grey.', 'Wait until the water is gone, then it browns.'),
      s('simmer', 1, 30, 'Simmer the sauce', 'tinnedtomato oregano pepper salt', 'Add the tomatoes, oregano, pepper, salt and a splash of water. Cover halfway and simmer.', 'The sauce is thick and dark red.', 'An hour is even better if you have time.'),
      s('boil', 3, 9, 'Cook the pasta', 'pasta', 'Boil the pasta in plenty of salted water. Keep a cup of the water.', 'It is soft with a little bite.', 'Start when the sauce has 10 minutes left.'),
      s('serve', 0, 0, 'Toss and serve', 'parmesan', 'Mix the pasta into the sauce with a splash of pasta water. Top with parmesan.', 'The sauce sticks to the pasta.', 'Cook double the sauce, it freezes well.'),
    ],
  },
  {
    id: 'carbonara', cuisine: 'Italian', name: 'Spaghetti carbonara', short: 'carbonara', line: 'Pasta in a silky egg and cheese sauce with crisp bacon.', aliases: ['pasta', 'Nudeln', 'Speck', 'quick'],
    image: require('../assets/dishes/carbonara.webp'), minutes: 20, when: ['main'], contains: ['Meat', 'Pork', 'Eggs', 'Milk', 'Gluten'], tools: 'A big pot, a pan and a bowl.',
    ingredients: 'pasta 95, pork 50, eggs 1.5, parmesan 25, oliveoil 1 tsp, pepper 0.5 tsp, salt 0.25 tsp',
    steps: [
      s('boil', 3, 9, 'Cook the pasta', 'pasta salt', 'Boil the pasta in salted water. Keep a cup of the water before you drain it.', 'It is soft with a little bite.', 'Use less salt than usual, cheese and bacon are salty.'),
      s('mix', 0, 0, 'Beat eggs and cheese', 'eggs parmesan pepper', 'Beat the eggs with the grated parmesan and plenty of pepper.', 'It is a thick, yellow cream.', 'Very fresh eggs only. They are warmed, not fully cooked.'),
      s('fry', 2, 7, 'Crisp the bacon', 'pork oliveoil', 'Fry the pork in small strips in the oil. Bacon or guanciale is best.', 'It is golden and crisp.', 'Take the pan off the heat when it is done.'),
      s('mix', 0, 0, 'Make it silky', '', 'Toss the hot pasta in the pan, off the heat. Pour in the eggs and stir fast, with a splash of pasta water.', 'The sauce is creamy and shiny.', 'The pan must be off the heat, or you get scrambled eggs.'),
    ],
  },
  {
    id: 'aglioolio', cuisine: 'Italian', name: 'Spaghetti aglio e olio', short: 'aglio e olio', line: 'Garlic, olive oil and chilli. Five things, big taste.', aliases: ['pasta', 'Nudeln', 'Knoblauch', 'cheap', 'quick', 'vegan'],
    image: require('../assets/dishes/aglioolio.webp'), minutes: 15, when: ['main'], contains: ['Gluten'], tools: 'A big pot and a pan.',
    ingredients: 'pasta 110, garlic 4 cloves, oliveoil 1.5 tbsp, chilliflakes 0.5 tsp, parsley 6, salt 0.5 tsp',
    steps: [
      s('boil', 3, 9, 'Cook the pasta', 'pasta salt', 'Boil the pasta in salted water and keep a cup of the water.', 'It still has a little bite.', 'It finishes in the pan, so drain it a minute early.'),
      s('fry', 1, 4, 'Warm the garlic', 'oliveoil garlic chilliflakes', 'Slice the garlic thin. Warm it slowly in the oil with the chilli.', 'The garlic is light gold.', 'Brown garlic is bitter. If it burns, start again.'),
      s('fry', 2, 2, 'Toss it', 'parsley', 'Add the pasta, half a cup of pasta water and the chopped parsley. Toss hard.', 'Oil and water have become a light sauce.', 'The pasta water makes the sauce, don’t skip it.'),
    ],
  },
  {
    id: 'pesto', cuisine: 'Italian', name: 'Pasta with pesto', short: 'pesto pasta', line: 'Fresh basil, cheese and garlic on hot pasta.', aliases: ['Nudeln', 'Basilikum', 'quick'],
    image: require('../assets/dishes/pesto.webp'), minutes: 20, when: ['main'], contains: ['Milk', 'Nuts', 'Gluten'], tools: 'A big pot and a blender or a sharp knife.',
    ingredients: 'pasta 100, basil 20, parmesan 20, peanuts 10, garlic 0.5 cloves, oliveoil 1.5 tbsp, lemon 0.125, salt 0.25 tsp',
    steps: [
      s('boil', 3, 10, 'Cook the pasta', 'pasta', 'Boil the pasta in salted water and keep a cup of the water.', 'It is soft with a little bite.', 'Make the pesto meanwhile.'),
      s('mix', 0, 0, 'Make the pesto', 'basil parmesan peanuts garlic oliveoil lemon salt', 'Blend the basil, parmesan, nuts, garlic, oil, lemon juice and salt in short bursts.', 'It is a thick, green paste.', 'Pine nuts are the classic, unsalted peanuts are the cheap way.'),
      s('mix', 0, 0, 'Toss and serve', '', 'Mix the pesto with the drained pasta and a few spoons of pasta water, off the heat.', 'Every piece is green and glossy.', 'Don’t cook pesto, it turns dark and dull.'),
    ],
  },
  {
    id: 'risotto', cuisine: 'Italian', name: 'Mushroom risotto', short: 'risotto', line: 'Creamy rice with golden mushrooms and parmesan.', aliases: ['rice', 'Reis', 'Pilze'],
    image: require('../assets/dishes/risotto.webp'), minutes: 40, when: ['main'], contains: ['Milk'], tools: 'A wide pan and a small pot.',
    ingredients: 'rice 80, mushroom 150, onion 0.5, garlic 1 cloves, butter 12, parmesan 25, oliveoil 2 tsp, stock 1.5 tsp, pepper 0.25 tsp, parsley 3',
    steps: [
      s('fry', 3, 7, 'Brown the mushrooms', 'mushroom oliveoil', 'Slice the mushrooms and fry them in half of the oil. Take them out. Heat 400 ml of water for each plate with the stock.', 'They are golden and the water is gone.', 'Salt them only at the end, or they get wet.'),
      s('fry', 2, 5, 'Toast the rice', 'onion garlic rice', 'Fry the finely chopped onion in the rest of the oil until soft. Add the garlic and rice and stir.', 'The edges of the grains look glassy.', 'Don’t wash the rice, its starch makes it creamy. Risotto rice is best.'),
      s('simmer', 2, 20, 'Add the stock slowly', 'stock', 'Add a ladle of hot stock and stir. When it is almost gone, add the next.', 'The rice is soft with a tiny bite and flows slowly.', 'Keep the stock hot, or the cooking stops each time.'),
      s('rest', 0, 2, 'Make it creamy', 'butter parmesan pepper parsley', 'Off the heat, stir in the butter, parmesan, pepper and mushrooms. Cover for 2 minutes and top with parsley.', 'It spreads slowly on the plate.', 'Too thick? Add a spoon of hot stock.'),
    ],
  },
  {
    id: 'gnocchi', cuisine: 'Italian', name: 'Baked gnocchi', short: 'gnocchi', line: 'Soft potato dumplings with tomato and melted mozzarella.', aliases: ['sorrentina', 'Kartoffel', 'Auflauf'],
    image: require('../assets/dishes/gnocchi.webp'), minutes: 60, when: ['main'], contains: ['Milk', 'Eggs', 'Gluten'], tools: 'Two pots and an oven dish.',
    ingredients: 'potato 2, flour 55, eggs 0.25, tinnedtomato 150, mozzarella 60, basil 3, garlic 1 cloves, oliveoil 2 tsp, salt 0.5 tsp',
    steps: [
      s('boil', 2, 22, 'Boil the potatoes', 'potato', 'Boil the potatoes in their skin. Peel them hot and mash them without lumps.', 'A knife slides in easily.', 'In a hurry? Use 200 g of ready gnocchi for each plate and go on with the sauce.'),
      s('simmer', 2, 15, 'Cook the sauce', 'tinnedtomato garlic oliveoil', 'Warm the garlic in the oil, add the tomatoes and half of the salt and simmer. Heat the oven to 220 °C.', 'It is thick.', 'Do this while the potatoes boil.'),
      s('mix', 0, 0, 'Make the gnocchi', 'flour eggs salt', 'Mix the mash with the flour, egg and the rest of the salt, just until it holds. Roll it into ropes and cut small pieces.', 'The dough is soft and only a little sticky.', 'Too much kneading makes them hard.'),
      s('boil', 2, 3, 'Cook them', '', 'Drop them into simmering salted water and lift them out when they float.', 'They all swim on top.', 'Cook them in two rounds, so they don’t stick.'),
      s('bake', 3, 10, 'Bake and serve', 'mozzarella basil', 'Mix them with the sauce in an oven dish, put the torn mozzarella on top and bake. Finish with basil.', 'The cheese bubbles and has brown spots.', 'Let it stand for 3 minutes, it is very hot.'),
    ],
  },
  {
    id: 'caprese', cuisine: 'Italian', name: 'Caprese salad', short: 'caprese', line: 'Ripe tomatoes, mozzarella and basil with good oil.', aliases: ['salad', 'Salat', 'Tomate', 'light', 'no cooking'],
    image: require('../assets/dishes/caprese.webp'), minutes: 10, when: ['main'], contains: ['Milk', 'Gluten'], tools: 'A sharp knife.',
    ingredients: 'tomato 2, mozzarella 125, basil 5, bread 60, oliveoil 2 tsp, pepper 0.25 tsp, salt 0.25 tsp',
    steps: [
      s('chop', 0, 0, 'Slice', 'tomato mozzarella', 'Cut the tomatoes and the drained mozzarella into slices as thick as a finger.', 'The slices are about the same size.', 'Take both out of the fridge 20 minutes early. Cold tomatoes taste of nothing.'),
      s('serve', 0, 0, 'Layer and season', 'basil oliveoil pepper salt bread', 'Lay tomato, mozzarella and basil in turns. Add salt, pepper and oil and eat it with the bread.', 'A little juice and oil mix on the plate.', 'Salt it just before eating, or it gets watery.'),
    ],
  },
  {
    id: 'minestrone', cuisine: 'Italian', name: 'Minestrone', short: 'minestrone', line: 'A thick vegetable soup that uses what is in the fridge.', aliases: ['soup', 'Suppe', 'Gemüse', 'vegetables'],
    image: require('../assets/dishes/minestrone.webp'), minutes: 45, when: ['main'], contains: ['Milk', 'Gluten'], tools: 'One big pot.',
    ingredients: 'carrot 0.75, courgette 0.5, potato 0.75, onion 0.5, kidneybeans 80, pasta 30, tinnedtomato 100, garlic 1 cloves, parmesan 10, oliveoil 2 tsp, stock 1.5 tsp, oregano 0.5 tsp',
    steps: [
      s('chop', 0, 0, 'Chop the vegetables', '', 'Cut the onion, carrot, potato and courgette into small cubes of the same size.', 'They are as big as a bean.', 'Any other vegetable that must be used goes in too.'),
      s('fry', 2, 6, 'Fry the base', 'oliveoil onion carrot garlic', 'Fry the onion and carrot in the oil, then the garlic for 1 minute.', 'The onion is soft.', 'No rush, this makes the taste.'),
      s('simmer', 2, 15, 'Simmer the soup', 'potato tinnedtomato stock oregano', 'Add the potato, tomatoes, stock, oregano and 350 ml of water for each plate.', 'The potato is almost soft.', 'Cover it halfway.'),
      s('simmer', 2, 10, 'Add the rest', 'courgette kidneybeans pasta', 'Add the courgette, drained beans and pasta.', 'The pasta is done.', 'For tomorrow, cook the pasta separately. It swells in the soup.'),
      s('serve', 0, 0, 'Serve', 'parmesan', 'Grate the parmesan over the top.', 'It is thick enough to eat with a fork.', 'Taste before you salt, stock is salty.'),
    ],
  },
  {
    id: 'kaesespaetzle', cuisine: 'German', name: 'Käsespätzle', short: 'Käsespätzle', line: 'Soft egg noodles with lots of cheese and fried onions.', aliases: ['cheese noodles', 'Käse', 'Spaetzle', 'comfort'],
    image: require('../assets/dishes/kaesespaetzle.webp'), minutes: 40, when: ['main'], contains: ['Milk', 'Eggs', 'Gluten'], tools: 'A big pot, a pan and a grater or a colander with big holes.',
    ingredients: 'flour 85, eggs 1, milk 25, cheddar 60, onion 1, butter 10, oil 1 tsp, pepper 0.25 tsp, salt 0.5 tsp',
    steps: [
      s('fry', 1, 18, 'Fry the onions', 'onion butter oil', 'Cut the onion into thin rings and fry them slowly in the butter and oil.', 'They are deep golden and sweet.', 'Low heat. Fast onions burn before they get sweet.'),
      s('mix', 0, 10, 'Make the batter', 'flour eggs milk salt', 'Beat the flour, eggs, milk and salt with a spoon, then let it rest. Grate the cheese.', 'It is sticky, shows bubbles and falls slowly from the spoon.', 'Too thick? Add a spoon of water.'),
      s('boil', 2, 4, 'Cook the Spätzle', '', 'Press the batter through the holes into simmering salted water. Lift them out when they float.', 'They all swim on top.', 'Work in small portions.'),
      s('fry', 1, 3, 'Melt the cheese', 'cheddar pepper', 'Layer the Spätzle and cheese in a warm pan, add pepper and a spoon of the water and stir. Top with the onions.', 'The cheese pulls long strings.', 'Emmentaler or Bergkäse is the classic. Use what you have.'),
    ],
  },
  {
    id: 'frikadellen', cuisine: 'German', name: 'Frikadellen', short: 'Frikadellen', line: 'Juicy fried meat patties with potatoes and mustard.', aliases: ['Buletten', 'meatballs', 'Hackfleisch', 'patties'],
    image: require('../assets/dishes/frikadellen.webp'), minutes: 40, when: ['main'], contains: ['Meat', 'Eggs', 'Gluten'], tools: 'A wide pan, a pot and a bowl.',
    ingredients: 'mincedbeef 130, bread 20, eggs 0.25, onion 0.25, potato 2, parsley 3, mustard 2 tsp, oil 2 tsp, paprika 0.5 tsp, pepper 0.25 tsp, salt 0.5 tsp',
    steps: [
      s('boil', 2, 20, 'Boil the potatoes', 'potato', 'Peel the potatoes, cut them into pieces and boil them in salted water.', 'A knife slides in easily.', 'Start with cold water, so they cook evenly.'),
      s('mix', 0, 0, 'Mix the meat', 'mincedbeef bread eggs onion parsley paprika pepper salt', 'Soak the bread in water and squeeze it out. Mix it with the meat, egg, very finely chopped onion, half of the mustard, the parsley and the spices.', 'It holds together and is not sticky.', 'Old bread is perfect here.'),
      s('fry', 2, 12, 'Fry the patties', 'oil', 'With wet hands, form flat patties. Fry them in the oil, about 6 minutes on each side.', 'They are brown, and the juice inside is clear, not pink.', 'Medium heat. Minced meat must be cooked through.'),
      s('serve', 0, 0, 'Serve', 'mustard', 'Serve them with the potatoes and the rest of the mustard.', 'The crust is crisp.', 'Cold ones are great on bread the next day.'),
    ],
  },
  {
    id: 'bratkartoffeln', cuisine: 'German', name: 'Bratkartoffeln with eggs', short: 'Bratkartoffeln', line: 'Crisp fried potatoes with onions and two fried eggs.', aliases: ['fried potatoes', 'Kartoffeln', 'Eier', 'cheap'],
    image: require('../assets/dishes/bratkartoffeln.webp'), minutes: 35, when: ['main'], contains: ['Eggs'], tools: 'A big non-stick pan.',
    ingredients: 'potato 2.5, eggs 2, onion 0.5, oil 1.5 tbsp, paprika 0.25 tsp, pepper 0.25 tsp, parsley 2, salt 0.5 tsp',
    steps: [
      s('chop', 0, 0, 'Slice the potatoes', 'potato', 'Peel the potatoes, cut them into thin slices, rinse them and dry them very well.', 'The slices are as thick as a coin.', 'Wet potatoes don’t get crisp. Boiled ones from yesterday are even better.'),
      s('fry', 2, 18, 'Fry the potatoes', 'oil', 'Heat two thirds of the oil and spread the potatoes flat. Cover for the first 8 minutes, then turn them now and then.', 'They are golden and soft inside.', 'Turn them rarely. Every turn costs crust.'),
      s('fry', 2, 5, 'Add the onion', 'onion paprika pepper salt', 'Add the onion in small cubes, the salt, pepper and paprika.', 'The onion is golden.', 'Too early and the onion burns.'),
      s('fry', 2, 4, 'Fry the eggs', 'eggs parsley', 'Push the potatoes aside or take a second pan. Fry the eggs in the rest of the oil and serve with parsley.', 'The white is firm.', 'Add a pickle or a salad if you like.'),
    ],
  },
  {
    id: 'kartoffelsalat', cuisine: 'German', name: 'Potato salad', short: 'potato salad', line: 'Warm potatoes in a mustard and vinegar dressing.', aliases: ['Kartoffelsalat', 'salad', 'Salat', 'vegan', 'cheap'],
    image: require('../assets/dishes/kartoffelsalat.webp'), minutes: 35, when: ['main'], contains: [], tools: 'A pot and a big bowl.',
    ingredients: 'potato 3, onion 0.5, parsley 5, oliveoil 1.5 tbsp, vinegar 1.5 tbsp, mustard 2 tsp, stock 0.5 tsp, sugar 0.5 tsp, pepper 0.25 tsp, salt 0.25 tsp',
    steps: [
      s('boil', 2, 20, 'Boil the potatoes', 'potato', 'Boil small potatoes in their skin, then drain them and cut them in half.', 'A knife goes in but they stay whole.', 'Firm potatoes keep their shape, floury ones fall apart.'),
      s('mix', 0, 0, 'Make the dressing', 'onion vinegar mustard stock sugar pepper salt', 'Pour 50 ml of hot water for each plate over the stock, finely sliced onion, vinegar, mustard, sugar, salt and pepper.', 'The onion has gone soft and mild.', 'It should taste a little too strong, the potatoes calm it.'),
      s('rest', 0, 10, 'Let it soak', 'oliveoil parsley', 'Pour the dressing over the warm potatoes and leave it. Then fold in the oil and parsley.', 'Almost no liquid is left in the bowl.', 'Only warm potatoes drink the dressing.'),
    ],
  },
  {
    id: 'linsensuppe', cuisine: 'German', name: 'Lentil soup', short: 'lentil soup', line: 'Brown lentils with carrots and potatoes, a little sour.', aliases: ['Linsensuppe', 'soup', 'Linsen', 'Eintopf', 'cheap', 'vegan'],
    image: require('../assets/dishes/linsensuppe.webp'), minutes: 50, when: ['main'], contains: [], tools: 'One big pot.',
    ingredients: 'brownlentils 75, carrot 0.75, potato 1, onion 0.5, oil 2 tsp, tomatopaste 1 tsp, stock 1.5 tsp, vinegar 2 tsp, mustard 1 tsp, pepper 0.25 tsp, parsley 3',
    steps: [
      s('fry', 2, 6, 'Fry the base', 'onion carrot oil tomatopaste', 'Fry the chopped onion and carrot in the oil. Add the tomato paste for the last minute.', 'It smells sweet and the onion is soft.', 'Cut everything small, it looks and cooks better.'),
      s('simmer', 1, 20, 'Cook the lentils', 'brownlentils', 'Wash the lentils and add them with 450 ml of water for each plate. Cover and simmer.', 'They are half soft.', 'No salt or vinegar yet, they keep lentils hard.'),
      s('simmer', 1, 18, 'Add the potatoes', 'potato stock', 'Add the potatoes in small cubes and the stock.', 'Lentils and potatoes are soft.', 'Add hot water if it gets too thick.'),
      s('serve', 0, 0, 'Make it tasty', 'vinegar mustard pepper parsley', 'Stir in the vinegar, mustard and pepper and top with parsley.', 'It tastes fresh, not flat.', 'The vinegar at the end is the secret. A sausage fits well too.'),
    ],
  },
  {
    id: 'gulasch', cuisine: 'German', name: 'Beef goulash', short: 'goulash', line: 'Tender beef in a dark paprika and onion sauce.', aliases: ['Gulasch', 'stew', 'Rind'],
    image: require('../assets/dishes/gulasch.webp'), minutes: 120, when: ['main'], contains: ['Meat', 'Gluten'], tools: 'A heavy pot with a lid.',
    ingredients: 'beef 170, onion 1.5, bellpepper 0.5, pasta 70, tomatopaste 1 tbsp, garlic 1 cloves, oil 1 tbsp, paprika 1 tbsp, stock 1 tsp, vinegar 1 tsp, pepper 0.25 tsp',
    steps: [
      s('fry', 3, 10, 'Brown the beef', 'beef oil', 'Cut the beef into cubes and brown it in the oil, in two rounds. Take it out.', 'It is dark brown on all sides.', 'A full pot boils the meat instead of browning it.'),
      s('fry', 2, 12, 'Brown the onions', 'onion tomatopaste garlic', 'Slice the onions and fry them in the same pot. Add the garlic and tomato paste for the last minute.', 'They are soft and golden brown.', 'As much onion as possible, it makes the sauce thick.'),
      s('simmer', 1, 80, 'Simmer slowly', 'paprika stock pepper', 'Off the heat, stir in the paprika. Add the meat, stock, pepper and 250 ml of water for each plate. Cover and simmer.', 'The beef falls apart when you press it.', 'Paprika burns fast and gets bitter, so add the water quickly.'),
      s('simmer', 1, 12, 'Add the pepper', 'bellpepper pasta', 'Add the bell pepper in strips. Cook the pasta in salted water.', 'The pepper is soft and the pasta done.', 'Take the lid off if the sauce is thin.'),
      s('serve', 0, 0, 'Serve', 'vinegar', 'Stir in the vinegar and serve the goulash with the pasta.', 'The sauce is dark and shiny.', 'Cook more, it is best on the second day.'),
    ],
  },
  {
    id: 'reibekuchen', cuisine: 'German', name: 'Potato pancakes', short: 'potato pancakes', line: 'Crisp grated potato cakes, like at the Christmas market.', aliases: ['Reibekuchen', 'Kartoffelpuffer', 'Kartoffeln', 'cheap'],
    image: require('../assets/dishes/reibekuchen.webp'), minutes: 35, when: ['main'], contains: ['Eggs', 'Gluten', 'Milk'], tools: 'A grater, a clean towel and a wide pan.',
    ingredients: 'potato 2.5, onion 0.25, eggs 0.5, flour 12, yoghurt 60, oil 2 tbsp, pepper 0.25 tsp, salt 0.5 tsp',
    steps: [
      s('chop', 0, 0, 'Grate and squeeze', 'potato onion', 'Peel and grate the potatoes and onion. Squeeze them hard in a clean towel.', 'Almost no water comes out any more.', 'This is the step that makes them crisp.'),
      s('mix', 0, 0, 'Mix', 'eggs flour pepper salt', 'Mix in the egg, flour, salt and pepper.', 'It holds together on a spoon.', 'Fry them right away, the mix gets wet and grey.'),
      s('fry', 3, 8, 'Fry until crisp', 'oil', 'Heat the oil. Put in spoonfuls, press them flat and fry for about 4 minutes on each side.', 'The edges are deep golden and crisp.', 'Turn them only once, when the edge is brown.'),
      s('serve', 0, 0, 'Serve', 'yoghurt', 'Let them drain on paper and eat them hot with yoghurt. Apple sauce is the classic.', 'They crack when you bite.', 'Keep the first ones warm in the oven, not under a lid.'),
    ],
  },
  {
    id: 'flammkuchen', cuisine: 'German', name: 'Flammkuchen', short: 'Flammkuchen', line: 'Paper-thin dough with cream, onion and bacon.', aliases: ['tarte flambée', 'pizza', 'Speck', 'Zwiebel'],
    image: require('../assets/dishes/flammkuchen.webp'), minutes: 40, when: ['main'], contains: ['Meat', 'Pork', 'Milk', 'Gluten'], tools: 'A rolling pin, an oven tray and baking paper.',
    ingredients: 'flour 90, cream 35, yoghurt 35, onion 0.5, pork 45, oil 2 tsp, pepper 0.25 tsp, salt 0.5 tsp',
    steps: [
      s('mix', 0, 15, 'Make the dough', 'flour oil', 'Knead the flour, oil, half of the salt and about 45 ml of water for each plate. Cover and rest. Heat the oven with the tray to 250 °C.', 'It is smooth and soft.', 'No yeast needed. The rest makes it easy to roll.'),
      s('chop', 0, 0, 'Prepare the topping', 'cream yoghurt pepper salt', 'Mix the cream, yoghurt, pepper and the rest of the salt. Cut the onion into thin rings and the bacon into small strips.', 'The cream is thick enough to spread.', 'Crème fraîche or Schmand is the classic.'),
      s('mix', 0, 0, 'Roll it thin', 'onion pork', 'Roll the dough on baking paper as thin as you can. Spread the cream on it, then the onion and bacon.', 'You can almost see through the dough.', 'Less topping is better, or the middle stays wet.'),
      s('bake', 3, 11, 'Bake it hot', '', 'Pull it with the paper onto the hot tray and bake.', 'The edges are dark brown and the bacon is crisp.', 'Watch it at the end, it goes fast.'),
    ],
  },
  {
    id: 'souvlaki', cuisine: 'Greek', name: 'Souvlaki', short: 'souvlaki', line: 'Grilled chicken skewers with bread and cool yoghurt.', aliases: ['skewers', 'Spieße', 'Hähnchen', 'grill', 'protein'],
    image: require('../assets/dishes/souvlaki.webp'), minutes: 40, when: ['main'], contains: ['Meat', 'Milk', 'Gluten'], tools: 'Skewers and a grill pan or wide pan.',
    ingredients: 'chicken 180, yoghurt 80, cucumber 0.25, bread 80, lemon 0.5, garlic 2 cloves, oliveoil 1 tbsp, oregano 1 tsp, paprika 0.5 tsp, pepper 0.25 tsp, salt 0.5 tsp',
    steps: [
      s('mix', 0, 15, 'Marinate the meat', 'chicken oregano paprika pepper lemon', 'Cut the chicken into cubes. Mix it with two thirds of the oil, the lemon juice, oregano, paprika, pepper, half of the garlic and half of the salt.', 'Every piece shines.', 'Put wooden skewers in water now, so they don’t burn.'),
      s('mix', 0, 0, 'Make the tzatziki', 'cucumber yoghurt garlic salt', 'Grate the cucumber, squeeze it out and mix it with the yoghurt, the rest of the garlic and the salt.', 'It is thick, not runny.', 'Squeeze hard, cucumber is mostly water.'),
      s('fry', 3, 11, 'Grill the skewers', 'oliveoil', 'Put the meat on the skewers. Grill it in a hot, oiled pan and turn it every few minutes.', 'It has dark marks and is white all the way through.', 'Cut the biggest piece open to check.'),
      s('serve', 0, 0, 'Serve', 'bread', 'Warm the bread in the same pan and serve everything together.', 'The bread has soaked up some of the taste.', 'A tomato salad fits well.'),
    ],
  },
  {
    id: 'gemista', cuisine: 'Greek', name: 'Stuffed vegetables', short: 'gemista', line: 'Peppers and tomatoes filled with herby rice, baked soft.', aliases: ['stuffed peppers', 'gefüllte Paprika', 'Reis', 'vegan'],
    image: require('../assets/dishes/gemista.webp'), minutes: 85, when: ['main'], contains: [], tools: 'A pan and an oven dish.',
    ingredients: 'bellpepper 1, tomato 2, rice 60, potato 1, onion 0.5, garlic 1 cloves, parsley 6, oliveoil 1.5 tbsp, oregano 0.5 tsp, pepper 0.25 tsp, salt 0.5 tsp',
    steps: [
      s('chop', 0, 0, 'Hollow them out', 'bellpepper tomato', 'Cut a lid off the pepper and tomatoes. Take out the seeds, and chop the inside of the tomatoes.', 'They stand up by themselves.', 'Keep the tomato juice, the rice needs it. Heat the oven to 190 °C.'),
      s('fry', 2, 10, 'Make the filling', 'onion garlic rice parsley oregano pepper salt', 'Fry the chopped onion in a third of the oil. Add the garlic, rice, chopped tomato, herbs, salt, pepper and 50 ml of water for each plate.', 'The rice has taken up most of the liquid.', 'The rice is still hard now, it finishes in the oven.'),
      s('bake', 2, 60, 'Fill and bake', 'potato oliveoil', 'Fill the vegetables only three quarters full and put the lids on. Lay potato wedges around them, add the rest of the oil and 100 ml of water. Cover for the first 40 minutes.', 'The rice is soft and the tops are brown.', 'Rice grows, so leave it space.'),
      s('rest', 0, 5, 'Let it rest', '', 'Wait 5 minutes and spoon the juice over the top.', 'They are warm, not burning hot.', 'In Greece people eat this lukewarm, with feta.'),
    ],
  },
  {
    id: 'chilicarne', cuisine: 'Mexican', name: 'Chili con carne', short: 'chili', line: 'Beef and beans in a thick, smoky, spicy sauce.', aliases: ['beans', 'Hackfleisch', 'Bohnen', 'one pot'],
    image: require('../assets/dishes/chilicarne.webp'), minutes: 50, when: ['main'], contains: ['Meat'], tools: 'A big pot and a pot for the rice.',
    ingredients: 'mincedbeef 100, kidneybeans 120, tinnedtomato 150, onion 0.5, bellpepper 0.5, rice 50, garlic 2 cloves, oil 1 tsp, tomatopaste 2 tsp, cumin 1 tsp, paprika 1 tsp, chillipowder 0.5 tsp, oregano 0.5 tsp, salt 0.5 tsp',
    steps: [
      s('fry', 3, 8, 'Brown the beef', 'mincedbeef oil', 'Fry the beef in the oil and break it up.', 'It is brown and no water is left.', 'Wait for the brown, it makes the taste.'),
      s('fry', 2, 6, 'Add vegetables and spices', 'onion bellpepper garlic tomatopaste cumin paprika chillipowder oregano', 'Add the chopped onion and pepper, then the garlic, tomato paste and spices.', 'It smells strong and warm.', 'Stir the spices for a minute before any liquid goes in.'),
      s('simmer', 1, 30, 'Simmer', 'tinnedtomato kidneybeans salt', 'Add the tomatoes, drained beans, salt and 100 ml of water for each plate. Simmer half covered.', 'It is thick and dark.', 'A small piece of dark chocolate makes it deeper.'),
      s('boil', 1, 12, 'Cook the rice', 'rice', 'Bring the rice to the boil with double the water, cover and use the lowest heat. Serve with the chili.', 'All the water is gone.', 'Start when the chili has 15 minutes left.'),
    ],
  },
];
