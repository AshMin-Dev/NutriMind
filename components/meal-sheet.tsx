import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { C } from '@/constants/mango';
import { useMe, type Meal } from '@/context/me';
import { portionText } from '@/utils/portions';

import { BigButton, Plate, Sheet, Txt } from './mango';

/** What was eaten, with the numbers, and a way to take it back. */
export function MealSheet({ meal, onClose }: { meal: Meal; onClose: () => void }) {
  const router = useRouter();
  const { dishes, removeMeal } = useMe();
  const known = dishes.some((d) => d.id === meal.dishId);
  return (
    <Sheet visible onClose={onClose}>
      <Txt size={26} weight="bold" accessibilityRole="header">{meal.name}</Txt>
      <Txt color={C.muted}>{meal.meal}, {new Date(meal.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</Txt>
      {meal.foods?.map((f) => (
        <View key={f.food.id} style={styles.food}>
          <Plate food={f.food} size={44} />
          <Txt weight="semibold" style={{ flex: 1 }}>{f.food.name}, {portionText(f.food, f.amount)}</Txt>
          <Txt color={C.muted}>{f.kcal} kcal</Txt>
        </View>
      ))}
      <View style={styles.numbers}>
        {[['kcal', meal.kcal], ['Protein', `${meal.protein} g`], ['Carbs', `${meal.carbs} g`], ['Fat', `${meal.fat} g`]].map(([label, value]) => (
          <View key={label} style={{ flex: 1 }}><Txt size={22} weight="bold">{value}</Txt><Txt size={14} color={C.muted}>{label}</Txt></View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <BigButton tone="plain" label="I didn’t eat this" onPress={() => { removeMeal(meal); onClose(); }} style={{ flex: 1 }} />
        {known && <BigButton label="See recipe" onPress={() => { onClose(); router.push({ pathname: '/dish/[id]', params: { id: meal.dishId } }); }} style={{ flex: 1 }} />}
      </View>
      {(meal.used?.length || meal.potId) ? <Txt size={14} color={C.muted} style={{ marginTop: 10 }}>If you remove it, {meal.potId ? 'the serving goes back to your leftovers' : 'the food goes back into your pantry'}.</Txt> : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  food: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 },
  numbers: { flexDirection: 'row', gap: 8, marginVertical: 18, padding: 16, borderRadius: 20, backgroundColor: C.soft },
});
