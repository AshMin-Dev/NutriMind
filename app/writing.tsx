import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FoodPlate, Turning } from '@/components/food-plate';
import { BigButton, DishPlate, Txt } from '@/components/mango';
import { C } from '@/constants/mango';
import { useMe } from '@/context/me';
import { usePantry } from '@/context/pantry';
import { askerFor, writeRecipe } from '@/utils/ai';
import { readFood } from '@/utils/pantry';

/** Shown while the AI writes the full recipe for an idea or a wish. */
export default function WritingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id, name, cuisine = '', foods = '', image = '', credit = '' } = useLocalSearchParams<{ id: string; name: string; cuisine?: string; foods?: string; image?: string; credit?: string }>();
  const { profile, addDish } = useMe();
  const { entries } = usePantry();
  const [problem, setProblem] = useState('');
  const started = useRef(false);
  const open = useRef(true);
  const list = foods.split('|').filter(Boolean).map((f) => readFood(f, 1, 'pcs').food);

  const write = useCallback(async () => {
    setProblem('');
    try {
      const dish = await writeRecipe({ id, name, cuisine, foods: foods.split('|').filter(Boolean).map((f) => readFood(f, 1, 'pcs').food), image: image || undefined, credit: credit || undefined }, askerFor(profile, entries));
      addDish(dish);
      if (open.current) router.replace({ pathname: '/dish/[id]', params: { id } });
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    }
  }, [addDish, credit, cuisine, entries, foods, id, image, name, profile, router]);

  useEffect(() => {
    open.current = true;
    if (!started.current) {
      started.current = true;
      write();
    }
    return () => { open.current = false; };
  }, [write]);

  return (
    <View style={[styles.screen, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
      <View style={styles.middle}>
        {image ? <DishPlate dish={{ name, image }} size={270} /> : problem ? <FoodPlate foods={list} size={250} /> : <Turning><FoodPlate foods={list} size={250} style={styles.plate} /></Turning>}
        <Txt size={34} weight="bold" accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.title}>{problem ? 'That did not work' : name}</Txt>
        <Txt size={18} style={{ textAlign: 'center' }}>{problem || 'Writing the full recipe. This takes a few seconds.'}</Txt>
      </View>
      {!!problem && <BigButton label="Try again" onPress={write} style={{ alignSelf: 'stretch', marginBottom: 10 }} />}
      <BigButton tone="plain" label="Back" onPress={() => router.back()} style={{ alignSelf: 'stretch' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 22, backgroundColor: C.mango },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  plate: { boxShadow: '0px 0px 0px 10px #FFD684' },
  title: { marginTop: 40, marginBottom: 8, textAlign: 'center', letterSpacing: -0.7 },
});
