export type BaseUnit = 'g' | 'ml' | 'pcs';
// dry and spice: planned by the month. fresh: planned by the week. treat / other: no target.
export type FoodKind = 'dry' | 'fresh' | 'spice' | 'treat' | 'other';

export type Food = {
  id: string;
  name: string;
  /** Other names people search for: Urdu/Hindi, German, English. */
  aliases: string[];
  unit: BaseUnit;
  /** How much one tap on + or - changes. */
  step: number;
  /** A usual pack in the shop. */
  pack: number;
  /** Starting guess for one person who cooks 10 meals a week at home; 0 means no target. */
  need: number;
  kind: FoodKind;
  image?: number;
  /** Average weight of one piece, so "500 g lemons" can be counted. */
  gramsPerPiece?: number;
  /** Bought by weight, but recipes count it: 1 kg onions at home, "2 onions" in the pan. */
  count?: boolean;
  /** Grams or millilitres in one teaspoon, for foods that recipes measure with a spoon. */
  spoon?: number;
  /** kcal, protein, carbs and fat in 100 g or 100 ml. Rounded from common food tables. */
  per100?: [number, number, number, number];
  /** Recipes count this food in cloves of 5 g. */
  cloves?: boolean;
};

export const FOODS: Food[] = [
  { id: 'rice', name: 'Rice', aliases: ['chawal', 'Reis', 'basmati'], unit: 'g', step: 250, pack: 1000, need: 2000, kind: 'dry', per100: [355, 7, 79, 0.7], image: require('../assets/foods/rice.webp') },
  { id: 'redlentils', name: 'Red lentils', aliases: ['masoor daal', 'daal', 'dal', 'rote Linsen'], unit: 'g', step: 100, pack: 500, need: 1000, kind: 'dry', per100: [350, 24, 56, 1.5], image: require('../assets/foods/redlentils.webp') },
  { id: 'flour', name: 'Wheat flour', aliases: ['flour', 'atta', 'Weizenmehl', 'Mehl'], unit: 'g', step: 250, pack: 1000, need: 3000, kind: 'dry', per100: [345, 11, 71, 1.2], image: require('../assets/foods/flour.webp') },
  { id: 'oats', name: 'Oats', aliases: ['Haferflocken'], unit: 'g', step: 50, pack: 500, need: 1000, kind: 'dry', per100: [370, 13, 59, 7], image: require('../assets/foods/oats.webp') },
  { id: 'kidneybeans', name: 'Kidney beans', aliases: ['rajma', 'Kidneybohnen'], unit: 'g', step: 100, pack: 400, need: 600, kind: 'dry', per100: [115, 8, 16, 0.6], image: require('../assets/foods/kidneybeans.webp') },
  { id: 'tomatopaste', name: 'Tomato paste', aliases: ['Tomatenmark'], unit: 'g', step: 50, pack: 200, need: 300, kind: 'dry', spoon: 6, per100: [85, 4.5, 15, 0.4], image: require('../assets/foods/tomatopaste.webp') },
  { id: 'chicken', name: 'Chicken', aliases: ['murgh', 'Hähnchen'], unit: 'g', step: 100, pack: 500, need: 700, kind: 'fresh', gramsPerPiece: 150, per100: [130, 22, 0, 4.5], image: require('../assets/foods/chicken.webp') },
  { id: 'milk', name: 'Milk', aliases: ['doodh', 'Milch'], unit: 'ml', step: 250, pack: 1000, need: 1500, kind: 'fresh', per100: [64, 3.4, 4.8, 3.5], image: require('../assets/foods/milk.webp') },
  { id: 'eggs', name: 'Eggs', aliases: ['egg', 'anda', 'Eier'], unit: 'pcs', step: 1, pack: 10, need: 6, kind: 'fresh', gramsPerPiece: 55, per100: [143, 12.6, 0.7, 9.5], image: require('../assets/foods/eggs.webp') },
  { id: 'cheddar', name: 'Cheddar', aliases: ['cheddar cheese', 'cheese', 'Käse'], unit: 'g', step: 20, pack: 200, need: 200, kind: 'fresh', per100: [405, 25, 0.5, 33], image: require('../assets/foods/cheddar.webp') },
  { id: 'tomato', name: 'Tomatoes', aliases: ['tomato', 'tamatar', 'Tomaten'], unit: 'g', step: 100, pack: 500, need: 600, kind: 'fresh', gramsPerPiece: 100, count: true, per100: [18, 0.9, 3.5, 0.2], image: require('../assets/foods/tomato.webp') },
  { id: 'onion', name: 'Onions', aliases: ['onion', 'pyaz', 'Zwiebeln'], unit: 'g', step: 100, pack: 1000, need: 400, kind: 'fresh', gramsPerPiece: 100, count: true, per100: [38, 1.1, 8, 0.1], image: require('../assets/foods/onion.webp') },
  { id: 'ginger', name: 'Ginger', aliases: ['adrak', 'Ingwer'], unit: 'g', step: 20, pack: 100, need: 40, kind: 'fresh', per100: [70, 1.8, 15, 0.8], image: require('../assets/foods/ginger.webp') },
  { id: 'brownlentils', name: 'Brown lentils', aliases: ['sabut masoor', 'braune Linsen'], unit: 'g', step: 100, pack: 500, need: 400, kind: 'dry', per100: [340, 24, 52, 1.2], image: require('../assets/foods/brownlentils.webp') },
  { id: 'greenlentils', name: 'Green lentils', aliases: ['grüne Linsen'], unit: 'g', step: 100, pack: 500, need: 400, kind: 'dry', per100: [340, 24, 52, 1.2], image: require('../assets/foods/greenlentils.webp') },
  { id: 'blacklentils', name: 'Black lentils', aliases: ['beluga', 'schwarze Linsen'], unit: 'g', step: 100, pack: 500, need: 400, kind: 'dry', per100: [340, 25, 50, 1.6], image: require('../assets/foods/blacklentils.webp') },
  { id: 'chanadaal', name: 'Chana daal', aliases: ['split chickpea lentils'], unit: 'g', step: 100, pack: 500, need: 400, kind: 'dry', per100: [360, 21, 56, 5], image: require('../assets/foods/chanadaal.webp') },
  { id: 'chickpeas', name: 'Chickpeas', aliases: ['chickpea', 'chana', 'chole', 'Kichererbsen'], unit: 'g', step: 50, pack: 400, need: 600, kind: 'dry', per100: [125, 7, 17, 2.5], image: require('../assets/foods/chickpeas.webp') },
  { id: 'pasta', name: 'Pasta', aliases: ['spaghetti', 'noodles', 'Nudeln'], unit: 'g', step: 100, pack: 500, need: 500, kind: 'dry', per100: [355, 12.5, 71, 1.6], image: require('../assets/foods/spaghetti.webp') },
  { id: 'garlic', name: 'Garlic', aliases: ['lehsan', 'Knoblauch'], unit: 'g', step: 5, pack: 50, need: 30, kind: 'fresh', cloves: true, per100: [140, 6, 28, 0.5], image: require('../assets/foods/garlic.webp') },
  { id: 'yoghurt', name: 'Yoghurt', aliases: ['yogurt', 'dahi', 'Joghurt'], unit: 'g', step: 50, pack: 500, need: 400, kind: 'fresh', per100: [64, 3.6, 4.7, 3.5], image: require('../assets/foods/yoghurt.webp') },
  { id: 'banana', name: 'Bananas', aliases: ['banana', 'kela', 'Bananen'], unit: 'pcs', step: 1, pack: 5, need: 4, kind: 'fresh', gramsPerPiece: 120, per100: [90, 1.1, 20, 0.3], image: require('../assets/foods/banana.webp') },
  { id: 'carrot', name: 'Carrots', aliases: ['carrot', 'gajar', 'Karotten', 'Möhren'], unit: 'g', step: 100, pack: 1000, need: 250, kind: 'fresh', gramsPerPiece: 80, count: true, per100: [38, 0.9, 8, 0.2], image: require('../assets/foods/carrot.webp') },
  { id: 'springonion', name: 'Spring onions', aliases: ['spring onion', 'hara pyaz', 'Frühlingszwiebeln'], unit: 'pcs', step: 1, pack: 6, need: 3, kind: 'fresh', gramsPerPiece: 15, per100: [30, 1.8, 5.5, 0.2], image: require('../assets/foods/springonion.webp') },
  { id: 'feta', name: 'Feta', aliases: ['feta cheese', 'Schafskäse'], unit: 'g', step: 20, pack: 200, need: 100, kind: 'fresh', per100: [265, 15, 1.5, 22], image: require('../assets/foods/feta.webp') },
  { id: 'cola', name: 'Cold drink', aliases: ['cola', 'soda', 'Limo'], unit: 'pcs', step: 1, pack: 3, need: 0, kind: 'treat', per100: [139, 0, 35, 0], image: require('../assets/foods/cola.webp') },
  { id: 'salt', name: 'Salt', aliases: ['namak', 'Salz'], unit: 'g', step: 10, pack: 500, need: 100, kind: 'spice', spoon: 6, per100: [0, 0, 0, 0], image: require('../assets/foods/salt.webp') },
  { id: 'pepper', name: 'Black pepper', aliases: ['pepper', 'kali mirch', 'Pfeffer'], unit: 'g', step: 5, pack: 50, need: 10, kind: 'spice', spoon: 2.3, per100: [250, 10, 40, 3.3], image: require('../assets/foods/pepper.webp') },
  { id: 'oil', name: 'Cooking oil', aliases: ['oil', 'vegetable oil', 'sunflower oil', 'tel', 'Öl'], unit: 'ml', step: 50, pack: 1000, need: 300, kind: 'spice', spoon: 5, per100: [828, 0, 0, 92], image: require('../assets/foods/oil.webp') },
  { id: 'oliveoil', name: 'Olive oil', aliases: ['extra virgin olive oil', 'Olivenöl'], unit: 'ml', step: 50, pack: 500, need: 150, kind: 'spice', spoon: 5, per100: [828, 0, 0, 92], image: require('../assets/foods/oliveoil.webp') },
  { id: 'sugar', name: 'Sugar', aliases: ['white sugar', 'cheeni', 'Zucker'], unit: 'g', step: 50, pack: 1000, need: 300, kind: 'spice', spoon: 4, per100: [400, 0, 100, 0], image: require('../assets/foods/sugar.webp') },
  { id: 'turmeric', name: 'Turmeric', aliases: ['ground turmeric', 'haldi', 'Kurkuma'], unit: 'g', step: 5, pack: 50, need: 10, kind: 'spice', spoon: 3, per100: [310, 9.7, 50, 3.3], image: require('../assets/foods/turmeric.webp') },
  { id: 'cumin', name: 'Cumin', aliases: ['cumin seeds', 'ground cumin', 'zeera', 'Kreuzkümmel'], unit: 'g', step: 5, pack: 50, need: 15, kind: 'spice', spoon: 2.1, per100: [375, 18, 34, 22], image: require('../assets/foods/cumin.webp') },
  { id: 'corianderpowder', name: 'Ground coriander', aliases: ['coriander powder', 'dhania powder', 'Koriander gemahlen'], unit: 'g', step: 5, pack: 50, need: 15, kind: 'spice', spoon: 1.8, per100: [300, 12, 30, 18], image: require('../assets/foods/corianderpowder.webp') },
  { id: 'chillipowder', name: 'Chilli powder', aliases: ['red chilli powder', 'chili powder', 'lal mirch', 'Chilipulver'], unit: 'g', step: 5, pack: 50, need: 10, kind: 'spice', spoon: 2.6, per100: [280, 13, 30, 14], image: require('../assets/foods/chillipowder.webp') },
  { id: 'garammasala', name: 'Garam masala', aliases: [], unit: 'g', step: 5, pack: 50, need: 10, kind: 'spice', spoon: 2, per100: [330, 14, 40, 15], image: require('../assets/foods/garammasala.webp') },
  { id: 'currypowder', name: 'Curry powder', aliases: ['Currypulver'], unit: 'g', step: 5, pack: 50, need: 10, kind: 'spice', spoon: 2, per100: [325, 14, 35, 14], image: require('../assets/foods/currypowder.webp') },
  { id: 'paprika', name: 'Paprika powder', aliases: ['paprika', 'sweet paprika', 'smoked paprika', 'Paprikapulver'], unit: 'g', step: 5, pack: 50, need: 10, kind: 'spice', spoon: 2.3, per100: [280, 14, 20, 13], image: require('../assets/foods/paprika.webp') },
  { id: 'oregano', name: 'Oregano', aliases: ['dried oregano'], unit: 'g', step: 2, pack: 15, need: 5, kind: 'spice', spoon: 1, per100: [265, 9, 27, 4.3], image: require('../assets/foods/oregano.webp') },
  { id: 'cinnamon', name: 'Cinnamon', aliases: ['ground cinnamon', 'darchini', 'Zimt'], unit: 'g', step: 5, pack: 40, need: 5, kind: 'spice', spoon: 2.6, per100: [245, 4, 28, 1.2], image: require('../assets/foods/cinnamon.webp') },
  { id: 'chilliflakes', name: 'Chilli flakes', aliases: ['red pepper flakes', 'Chiliflocken'], unit: 'g', step: 5, pack: 40, need: 5, kind: 'spice', spoon: 1.8, per100: [310, 12, 30, 17], image: require('../assets/foods/chilliflakes.webp') },
  { id: 'stock', name: 'Vegetable stock powder', aliases: ['stock powder', 'vegetable stock', 'chicken stock', 'Gemüsebrühe'], unit: 'g', step: 10, pack: 150, need: 30, kind: 'spice', spoon: 4, per100: [190, 8, 25, 6], image: require('../assets/foods/stock.webp') },
  { id: 'bakingpowder', name: 'Baking powder', aliases: ['Backpulver'], unit: 'g', step: 5, pack: 75, need: 10, kind: 'spice', spoon: 4.5, per100: [100, 0, 25, 0], image: require('../assets/foods/bakingpowder.webp') },
  { id: 'yeast', name: 'Dry yeast', aliases: ['instant yeast', 'Trockenhefe'], unit: 'g', step: 7, pack: 28, need: 0, kind: 'spice', spoon: 3, per100: [325, 40, 20, 7.6], image: require('../assets/foods/yeast.webp') },
  { id: 'soysauce', name: 'Soy sauce', aliases: ['light soy sauce', 'Sojasauce'], unit: 'ml', step: 25, pack: 250, need: 40, kind: 'spice', spoon: 5, per100: [60, 8, 5, 0], image: require('../assets/foods/soysauce.webp') },
  { id: 'vinegar', name: 'Vinegar', aliases: ['white wine vinegar', 'rice vinegar', 'sirka', 'Essig'], unit: 'ml', step: 50, pack: 500, need: 30, kind: 'spice', spoon: 5, per100: [20, 0, 0.5, 0], image: require('../assets/foods/vinegar.webp') },
  { id: 'fishsauce', name: 'Fish sauce', aliases: ['Fischsauce'], unit: 'ml', step: 25, pack: 200, need: 0, kind: 'spice', spoon: 5, per100: [35, 5, 3.6, 0], image: require('../assets/foods/fishsauce.webp') },
  { id: 'misopaste', name: 'Miso paste', aliases: ['miso'], unit: 'g', step: 20, pack: 200, need: 0, kind: 'spice', spoon: 6, per100: [200, 12, 25, 6], image: require('../assets/foods/misopaste.webp') },
  { id: 'honey', name: 'Honey', aliases: ['shehad', 'Honig'], unit: 'g', step: 25, pack: 500, need: 80, kind: 'spice', spoon: 7, per100: [305, 0.3, 76, 0], image: require('../assets/foods/honey.webp') },
  { id: 'mustard', name: 'Mustard', aliases: ['Senf'], unit: 'g', step: 25, pack: 200, need: 30, kind: 'spice', spoon: 5, per100: [90, 5, 5, 5], image: require('../assets/foods/mustard.webp') },
  { id: 'butter', name: 'Butter', aliases: ['unsalted butter', 'makhan'], unit: 'g', step: 25, pack: 250, need: 60, kind: 'fresh', spoon: 4.7, per100: [740, 0.7, 0.6, 82], image: require('../assets/foods/butter.webp') },
  { id: 'potato', name: 'Potatoes', aliases: ['potato', 'aloo', 'Kartoffeln'], unit: 'g', step: 250, pack: 2000, need: 600, kind: 'fresh', gramsPerPiece: 120, count: true, per100: [77, 2, 16, 0.1], image: require('../assets/foods/potato.webp') },
  { id: 'bread', name: 'Bread', aliases: ['toast', 'double roti', 'Brot'], unit: 'g', step: 50, pack: 500, need: 300, kind: 'fresh', per100: [250, 8.5, 47, 2], image: require('../assets/foods/bread.webp') },
  { id: 'bellpepper', name: 'Bell peppers', aliases: ['bell pepper', 'red bell pepper', 'red pepper', 'shimla mirch', 'Paprikaschote'], unit: 'pcs', step: 1, pack: 3, need: 1, kind: 'fresh', gramsPerPiece: 150, per100: [30, 1, 5, 0.3], image: require('../assets/foods/bellpepper.webp') },
  { id: 'cucumber', name: 'Cucumbers', aliases: ['cucumber', 'kheera', 'Gurke'], unit: 'pcs', step: 1, pack: 1, need: 1, kind: 'fresh', gramsPerPiece: 350, per100: [14, 0.7, 2.2, 0.1], image: require('../assets/foods/cucumber.webp') },
  { id: 'lemon', name: 'Lemons', aliases: ['lemon', 'nimbu', 'Zitrone'], unit: 'pcs', step: 1, pack: 3, need: 1, kind: 'fresh', gramsPerPiece: 90, per100: [20, 0.5, 4, 0.2], image: require('../assets/foods/lemon.webp') },
  { id: 'lime', name: 'Limes', aliases: ['lime', 'Limette'], unit: 'pcs', step: 1, pack: 3, need: 0, kind: 'fresh', gramsPerPiece: 60, per100: [20, 0.5, 4, 0.2], image: require('../assets/foods/lime.webp') },
  { id: 'mushroom', name: 'Mushrooms', aliases: ['mushroom', 'Champignons', 'Pilze'], unit: 'g', step: 50, pack: 250, need: 0, kind: 'fresh', per100: [22, 3, 1, 0.3], image: require('../assets/foods/mushroom.webp') },
  { id: 'broccoli', name: 'Broccoli', aliases: ['Brokkoli'], unit: 'g', step: 100, pack: 500, need: 0, kind: 'fresh', per100: [34, 3, 3, 0.4], image: require('../assets/foods/broccoli.webp') },
  { id: 'courgette', name: 'Courgettes', aliases: ['courgette', 'zucchini'], unit: 'pcs', step: 1, pack: 2, need: 0, kind: 'fresh', gramsPerPiece: 200, per100: [18, 1.4, 2.2, 0.3], image: require('../assets/foods/courgette.webp') },
  { id: 'spinach', name: 'Spinach', aliases: ['palak', 'Spinat'], unit: 'g', step: 50, pack: 250, need: 0, kind: 'fresh', per100: [23, 2.9, 1.2, 0.4], image: require('../assets/foods/spinach.webp') },
  { id: 'cabbage', name: 'Cabbage', aliases: ['white cabbage', 'band gobi', 'Kohl'], unit: 'g', step: 100, pack: 800, need: 0, kind: 'fresh', per100: [25, 1.3, 4.2, 0.1], image: require('../assets/foods/cabbage.webp') },
  { id: 'lettuce', name: 'Lettuce', aliases: ['salad', 'Salat'], unit: 'pcs', step: 1, pack: 1, need: 0, kind: 'fresh', gramsPerPiece: 300, per100: [14, 1.3, 1.4, 0.2], image: require('../assets/foods/lettuce.webp') },
  { id: 'avocado', name: 'Avocados', aliases: ['avocado'], unit: 'pcs', step: 1, pack: 2, need: 0, kind: 'fresh', gramsPerPiece: 170, per100: [165, 2, 2, 15], image: require('../assets/foods/avocado.webp') },
  { id: 'beansprouts', name: 'Bean sprouts', aliases: ['Sojasprossen'], unit: 'g', step: 50, pack: 200, need: 0, kind: 'fresh', per100: [30, 3, 4, 0.2], image: require('../assets/foods/beansprouts.webp') },
  { id: 'coriander', name: 'Fresh coriander', aliases: ['coriander', 'cilantro', 'hara dhania', 'Koriander'], unit: 'g', step: 5, pack: 30, need: 0, kind: 'fresh', per100: [23, 2, 1, 0.5], image: require('../assets/foods/coriander.webp') },
  { id: 'parsley', name: 'Parsley', aliases: ['fresh parsley', 'Petersilie'], unit: 'g', step: 5, pack: 30, need: 0, kind: 'fresh', per100: [36, 3, 4, 0.8], image: require('../assets/foods/parsley.webp') },
  { id: 'basil', name: 'Basil', aliases: ['fresh basil', 'Basilikum'], unit: 'g', step: 5, pack: 20, need: 0, kind: 'fresh', per100: [25, 3, 2, 0.6], image: require('../assets/foods/basil.webp') },
  { id: 'mincedbeef', name: 'Minced beef', aliases: ['ground beef', 'beef mince', 'qeema', 'Rinderhack'], unit: 'g', step: 100, pack: 500, need: 0, kind: 'fresh', per100: [240, 18.5, 0, 18], image: require('../assets/foods/mincedbeef.webp') },
  { id: 'beef', name: 'Beef', aliases: ['beef steak', 'gosht', 'Rindfleisch'], unit: 'g', step: 100, pack: 500, need: 0, kind: 'fresh', per100: [140, 22, 0, 5.5], image: require('../assets/foods/beef.webp') },
  { id: 'pork', name: 'Pork', aliases: ['pork loin', 'pork belly', 'Schweinefleisch'], unit: 'g', step: 100, pack: 500, need: 0, kind: 'fresh', per100: [140, 22, 0, 5.5], image: require('../assets/foods/pork.webp') },
  { id: 'sausage', name: 'Sausages', aliases: ['sausage', 'bratwurst', 'Würstchen'], unit: 'pcs', step: 1, pack: 4, need: 0, kind: 'fresh', gramsPerPiece: 100, per100: [290, 13, 1, 26], image: require('../assets/foods/sausage.webp') },
  { id: 'prawns', name: 'Prawns', aliases: ['prawn', 'shrimp', 'jheenga', 'Garnelen'], unit: 'g', step: 50, pack: 250, need: 0, kind: 'fresh', per100: [80, 18, 0.5, 0.8], image: require('../assets/foods/prawns.webp') },
  { id: 'salmon', name: 'Salmon', aliases: ['salmon fillet', 'Lachs'], unit: 'g', step: 50, pack: 250, need: 0, kind: 'fresh', per100: [200, 20, 0, 13], image: require('../assets/foods/salmon.webp') },
  { id: 'tofu', name: 'Tofu', aliases: [], unit: 'g', step: 50, pack: 200, need: 0, kind: 'fresh', per100: [130, 13, 2, 8], image: require('../assets/foods/tofu.webp') },
  { id: 'cream', name: 'Cream', aliases: ['heavy cream', 'cooking cream', 'malai', 'Sahne'], unit: 'ml', step: 50, pack: 200, need: 0, kind: 'fresh', per100: [290, 2.4, 3.4, 30], image: require('../assets/foods/cream.webp') },
  { id: 'parmesan', name: 'Parmesan', aliases: ['grated parmesan'], unit: 'g', step: 20, pack: 150, need: 0, kind: 'fresh', per100: [400, 33, 0, 29], image: require('../assets/foods/parmesan.webp') },
  { id: 'mozzarella', name: 'Mozzarella', aliases: [], unit: 'g', step: 25, pack: 125, need: 0, kind: 'fresh', per100: [250, 18, 1.5, 19], image: require('../assets/foods/mozzarella.webp') },
  { id: 'tinnedtomato', name: 'Tinned tomatoes', aliases: ['canned tomatoes', 'chopped tomatoes', 'passata', 'Dosentomaten'], unit: 'g', step: 100, pack: 400, need: 400, kind: 'dry', per100: [22, 1.1, 3.8, 0.2], image: require('../assets/foods/tinnedtomato.webp') },
  { id: 'coconutmilk', name: 'Coconut milk', aliases: ['Kokosmilch'], unit: 'ml', step: 100, pack: 400, need: 0, kind: 'dry', per100: [185, 1.8, 2.7, 18.5], image: require('../assets/foods/coconutmilk.webp') },
  { id: 'sweetcorn', name: 'Sweetcorn', aliases: ['corn', 'Mais'], unit: 'g', step: 50, pack: 285, need: 0, kind: 'dry', per100: [85, 2.9, 14, 1.4], image: require('../assets/foods/sweetcorn.webp') },
  { id: 'peas', name: 'Peas', aliases: ['green peas', 'matar', 'Erbsen'], unit: 'g', step: 50, pack: 400, need: 0, kind: 'fresh', per100: [80, 5.4, 11, 0.5], image: require('../assets/foods/peas.webp') },
  { id: 'olives', name: 'Olives', aliases: ['black olives', 'Oliven'], unit: 'g', step: 25, pack: 180, need: 0, kind: 'dry', per100: [145, 1, 1, 15], image: require('../assets/foods/olives.webp') },
  { id: 'sauerkraut', name: 'Sauerkraut', aliases: [], unit: 'g', step: 100, pack: 500, need: 0, kind: 'dry', per100: [19, 1, 2.5, 0.1], image: require('../assets/foods/sauerkraut.webp') },
  { id: 'eggnoodles', name: 'Egg noodles', aliases: ['ramen noodles', 'wheat noodles', 'Mie-Nudeln'], unit: 'g', step: 50, pack: 250, need: 0, kind: 'dry', per100: [350, 13, 69, 2.5], image: require('../assets/foods/eggnoodles.webp') },
  { id: 'ricenoodles', name: 'Rice noodles', aliases: ['Reisnudeln'], unit: 'g', step: 50, pack: 250, need: 0, kind: 'dry', per100: [355, 6.5, 80, 0.6], image: require('../assets/foods/ricenoodles.webp') },
  { id: 'tortilla', name: 'Tortillas', aliases: ['corn tortillas', 'tortilla'], unit: 'pcs', step: 1, pack: 8, need: 0, kind: 'dry', gramsPerPiece: 40, per100: [220, 5.5, 44, 2.5], image: require('../assets/foods/tortilla.webp') },
  { id: 'breadcrumbs', name: 'Breadcrumbs', aliases: ['bread crumbs', 'Paniermehl', 'Semmelbrösel'], unit: 'g', step: 25, pack: 400, need: 0, kind: 'dry', per100: [360, 11, 73, 2], image: require('../assets/foods/breadcrumbs.webp') },
  { id: 'peanuts', name: 'Peanuts', aliases: ['roasted peanuts', 'moong phali', 'Erdnüsse'], unit: 'g', step: 25, pack: 200, need: 0, kind: 'dry', per100: [590, 26, 12, 49], image: require('../assets/foods/peanuts.webp') },
];
