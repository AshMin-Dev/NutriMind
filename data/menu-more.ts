import { s, type Draft } from './step';

// Photos from Wikimedia Commons. Who took them is in credits.ts and is shown on the recipe page.
export const MORE: Draft[] = [
  {
    id: 'quesadilla', cuisine: 'Mexican', name: 'Chicken quesadilla', short: 'quesadilla', line: 'Crisp tortillas filled with chicken, pepper and melted cheese.', aliases: ['tortilla', 'Hähnchen', 'Käse', 'quick'],
    image: require('../assets/dishes/quesadilla.webp'), minutes: 20, when: ['main'], contains: ['Meat', 'Milk', 'Gluten'], tools: 'A wide pan.',
    ingredients: 'tortilla 2, chicken 110, cheddar 45, bellpepper 0.5, onion 0.25, oil 2 tsp, paprika 0.5 tsp, cumin 0.5 tsp, chillipowder 0.25 tsp, salt 0.25 tsp',
    steps: [
      s('fry', 3, 8, 'Fry the filling', 'chicken bellpepper onion oil paprika cumin chillipowder salt', 'Cut the chicken, pepper and onion into thin strips. Fry the chicken in the oil for 5 minutes, then add the vegetables and spices.', 'The chicken is white inside and the pepper still has some bite.', 'Cut the chicken small, so it stays inside the tortilla.'),
      s('mix', 0, 0, 'Fill the tortillas', 'tortilla cheddar', 'Put grated cheese on one half of each tortilla, then the filling and a little more cheese. Fold it over.', 'There is cheese on both sides of the filling.', 'The cheese is the glue, so don’t overfill.'),
      s('fry', 2, 5, 'Toast them', '', 'Wipe the pan and toast the quesadillas dry, about 2 minutes on each side. Press them with a spatula and cut them into pieces.', 'They are golden and the cheese runs.', 'Medium heat: the cheese needs time to melt.'),
    ],
  },
  {
    id: 'burrito', cuisine: 'Mexican', name: 'Bean burrito', short: 'burrito', line: 'A warm wrap with beans, rice, cheese and avocado.', aliases: ['wrap', 'tortilla', 'Bohnen', 'vegetarian'],
    image: require('../assets/dishes/burrito.webp'), minutes: 30, when: ['main'], contains: ['Milk', 'Gluten'], tools: 'A pan and a pot with a lid.',
    ingredients: 'tortilla 2, kidneybeans 120, rice 35, cheddar 25, avocado 0.5, tomato 0.5, onion 0.25, garlic 1 cloves, oil 1 tsp, cumin 0.5 tsp, paprika 0.5 tsp, lime 0.25, salt 0.25 tsp',
    steps: [
      s('boil', 1, 12, 'Cook the rice', 'rice', 'Bring the rice to the boil with double the water, cover and use the lowest heat.', 'All the water is gone.', 'Rice from yesterday works too. Heat it until it steams.'),
      s('fry', 2, 8, 'Cook the beans', 'kidneybeans onion garlic oil cumin paprika salt', 'Fry the chopped onion and garlic in the oil. Add the drained beans, spices, salt and a splash of water and crush half of the beans.', 'It is thick and creamy.', 'Too dry? Add a spoon of water.'),
      s('chop', 0, 0, 'Prepare the fresh things', 'avocado tomato lime', 'Cut the avocado and tomato into cubes and squeeze the lime over them.', 'Everything is cut small.', 'The lime keeps the avocado green.'),
      s('fry', 2, 4, 'Roll and toast', 'tortilla cheddar', 'Warm the tortillas and fill them with rice, beans, cheese and avocado. Fold in the sides, roll them tight and toast them with the open side down.', 'They stay closed and are golden.', 'Cold tortillas break, warm ones bend.'),
    ],
  },
  {
    id: 'falafel', cuisine: 'Middle Eastern', name: 'Falafel plate', short: 'falafel', line: 'Crisp chickpea balls with yoghurt sauce and salad.', aliases: ['Kichererbsen', 'chickpeas', 'vegetarian'],
    image: require('../assets/dishes/falafel.webp'), minutes: 35, when: ['main'], contains: ['Milk', 'Gluten'], tools: 'A blender or fork and a pan.',
    ingredients: 'chickpeas 200, flour 18, onion 0.25, garlic 2 cloves, parsley 10, yoghurt 60, tomato 0.5, cucumber 0.25, lemon 0.25, oil 2 tbsp, cumin 1 tsp, corianderpowder 1 tsp, paprika 0.25 tsp, salt 0.5 tsp',
    steps: [
      s('mix', 0, 0, 'Make the mix', 'chickpeas flour onion garlic parsley cumin corianderpowder salt', 'Dry the drained chickpeas well. Blend them roughly with the onion, garlic, parsley, flour, spices and salt.', 'It is crumbly but holds when you press it.', 'Don’t blend it to a smooth paste, or they fall apart.'),
      s('rest', 0, 10, 'Let it rest', 'yoghurt lemon paprika', 'Put the mix in the fridge. Stir the yoghurt with the lemon juice and paprika.', 'The mix feels firmer.', 'Still too soft? Add a spoon of flour.'),
      s('fry', 2, 10, 'Fry the falafel', 'oil', 'Form small, flat balls and fry them in the hot oil. Turn them when the bottom is brown.', 'They are deep brown and crisp all around.', 'Flat ones need much less oil than round ones.'),
      s('serve', 0, 0, 'Serve', 'tomato cucumber', 'Serve them with sliced tomato, cucumber and the sauce.', 'They crunch when you break them.', 'In warm bread it becomes a wrap.'),
    ],
  },
  {
    id: 'hummus', cuisine: 'Middle Eastern', name: 'Hummus with warm bread', short: 'hummus', line: 'Creamy chickpeas with lemon, garlic and olive oil.', aliases: ['Kichererbsen', 'dip', 'vegan', 'no cooking'],
    image: require('../assets/dishes/hummus.webp'), minutes: 15, when: ['breakfast', 'main'], contains: ['Gluten'], tools: 'A blender.',
    ingredients: 'chickpeas 170, bread 90, lemon 0.5, garlic 0.5 cloves, parsley 2, oliveoil 1.5 tbsp, cumin 0.25 tsp, paprika 0.25 tsp, salt 0.25 tsp',
    steps: [
      s('boil', 2, 5, 'Warm the chickpeas', 'chickpeas', 'Heat the chickpeas in their water, then drain them and keep some of the water.', 'You can crush one with two fingers.', 'Warm chickpeas get much creamier.'),
      s('mix', 0, 3, 'Blend it smooth', 'lemon garlic cumin salt', 'Blend the chickpeas with the lemon juice, garlic, cumin, salt, two thirds of the oil and 3 spoons of the water.', 'It is light and smooth.', 'Too thick? Add water, not oil. A spoon of tahini makes it classic.'),
      s('serve', 0, 0, 'Serve', 'oliveoil paprika parsley bread', 'Spread it on a plate and make a hollow with a spoon. Add the rest of the oil, paprika and parsley and eat it with warm bread.', 'The oil makes a small lake in the middle.', 'It keeps for 3 days in the fridge.'),
    ],
  },
  {
    id: 'fattoush', cuisine: 'Middle Eastern', name: 'Fattoush salad', short: 'fattoush', line: 'A crunchy salad with toasted bread and lemon.', aliases: ['salad', 'Salat', 'light', 'vegan'],
    image: require('../assets/dishes/fattoush.webp'), minutes: 20, when: ['main'], contains: ['Gluten'], tools: 'A pan and a big bowl.',
    ingredients: 'lettuce 0.5, tomato 1.5, cucumber 0.5, springonion 1, bread 80, chickpeas 80, parsley 6, lemon 0.5, oliveoil 1.5 tbsp, paprika 0.25 tsp, salt 0.25 tsp',
    steps: [
      s('fry', 2, 6, 'Toast the bread', 'bread', 'Tear thin bread into pieces and toast it in a third of the oil.', 'It is golden and crisp.', 'Old pita or any flatbread is perfect.'),
      s('chop', 0, 0, 'Chop the salad', 'lettuce tomato cucumber springonion parsley chickpeas', 'Wash and dry the lettuce. Cut everything into bite-sized pieces and add the drained chickpeas.', 'Nothing is bigger than your fork.', 'Wet lettuce makes a watery salad.'),
      s('mix', 0, 0, 'Dress and serve', 'lemon oliveoil paprika salt', 'Shake the lemon juice, the rest of the oil, salt and paprika together. Mix it in and add the bread last.', 'Everything shines and the bread is still crisp.', 'Eat it right away, the bread gets soft.'),
    ],
  },
  {
    id: 'kofta', cuisine: 'Middle Eastern', name: 'Beef kofta', short: 'kofta', line: 'Spiced minced beef skewers with yoghurt and bread.', aliases: ['kebab', 'Hackfleisch', 'grill', 'protein'],
    image: require('../assets/dishes/kofta.webp'), minutes: 30, when: ['main'], contains: ['Meat', 'Milk', 'Gluten'], tools: 'A grill pan or wide pan.',
    ingredients: 'mincedbeef 140, onion 0.25, parsley 6, garlic 1 cloves, tomato 1, yoghurt 60, bread 60, oil 1 tsp, cumin 0.75 tsp, corianderpowder 0.5 tsp, paprika 0.5 tsp, cinnamon 0.125 tsp, salt 0.5 tsp',
    steps: [
      s('mix', 0, 0, 'Mix the meat', 'mincedbeef onion parsley garlic cumin corianderpowder paprika cinnamon salt', 'Grate the onion and squeeze out the juice. Knead it into the meat with the chopped parsley, garlic, spices and salt for 2 minutes.', 'The meat is sticky and holds together.', 'Onion juice makes it fall apart, so squeeze well.'),
      s('rest', 0, 10, 'Shape and cool', '', 'With wet hands, form long, thin sausages, on skewers if you have them. Put them in the fridge.', 'They are as thick as a thumb.', 'Cold kofta keeps its shape in the pan.'),
      s('fry', 3, 10, 'Grill them', 'oil tomato', 'Grill them in a hot, oiled pan and turn them often. Add the halved tomato for the last 5 minutes.', 'They are brown outside and not pink inside.', 'Minced meat must be cooked through.'),
      s('serve', 0, 0, 'Serve', 'yoghurt bread', 'Serve with the grilled tomato, yoghurt and bread.', 'Juice runs out when you cut them.', 'Let them rest for 2 minutes first.'),
    ],
  },
  {
    id: 'koshari', cuisine: 'Middle Eastern', name: 'Koshari', short: 'koshari', line: 'Egypt’s favourite: rice, lentils and pasta with tomato sauce.', aliases: ['koshary', 'Linsen', 'Reis', 'Nudeln', 'cheap', 'vegan'],
    image: require('../assets/dishes/koshari.webp'), minutes: 55, when: ['main'], contains: ['Gluten'], tools: 'Two pots and a pan.',
    ingredients: 'rice 35, brownlentils 35, pasta 35, chickpeas 60, tinnedtomato 130, onion 1, garlic 2 cloves, oil 1.5 tbsp, vinegar 1 tbsp, cumin 0.75 tsp, chilliflakes 0.25 tsp, salt 0.5 tsp',
    steps: [
      s('fry', 2, 15, 'Crisp the onions', 'onion oil', 'Cut the onions into thin rings and fry them in the oil. Take them out and keep the oil.', 'They are dark gold and crisp.', 'The oil now tastes of onion. You need it for the sauce.'),
      s('simmer', 2, 15, 'Start the lentils', 'brownlentils', 'Boil the washed lentils in plenty of water.', 'They are half soft.', 'Do this while the onions fry.'),
      s('simmer', 1, 15, 'Add the rice', 'rice', 'Pour off the water and add the rice, half of the salt and 150 ml of fresh water for each plate. Cover and cook on the lowest heat.', 'The water is gone and both are soft.', 'Don’t stir it.'),
      s('simmer', 2, 10, 'Make the sauce', 'tinnedtomato garlic vinegar cumin chilliflakes salt', 'Fry the garlic in a spoon of the onion oil. Add the tomatoes, vinegar, cumin, chilli and the rest of the salt.', 'It is thick, sour and a bit hot.', 'It should taste strong, the rest is mild.'),
      s('boil', 3, 9, 'Pasta, then layer', 'pasta chickpeas', 'Boil the pasta. Layer rice with lentils, pasta, sauce, warm chickpeas and the onions on top.', 'You see every layer.', 'Use any small or broken pasta you have left.'),
    ],
  },
  {
    id: 'shawarma', cuisine: 'Middle Eastern', name: 'Chicken shawarma wrap', short: 'shawarma', line: 'Spiced chicken, garlic yoghurt and salad in a warm wrap.', aliases: ['döner', 'wrap', 'kebab', 'Hähnchen', 'protein'],
    image: require('../assets/dishes/shawarma.webp'), minutes: 35, when: ['main'], contains: ['Meat', 'Milk', 'Gluten'], tools: 'A wide pan.',
    ingredients: 'chicken 160, tortilla 2, yoghurt 70, cucumber 0.25, tomato 0.5, lettuce 0.125, garlic 2 cloves, lemon 0.25, oil 2 tsp, cumin 0.5 tsp, paprika 1 tsp, turmeric 0.25 tsp, cinnamon 0.125 tsp, salt 0.5 tsp',
    steps: [
      s('mix', 0, 15, 'Marinate the chicken', 'chicken lemon cumin paprika turmeric cinnamon', 'Cut the chicken into thin strips. Mix it with the spices, lemon juice, a third of the yoghurt and half of the salt.', 'Every strip is yellow and red.', 'Overnight in the fridge is even better.'),
      s('mix', 0, 0, 'Make the sauce', 'yoghurt garlic salt', 'Mix the rest of the yoghurt with grated garlic and the rest of the salt. Slice the vegetables.', 'It smells of garlic.', 'Too strong? Add more yoghurt.'),
      s('fry', 3, 9, 'Fry it crisp', 'oil', 'Heat the oil until it shimmers and fry the chicken without moving it much.', 'The edges are dark and crisp, and the inside is white.', 'Cook in two rounds if the pan is full.'),
      s('serve', 0, 0, 'Wrap it', 'tortilla cucumber tomato lettuce', 'Warm the tortillas in the pan. Fill them with sauce, chicken and salad and roll them tight.', 'It holds together when you pick it up.', 'Toast the closed wrap for a minute, it tastes like the shop.'),
    ],
  },
  {
    id: 'burger', cuisine: 'American', name: 'Cheeseburger', short: 'burger', line: 'A juicy beef burger with melted cheese.', aliases: ['hamburger', 'Hackfleisch', 'comfort', 'quick'],
    image: require('../assets/dishes/burger.webp'), minutes: 20, when: ['main'], contains: ['Meat', 'Milk', 'Gluten'], tools: 'A heavy pan and a spatula.',
    ingredients: 'mincedbeef 140, bread 70, cheddar 25, lettuce 0.125, tomato 0.5, onion 0.25, mustard 1 tsp, oil 1 tsp, pepper 0.25 tsp, salt 0.25 tsp',
    steps: [
      s('mix', 0, 0, 'Shape the patties', 'mincedbeef', 'Form flat patties, a little wider than the bun, and press a small dent in the middle. Slice the vegetables.', 'They are about 1.5 cm thick.', 'Don’t knead the meat, or it gets tough.'),
      s('fry', 2, 2, 'Toast the buns', 'bread', 'Toast the cut sides in the dry pan.', 'They are golden.', 'Toasted buns don’t get soggy.'),
      s('fry', 3, 9, 'Fry the patties', 'oil salt pepper cheddar', 'Salt and pepper the patties. Fry them in the hot oil for about 4 minutes on each side. Add the cheese for the last minute and cover.', 'The juice is clear and the middle is not pink.', 'Don’t press them, that pushes out the juice.'),
      s('serve', 0, 0, 'Build it', 'mustard lettuce tomato onion', 'Put mustard, lettuce, the patty, tomato and onion in the bun.', 'The cheese runs down the side.', 'Lettuce at the bottom keeps the bun dry.'),
    ],
  },
  {
    id: 'macncheese', cuisine: 'American', name: 'Mac and cheese', short: 'mac and cheese', line: 'Pasta in a thick, creamy cheese sauce.', aliases: ['pasta', 'Nudeln', 'Käse', 'comfort', 'quick'],
    image: require('../assets/dishes/macncheese.webp'), minutes: 25, when: ['main'], contains: ['Milk', 'Gluten'], tools: 'Two pots and a whisk.',
    ingredients: 'pasta 85, cheddar 55, milk 150, butter 8, flour 8, mustard 0.5 tsp, pepper 0.25 tsp, salt 0.25 tsp',
    steps: [
      s('boil', 3, 9, 'Cook the pasta', 'pasta', 'Boil the pasta in salted water and drain it.', 'It still has a little bite.', 'It gets softer in the sauce.'),
      s('fry', 1, 2, 'Start the sauce', 'butter flour', 'Melt the butter, stir in the flour and keep stirring.', 'It bubbles and smells like biscuits.', 'It should stay pale.'),
      s('simmer', 2, 5, 'Add the milk', 'milk mustard pepper salt', 'Whisk in the milk a little at a time. Add the mustard, pepper and salt and simmer.', 'It coats the back of a spoon.', 'Lumps? Whisk hard off the heat.'),
      s('mix', 0, 0, 'Melt the cheese', 'cheddar', 'Off the heat, stir in the grated cheese, then the pasta.', 'It is smooth and pulls strings.', 'Boiling cheese gets grainy, so turn off the heat first.'),
    ],
  },
  {
    id: 'friedchicken', cuisine: 'American', name: 'Crispy fried chicken', short: 'fried chicken', line: 'Crunchy outside, juicy inside, with a warm potato salad.', aliases: ['Hähnchen', 'crispy', 'comfort'],
    image: require('../assets/dishes/friedchicken.webp'), minutes: 45, when: ['main'], contains: ['Meat', 'Milk', 'Gluten'], tools: 'A deep pan, a pot and two bowls.',
    ingredients: 'chicken 170, yoghurt 40, flour 35, potato 1.5, oil 2.5 tbsp, vinegar 2 tsp, mustard 1 tsp, paprika 1 tsp, pepper 0.5 tsp, bakingpowder 0.25 tsp, salt 0.75 tsp',
    steps: [
      s('boil', 2, 20, 'Boil the potatoes', 'potato', 'Boil the potatoes in pieces in salted water.', 'A knife slides in easily.', 'Start here.'),
      s('mix', 0, 15, 'Marinate the chicken', 'chicken yoghurt', 'Cut boneless chicken into strips and mix it with the yoghurt and half of the salt.', 'Every strip is coated.', 'The yoghurt makes it tender.'),
      s('mix', 0, 0, 'Coat it', 'flour paprika pepper bakingpowder salt', 'Mix the flour, paprika, pepper, baking powder and the rest of the salt. Press the wet chicken into it, all around.', 'The coating looks rough and dry.', 'Rough bits become the crunch, so press hard.'),
      s('fry', 2, 10, 'Fry it', 'oil', 'Heat the oil, about 1 cm deep in a small pan. You need more than you eat, most stays in the pan. Fry the strips on both sides.', 'They are golden brown, and the thickest one is white inside.', 'Never leave hot oil alone, and never pour water on burning oil. Put a lid on it.'),
      s('serve', 0, 0, 'Serve', 'vinegar mustard', 'Mix the warm potatoes with the vinegar, mustard and a spoon of hot water. Serve with the chicken.', 'The chicken still crackles.', 'Rest it on a rack or paper, not in a closed box.'),
    ],
  },
  {
    id: 'chicknoodle', cuisine: 'American', name: 'Chicken noodle soup', short: 'chicken soup', line: 'A warm bowl for cold days and tired evenings.', aliases: ['Hühnersuppe', 'soup', 'Suppe', 'Hähnchen', 'light'],
    image: require('../assets/dishes/chicknoodle.webp'), minutes: 40, when: ['main'], contains: ['Meat', 'Eggs', 'Gluten'], tools: 'One big pot.',
    ingredients: 'chicken 130, eggnoodles 45, carrot 1, onion 0.5, garlic 1 cloves, ginger 5, parsley 4, oil 1 tsp, stock 1.5 tsp, pepper 0.25 tsp, lemon 0.125',
    steps: [
      s('fry', 2, 6, 'Soften the vegetables', 'onion carrot oil garlic ginger', 'Fry the chopped onion and sliced carrot in the oil. Add the garlic and ginger for the last minute.', 'The onion is soft, not brown.', 'Cut the carrot thin, so it cooks in time.'),
      s('simmer', 1, 18, 'Simmer the chicken', 'chicken stock pepper', 'Add the whole pieces of chicken, the stock, pepper and 450 ml of water for each plate. Simmer gently.', 'The thickest piece is white inside.', 'Hard boiling makes it dry.'),
      s('boil', 2, 5, 'Cook the noodles', 'eggnoodles', 'Take out the chicken. Cook the noodles in the soup and pull the chicken apart with two forks.', 'The noodles are soft.', 'For tomorrow, cook the noodles separately.'),
      s('serve', 0, 0, 'Serve', 'parsley lemon', 'Put the chicken back and finish with parsley and a little lemon.', 'It is clear, golden and hot.', 'Lemon makes it taste fresh without more salt.'),
    ],
  },
  {
    id: 'grilledcheese', cuisine: 'American', name: 'Grilled cheese and tomato soup', short: 'grilled cheese', line: 'A crisp cheese sandwich to dip into tomato soup.', aliases: ['sandwich', 'toast', 'Käse', 'Suppe', 'quick'],
    image: require('../assets/dishes/grilledcheese.webp'), minutes: 20, when: ['main'], contains: ['Milk', 'Gluten'], tools: 'A pan and a small pot.',
    ingredients: 'bread 80, cheddar 45, butter 8, tinnedtomato 200, onion 0.25, garlic 1 cloves, milk 40, oil 1 tsp, stock 0.5 tsp, sugar 0.5 tsp',
    steps: [
      s('simmer', 2, 12, 'Make the soup', 'tinnedtomato onion garlic oil stock sugar', 'Fry the chopped onion and garlic in the oil for 3 minutes. Add the tomatoes, stock, sugar and 80 ml of water for each plate.', 'It is thick and no longer sour.', 'Blend it if you like it smooth.'),
      s('mix', 0, 0, 'Build the sandwich', 'bread cheddar butter', 'Spread the butter on the outside of the bread and put the cheese inside.', 'The butter reaches the edges.', 'Butter outside, not inside: that is the crust.'),
      s('fry', 1, 7, 'Toast it slowly', '', 'Toast it over low heat, about 3 minutes on each side.', 'It is golden and the cheese runs.', 'High heat burns the bread before the cheese melts.'),
      s('serve', 0, 0, 'Serve', 'milk', 'Stir the milk into the soup off the heat and serve with the sandwich.', 'The soup is orange and creamy.', 'Cut it diagonally, it dips better.'),
    ],
  },
  {
    id: 'frenchtoast', cuisine: 'American', name: 'French toast', short: 'French toast', line: 'Old bread made golden, soft and sweet.', aliases: ['Arme Ritter', 'Brot', 'Eier', 'sweet'],
    image: require('../assets/dishes/frenchtoast.webp'), minutes: 15, when: ['breakfast'], contains: ['Milk', 'Eggs', 'Gluten'], tools: 'A pan and a flat bowl.',
    ingredients: 'bread 90, eggs 1.5, milk 60, butter 8, honey 2 tsp, cinnamon 0.25 tsp, salt 0.0625 tsp',
    steps: [
      s('mix', 0, 2, 'Soak the bread', 'eggs milk cinnamon salt bread', 'Beat the eggs, milk, cinnamon and salt. Lay the bread in it and turn it once.', 'The bread is heavy but does not break.', 'Bread from yesterday soaks better than fresh bread.'),
      s('fry', 2, 7, 'Fry it', 'butter', 'Melt the butter and fry the bread, about 3 minutes on each side.', 'It is golden and no liquid egg comes out.', 'Medium heat, so the middle cooks too.'),
      s('serve', 0, 0, 'Serve', 'honey', 'Pour the honey over it. Fruit goes well with it.', 'It is crisp at the edges.', 'Eat it hot.'),
    ],
  },
  {
    id: 'scrambled', cuisine: 'American', name: 'Scrambled eggs on toast', short: 'scrambled eggs', line: 'Soft, creamy eggs on crisp toast.', aliases: ['Rührei', 'Eier', 'quick', 'protein'],
    image: require('../assets/dishes/scrambled.webp'), minutes: 10, when: ['breakfast'], contains: ['Milk', 'Eggs', 'Gluten'], tools: 'A non-stick pan.',
    ingredients: 'eggs 3, bread 70, butter 8, milk 15, parsley 1, pepper 0.125 tsp, salt 0.125 tsp',
    steps: [
      s('mix', 0, 0, 'Beat the eggs', 'eggs milk salt pepper', 'Beat the eggs with the milk, salt and pepper. Toast the bread.', 'You see no streaks of white.', 'Toast first, the eggs don’t wait.'),
      s('fry', 1, 4, 'Cook them slowly', 'butter', 'Melt the butter on low heat, pour in the eggs and push them slowly from the edge to the middle.', 'They are soft folds with no liquid left.', 'Take them off a little early, they keep cooking.'),
      s('serve', 0, 0, 'Serve', 'bread parsley', 'Put them on the toast with the parsley.', 'They are shiny, not dry.', 'Tomato or avocado on the side makes it a bigger meal.'),
    ],
  },
  {
    id: 'avotoast', cuisine: 'American', name: 'Avocado toast', short: 'avocado toast', line: 'Crisp bread with avocado, lemon and a little chilli.', aliases: ['Brot', 'quick', 'vegan', 'light'],
    image: require('../assets/dishes/avotoast.webp'), minutes: 8, when: ['breakfast'], contains: ['Gluten'], tools: 'A toaster or pan.',
    ingredients: 'bread 90, avocado 1, lemon 0.25, chilliflakes 0.125 tsp, pepper 0.125 tsp, salt 0.125 tsp',
    steps: [
      s('fry', 2, 4, 'Toast the bread', 'bread', 'Toast the bread until it is really crisp.', 'It sounds hollow when you tap it.', 'Soft toast gets soggy.'),
      s('serve', 0, 0, 'Top it', 'avocado lemon salt pepper chilliflakes', 'Slice the avocado or crush it with a fork and put it on the bread. Add the lemon juice, salt, pepper and chilli.', 'It is green and fresh.', 'A ripe avocado gives a little when you press it. A boiled egg adds protein.'),
    ],
  },
  {
    id: 'muesli', cuisine: 'German', name: 'Müsli with yoghurt', short: 'Müsli', line: 'Oats, yoghurt and fruit. No cooking at all.', aliases: ['muesli', 'Joghurt', 'Haferflocken', 'quick', 'no cooking'],
    image: require('../assets/dishes/muesli.webp'), minutes: 5, when: ['breakfast'], contains: ['Milk', 'Nuts', 'Gluten'], tools: 'A bowl.',
    ingredients: 'oats 55, yoghurt 180, banana 0.5, peanuts 10, honey 1 tsp, cinnamon 0.125 tsp',
    steps: [
      s('fry', 2, 3, 'Toast the oats', 'oats peanuts', 'Toast the oats and chopped nuts in a dry pan. You can skip this when you are in a hurry.', 'They smell nutty.', 'Keep stirring, oats burn fast.'),
      s('serve', 0, 0, 'Put it together', 'yoghurt banana honey cinnamon', 'Put the yoghurt in a bowl, then the oats, sliced fruit, honey and cinnamon.', 'The oats are still crunchy.', 'Use any fruit you have. Berries, like in the photo, are great.'),
    ],
  },
];
