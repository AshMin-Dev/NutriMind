import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DishPlate, Tap, Txt } from '@/components/mango';
import { MealSheet } from '@/components/meal-sheet';
import { C } from '@/constants/mango';
import { useMe, type Meal } from '@/context/me';

/** Today's meals. Tapping one shows what was in it, and lets the user take it back. */
export function EatenList({ meals }: { meals: Meal[] }) {
  const { dishes, pots } = useMe();
  const [opened, setOpened] = useState<Meal | null>(null);
  return (
    <View>
      {meals.map((m) => (
        <Tap key={m.id} accessibilityLabel={`${m.name}, ${m.kcal} kcal`} onPress={() => setOpened(m)} style={styles.meal}>
          <DishPlate dish={{ name: m.name, image: dishes.find((d) => d.id === m.dishId)?.image ?? pots.find((p) => p.id === m.potId)?.image, ingredients: m.foods ?? pots.find((p) => p.id === m.potId)?.foods.map((food) => ({ food })) }} size={54} />
          <View style={{ flex: 1 }}>
            <Txt size={14} color={C.muted}>{m.meal}</Txt>
            <Txt size={17} weight="semibold" numberOfLines={1}>{m.name}</Txt>
          </View>
          <Txt size={15} color={C.muted}>{m.kcal} kcal</Txt>
        </Tap>
      ))}
      {!meals.length && <Txt size={15} color={C.muted}>Nothing yet. Add a breakfast, a snack or something you ate outside.</Txt>}
      {opened && <MealSheet meal={opened} onClose={() => setOpened(null)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  meal: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 68 },
});
