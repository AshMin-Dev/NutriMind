import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useReminder } from '@/components/low-food';
import { BigButton, DishPlate, Icon, Plate, Stepper, Tap, Txt } from '@/components/mango';
import { C } from '@/constants/mango';
import { useMe } from '@/context/me';
import { usePantry } from '@/context/pantry';
import { amountToBuy, isLow, isOnList, recipeAmount } from '@/utils/pantry';

export default function EnjoyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cooked, share, undoDish, taste, rate } = useMe();
  const { entries, kitchen, shopping, addToShopping, addFoods } = usePantry();
  const reminder = useReminder();
  const [busy, setBusy] = useState(false);
  if (!cooked) return <Redirect href="/" />;

  const { dish, used, untracked, plates, mine, others } = cooked;
  const left = plates - mine - others;
  const low = entries.filter((e) => used.some((u) => u.food.id === e.key) && isLow(e.food, e.amount, kitchen));
  const listed = low.every((e) => isOnList(e.food, shopping));
  // Spices that are in the pantry by now are counted from the next dish on.
  const fresh = untracked.filter((u) => !entries.some((e) => e.key === u.food.id));

  const run = async (job: () => Promise<unknown>) => {
    setBusy(true);
    await job();
    setBusy(false);
  };

  return (
    <View style={styles.screen}>
      <ScrollView bounces={false} contentContainerStyle={[styles.inner, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
        <DishPlate dish={dish} size={320} shadow style={{ alignSelf: 'center', marginTop: insets.top - 30, marginBottom: 30 }} />
        <Txt size={46} weight="bold" accessibilityRole="header" style={{ letterSpacing: -1 }}>Enjoy your {dish.short}</Txt>
        <Txt size={18} style={{ marginTop: 8, marginBottom: 20 }}>
          {used.length ? 'Your pantry is already updated.' : 'Nothing was taken from your pantry.'} Only what you eat is counted.
        </Txt>
        <View style={[styles.used, { marginBottom: 10 }]}>
          <Stepper label="I eat" hint={mine ? `${dish.kcal * mine} kcal, ${dish.protein * mine} g protein` : 'Nothing counted yet'} value={String(mine)} lessDisabled={mine <= 0} onLess={() => share(mine - 1, others)} onMore={() => (left > 0 ? share(mine + 1, others) : others > 0 && share(mine + 1, others - 1))} />
          {plates > 1 && <Stepper label="Others eat" value={String(others)} lessDisabled={others <= 0} onLess={() => share(mine, others - 1)} onMore={() => left > 0 && share(mine, others + 1)} />}
          <Txt size={17} weight="bold" accessibilityLiveRegion="polite" style={{ paddingVertical: 10 }}>{left ? `${left} ${left === 1 ? 'serving' : 'servings'} for later. You find ${left === 1 ? 'it' : 'them'} on Today.` : 'Nothing left over.'}</Txt>
        </View>
        <View style={[styles.used, { marginBottom: 10 }]}>
          <Txt size={18} weight="bold">How was it?</Txt>
          <View style={styles.verdicts}>
            {([['loved', 'Loved it'], ['never', 'Not again']] as const).map(([verdict, label]) => {
              const on = taste[verdict].includes(dish.id);
              return (
                <Tap key={verdict} accessibilityState={{ selected: on }} onPress={() => rate(dish.id, on ? null : verdict)} style={[styles.verdict, on && { backgroundColor: verdict === 'loved' ? C.chili : C.ink }]}>
                  {verdict === 'loved' && <Icon name="heart" size={20} width={2.2} color={on ? C.white : C.chili} />}
                  <Txt weight="bold" color={on ? C.white : C.ink}>{label}</Txt>
                </Tap>
              );
            })}
          </View>
          <Txt size={14} color={C.muted}>{taste.never.includes(dish.id) ? 'We will not suggest it again.' : taste.loved.includes(dish.id) ? 'It comes back more often, and you find it under Cook again.' : 'Your answer makes the next suggestions better.'}</Txt>
        </View>
        <View style={styles.used}>
          <View style={styles.usedHead}>
            <Txt size={18} weight="bold" style={{ flex: 1 }}>{used.length ? 'Used from your pantry' : 'Not cooked after all?'}</Txt>
            <Tap onPress={undoDish} hitSlop={8} style={styles.undo}><Txt weight="bold" color={C.chili}>Undo</Txt></Tap>
          </View>
          {used.length > 0 && (
            <View style={styles.foods}>
              {used.map(({ food, amount }) => (
                <View key={food.id} accessible accessibilityLabel={`${food.name}, ${recipeAmount(amount, food)}`} style={styles.food}>
                  <Plate food={food} size={54} />
                  <Txt size={15} weight="bold" style={{ marginTop: 4 }}>{recipeAmount(amount, food)}</Txt>
                </View>
              ))}
            </View>
          )}
        </View>

        {low.length > 0 && (
          <View style={styles.box}>
            <Txt size={18} weight="bold">Almost gone</Txt>
            <Txt style={{ marginTop: 2, marginBottom: 12 }}>{low.map((e) => e.food.name).join(', ')}</Txt>
            <BigButton tone="dark" disabled={busy || listed} label={listed ? 'On your shopping list' : 'Add to Shop'} onPress={() => run(() => addToShopping(low.map((e) => ({ food: e.food, amount: amountToBuy(e.food, e.amount, kitchen) }))))} />
          </View>
        )}

        {fresh.length > 0 && (
          <View style={styles.box}>
            <Txt size={18} weight="bold">Count your spices too?</Txt>
            <Txt style={{ marginTop: 2, marginBottom: 12 }}>{fresh.map((u) => u.food.name).join(', ')}. We add each as full and take out a little every time you cook. You can change that in Pantry.</Txt>
            <BigButton tone="dark" disabled={busy} label="Yes, count them" onPress={() => run(() => addFoods(fresh.map(({ food }) => ({ food, amount: food.pack }))))} />
          </View>
        )}

        {!reminder.on && used.length > 0 && (
          <Tap onPress={() => reminder.set(true)} style={styles.remind}>
            <Icon name="bell" width={2.2} />
            <Txt size={17} weight="bold" style={{ flex: 1 }}>Remind me before food runs out</Txt>
            <Icon name="go" size={20} width={2.4} />
          </Tap>
        )}
        <View style={{ flex: 1, minHeight: 20 }} />
        <BigButton label="Back to today" onPress={() => router.dismissTo('/')} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  verdicts: { flexDirection: 'row', gap: 10, marginTop: 12, marginBottom: 10 },
  verdict: { flex: 1, flexDirection: 'row', gap: 8, height: 50, borderRadius: 25, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  screen: { flex: 1, backgroundColor: C.mango },
  inner: { flexGrow: 1, paddingHorizontal: 22 },
  used: { paddingVertical: 12, paddingHorizontal: 18, borderRadius: 24, backgroundColor: C.white },
  box: { marginTop: 10, padding: 18, borderRadius: 24, backgroundColor: C.white },
  remind: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, marginTop: 10, paddingHorizontal: 18, borderRadius: 20, borderWidth: 2, borderColor: C.ink },
  usedHead: { flexDirection: 'row', alignItems: 'center' },
  undo: { minHeight: 44, justifyContent: 'center' },
  foods: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4, marginBottom: 4 },
  food: { alignItems: 'center', minWidth: 58 },
});
