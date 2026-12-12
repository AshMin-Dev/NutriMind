export type Cuisine = { name: string; countries: string; asian?: boolean; image?: number };

// Only our own plate photos; a kitchen without one shows its first letter.
// Kitchens with checked recipes. Every other country works too: then the AI writes the dishes.
export const CUISINES: Cuisine[] = [
  { name: 'American', countries: 'united states usa canada' },
  { name: 'Chinese', countries: 'china taiwan hong kong', asian: true },
  { name: 'German', countries: 'germany deutschland austria switzerland', image: require('../assets/plates/schnitzel.jpg') },
  { name: 'Greek', countries: 'greece cyprus' },
  { name: 'Indian', countries: 'india', asian: true, image: require('../assets/plates/biryani.jpg') },
  { name: 'Italian', countries: 'italy italia' },
  { name: 'Japanese', countries: 'japan', asian: true },
  { name: 'Mexican', countries: 'mexico' },
  { name: 'Middle Eastern', countries: 'lebanon syria jordan egypt iraq palestine israel yemen', image: require('../assets/plates/shakshuka.jpg') },
  { name: 'Pakistani', countries: 'pakistan', asian: true, image: require('../assets/plates/karahi.jpg') },
  { name: 'Thai', countries: 'thailand', asian: true },
];

export const ASIAN = CUISINES.filter((c) => c.asian).map((c) => c.name);
export const cuisineImage = (name: string): number | undefined =>
  name === 'Asian' ? undefined : CUISINES.find((c) => c.name === name)?.image;

/** The kitchen of the country somebody lives in, if we know it. */
export const cuisineOf = (country: string) => {
  const wanted = country.trim().toLowerCase();
  return wanted ? CUISINES.find((c) => c.countries.includes(wanted))?.name : undefined;
};
