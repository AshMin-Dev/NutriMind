import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BigButton, Heading, Icon, Plate, Tap, Txt } from '@/components/mango';
import { C } from '@/constants/mango';
import { usePantry } from '@/context/pantry';
import { FOODS, type FoodKind } from '@/data/foods';

const GROUPS: { kind: FoodKind; title: string }[] = [
  { kind: 'spice', title: 'Spices and basics' },
  { kind: 'fresh', title: 'Fresh' },
  { kind: 'dry', title: 'Cupboard' },
];

/** Fill the whole kitchen with a few taps, instead of adding foods one by one. */
export default function StockScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const first = useLocalSearchParams<{ first?: string }>().first === '1';
  const { entries, status, refresh, addFoods } = usePantry();
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (status === 'loading') refresh(); }, [refresh, status]);

  const leave = () => (first ? router.replace('/recipes') : router.back());
  const isHome = (id: string) => entries.some((e) => e.key === id && e.amount > 0);

  const save = async () => {
    setBusy(true);
    const ok = await addFoods(FOODS.filter((f) => picked.includes(f.id)).map((food) => ({ food, amount: food.pack })));
    setBusy(false);
    if (ok) leave();
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 24 }}>
        {!first && <Tap accessibilityLabel="Back" onPress={leave} style={styles.back}><Icon name="back" size={22} width={2.4} /></Tap>}
        <Txt size={37} weight="bold" accessibilityRole="header" style={{ letterSpacing: -0.8, marginBottom: 8 }}>What’s in your kitchen?</Txt>
        <Txt size={17}>Tap what you have. We count one usual pack of each, and you can correct it later. When you cook, we take out what you use.</Txt>
        {GROUPS.map((group) => (
          <View key={group.kind}>
            <Heading style={{ marginTop: 26, marginBottom: 12 }}>{group.title}</Heading>
            <View style={styles.grid}>
              {FOODS.filter((f) => f.kind === group.kind).map((food) => {
                const on = picked.includes(food.id);
                const home = isHome(food.id);
                return (
                  <Tap key={food.id} disabled={home || busy} accessibilityState={{ selected: on || home }} accessibilityLabel={home ? `${food.name}, already in your pantry` : food.name}
                    onPress={() => setPicked(on ? picked.filter((p) => p !== food.id) : [...picked, food.id])} style={styles.cell}>
                    <Plate food={food} size={74} selected={on} />
                    {(on || home) && <View style={[styles.tick, home && { backgroundColor: C.ink }]}><Icon name="check" size={14} color={C.white} width={4} /></View>}
                    <Txt size={14} weight={on ? 'bold' : 'medium'} numberOfLines={2} style={{ textAlign: 'center' }}>{food.name}</Txt>
                  </Tap>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        {picked.length
          ? <BigButton label={busy ? 'Adding…' : `Put ${picked.length} in my pantry`} disabled={busy || status !== 'ready'} onPress={save} />
          : <BigButton tone="plain" label={!first ? 'Back' : entries.length ? 'My pantry is up to date' : 'Start with an empty kitchen'} onPress={leave} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.white },
  back: { width: 44, height: 44, marginBottom: 12, borderRadius: 22, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4, rowGap: 14 },
  cell: { width: '25%', paddingHorizontal: 3, alignItems: 'center', gap: 5 },
  tick: { position: 'absolute', right: 4, top: -4, width: 28, height: 28, borderRadius: 14, borderWidth: 3, borderColor: C.white, backgroundColor: C.chili, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
});
