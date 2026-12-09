import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BigButton, Heading, Icon, Plate, RoundButton, Tap, Txt } from '@/components/mango';
import { C, F } from '@/constants/mango';
import { useMe, type Meal } from '@/context/me';
import { usePantry } from '@/context/pantry';
import { FOODS } from '@/data/foods';
import { askerFor, readEaten, type Plateful } from '@/utils/ai';
import { mealAt } from '@/utils/dishes';
import { plateful, portionOf, portionText, resize, SNACKS } from '@/utils/portions';

/** The plates somebody often has at this time of day, the most usual one first. */
function usualPlates(meals: Meal[], now: Date) {
  const plates = new Map<string, { meal: Meal; times: number }>();
  for (const meal of meals) {
    if (!meal.foods?.length || meal.meal !== mealAt(now)) continue;
    const key = meal.foods.map((f) => f.food.id).sort().join();
    plates.set(key, { meal, times: (plates.get(key)?.times ?? 0) + 1 });
  }
  return [...plates.values()].sort((a, b) => b.times - a.times).slice(0, 3).map((p) => p.meal);
}

export default function EatScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, meals, pots, eatPot, eatFoods } = useMe();
  const { entries } = usePantry();
  const [plate, setPlate] = useState<Plateful[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [outside, setOutside] = useState(false);
  const [now] = useState(() => new Date());

  const usual = usualPlates(meals, now);
  const waiting = pots.filter((p) => p.left > 0);
  const snacks = SNACKS.flatMap((id) => FOODS.find((f) => f.id === id) ?? []).sort((a, b) => Number(entries.some((e) => e.key === b.id && e.amount > 0)) - Number(entries.some((e) => e.key === a.id && e.amount > 0)));
  const kcal = plate.reduce((sum, p) => sum + p.kcal, 0);
  const protein = plate.reduce((sum, p) => sum + p.protein, 0);

  const add = (items: Plateful[]) => setPlate((all) => items.reduce((list, item) => {
    const same = list.find((p) => p.food.id === item.food.id);
    return same ? list.map((p) => (p === same ? resize(p, p.amount + item.amount) : p)) : [...list, item];
  }, all));

  const change = (item: Plateful, by: number) => {
    const step = item.food.per100 ? portionOf(item.food) : 0.5;
    const amount = item.amount + by * step;
    setPlate((all) => (amount < step * 0.4 ? all.filter((p) => p !== item) : all.map((p) => (p === item ? resize(p, amount) : p))));
  };

  const read = async () => {
    if (!text.trim() || busy) return;
    Keyboard.dismiss();
    setBusy(true);
    setProblem('');
    try {
      add(await readEaten(text.trim(), askerFor(profile, entries)));
      setText('');
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    }
    setBusy(false);
  };

  const save = () => {
    eatFoods(plate, !outside);
    if (Platform.OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 24 }}>
        <View style={styles.head}>
          <Tap accessibilityLabel="Back" onPress={() => router.back()} style={styles.back}><Icon name="back" size={22} width={2.4} /></Tap>
          <Txt size={32} weight="bold" accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={{ flex: 1, letterSpacing: -0.6 }}>What did you eat?</Txt>
        </View>

        <View style={styles.row}>
          <TextInput accessibilityLabel="What did you eat?" placeholder="2 fried eggs and 2 toast" placeholderTextColor={C.muted} returnKeyType="send" maxLength={200} value={text} onChangeText={setText} onSubmitEditing={read} style={styles.input} />
          <Tap accessibilityLabel="Work it out" disabled={!text.trim() || busy} onPress={read} style={styles.send}>
            {busy ? <ActivityIndicator color={C.white} /> : <Icon name="go" size={26} color={C.white} width={2.8} />}
          </Tap>
        </View>
        {!!problem && <Txt weight="semibold" color={C.chili} style={{ marginTop: 10 }}>{problem}</Txt>}

        {plate.length > 0 && (
          <View style={styles.plate}>
            {plate.map((item) => (
              <View key={item.food.id} style={styles.item}>
                <Plate food={item.food} size={50} />
                <View style={{ flex: 1 }}>
                  <Txt size={17} weight="semibold" numberOfLines={1}>{item.food.name}</Txt>
                  <Txt size={14}>{portionText(item.food, item.amount)}, {item.about ? 'about ' : ''}{item.kcal} kcal</Txt>
                </View>
                <RoundButton icon="minus" label={`Less ${item.food.name}`} onPress={() => change(item, -1)} />
                <RoundButton icon="plus" label={`More ${item.food.name}`} onPress={() => change(item, 1)} />
              </View>
            ))}
            <View style={styles.where}>
              {[false, true].map((out) => (
                <Tap key={String(out)} accessibilityState={{ selected: outside === out }} onPress={() => setOutside(out)} style={[styles.side, outside === out && { backgroundColor: C.ink }]}>
                  <Txt weight="bold" color={outside === out ? C.white : C.ink}>{out ? 'Not from home' : 'From my kitchen'}</Txt>
                </Tap>
              ))}
            </View>
          </View>
        )}

        {waiting.length > 0 && !plate.length && (
          <>
            <Heading style={styles.heading}>Already cooked</Heading>
            {waiting.map((pot) => (
              <Tap key={pot.id} onPress={() => { eatPot(pot); router.back(); }} style={styles.ready}>
                <Plate food={pot} size={56} />
                <View style={{ flex: 1 }}>
                  <Txt size={17} weight="bold">{pot.name}</Txt>
                  <Txt size={15} color={C.muted}>1 serving, {pot.kcal} kcal</Txt>
                </View>
                <Icon name="plus" color={C.chili} width={2.6} />
              </Tap>
            ))}
          </>
        )}

        {usual.length > 0 && !plate.length && (
          <>
            <Heading style={styles.heading}>Same as last time?</Heading>
            {usual.map((meal) => (
              <Tap key={meal.id} onPress={() => { add(meal.foods ?? []); setOutside(!meal.fromKitchen); }} style={styles.ready}>
                <View style={{ flexDirection: 'row' }}>{meal.foods?.slice(0, 3).map((f, i) => <View key={f.food.id} style={i > 0 && { marginLeft: -20 }}><Plate food={f.food} size={48} /></View>)}</View>
                <View style={{ flex: 1 }}>
                  <Txt weight="bold" numberOfLines={2}>{meal.foods?.map((f) => f.food.name).join(', ')}</Txt>
                  <Txt size={15} color={C.muted}>{meal.kcal} kcal</Txt>
                </View>
                <Icon name="plus" color={C.chili} width={2.6} />
              </Tap>
            ))}
          </>
        )}

        <Heading style={styles.heading}>Or just tap</Heading>
        <View style={styles.grid}>
          {snacks.map((food) => {
            const on = plate.some((p) => p.food.id === food.id);
            return (
              <Tap key={food.id} accessibilityState={{ selected: on }} accessibilityLabel={`Add ${food.name}, ${portionText(food, portionOf(food))}`} onPress={() => add([plateful(food)])} style={styles.cell}>
                <Plate food={food} size={70} selected={on} />
                <Txt size={14} weight="semibold" numberOfLines={1}>{food.name}</Txt>
                <Txt size={13} color={C.muted} numberOfLines={1}>{portionText(food, portionOf(food)).trim()}</Txt>
              </Tap>
            );
          })}
        </View>
      </ScrollView>

      {plate.length > 0 && (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
          <View style={{ minWidth: 92 }} accessibilityLiveRegion="polite">
            <Txt size={24} weight="bold">{Math.round(kcal)} kcal</Txt>
            <Txt size={14} color={C.muted}>{Math.round(protein)} g protein</Txt>
          </View>
          <BigButton label="I ate this" onPress={save} style={{ flex: 1 }} />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.white },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, height: 56, paddingHorizontal: 16, borderRadius: 18, backgroundColor: C.soft, fontFamily: F.medium, fontSize: 17, color: C.ink },
  send: { width: 56, height: 56, borderRadius: 18, backgroundColor: C.chili, alignItems: 'center', justifyContent: 'center' },
  plate: { marginTop: 14, padding: 14, borderRadius: 24, backgroundColor: C.mango, gap: 10 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  where: { flexDirection: 'row', marginTop: 4, padding: 4, borderRadius: 24, backgroundColor: '#FFD684' },
  side: { flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  heading: { marginTop: 24, marginBottom: 10 },
  ready: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 8, padding: 12, paddingRight: 16, borderRadius: 20, backgroundColor: C.soft },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4, rowGap: 14 },
  cell: { width: '25%', paddingHorizontal: 3, alignItems: 'center', gap: 2 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
});
