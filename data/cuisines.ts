export type Cuisine = { name: string; countries: string; asian?: boolean; image: number };

// Kitchens with checked recipes. Every other country works too: then the AI writes the dishes.
export const CUISINES: Cuisine[] = [
  { name: 'American', countries: 'united states usa canada', image: require('../assets/dishes/pancakes.webp') },
  { name: 'Chinese', countries: 'china taiwan hong kong', asian: true, image: require('../assets/dishes/chowmein.webp') },
  { name: 'German', countries: 'germany deutschland austria switzerland', image: require('../assets/dishes/schnitzel.webp') },
  { name: 'Greek', countries: 'greece cyprus', image: require('../assets/dishes/greeksalad.webp') },
  { name: 'Indian', countries: 'india', asian: true, image: require('../assets/dishes/curry.webp') },
  { name: 'Italian', countries: 'italy italia', image: require('../assets/dishes/spaghetti.webp') },
  { name: 'Japanese', countries: 'japan', asian: true, image: require('../assets/dishes/ramen.webp') },
  { name: 'Mexican', countries: 'mexico', image: require('../assets/dishes/tacos.webp') },
  { name: 'Middle Eastern', countries: 'lebanon syria jordan egypt iraq palestine israel yemen', image: require('../assets/dishes/shakshuka.webp') },
  { name: 'Pakistani', countries: 'pakistan', asian: true, image: require('../assets/dishes/karahi.webp') },
  { name: 'Thai', countries: 'thailand', asian: true, image: require('../assets/dishes/padthai.webp') },
];

export const ASIAN = CUISINES.filter((c) => c.asian).map((c) => c.name);
export const cuisineImage = (name: string): number | undefined =>
  name === 'Asian' ? cuisineImage('Thai') : CUISINES.find((c) => c.name === name)?.image;

/** The kitchen of the country somebody lives in, if we know it. */
export const cuisineOf = (country: string) => {
  const wanted = country.trim().toLowerCase();
  return wanted ? CUISINES.find((c) => c.countries.includes(wanted))?.name : undefined;
};
