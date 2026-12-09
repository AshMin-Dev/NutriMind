import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BigButton, Icon, Plate, RoundButton, Tap, Txt } from '@/components/mango';
import { C, F } from '@/constants/mango';
import { usePantry } from '@/context/pantry';
import { type BaseUnit, type Food } from '@/data/foods';
import { customFood, findFood, formatAmount, homeAmount, piecesText, searchFoods } from '@/utils/pantry';

const UNITS: { unit: BaseUnit; label: string }[] = [
  { unit: 'pcs', label: 'Pieces' },
  { unit: 'g', label: 'Grams' },
  { unit: 'ml', label: 'Millilitres' },
];

export default function AddFoodScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toShop = useLocalSearchParams<{ to?: string }>().to === 'shop';
  const { entries, addFood, addToShopping } = usePantry();
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<{ food: Food; amount: number } | null>(null);
  const [state, setState] = useState<'idle' | 'saving' | 'added'>('idle');

  const results = searchFoods(query);
  const name = query.trim();
  // While typing, the best match is chosen already. With an empty search nothing is, to avoid accidents.
  const current = picked ?? (name && results[0] ? { food: results[0], amount: results[0].pack } : null);
  const isOwn = current?.food.kind === 'other';
  const atHome = current && entries.find((e) => e.key === current.food.id);

  const pick = (food: Food) => {
    Keyboard.dismiss();
    setPicked({ food, amount: food.pack });
    setState('idle');
  };

  const change = (by: number) => {
    if (!current) return;
    setPicked({ ...current, amount: Math.max(current.food.step, current.amount + by * current.food.step) });
    setState('idle');
  };

  const add = async () => {
    if (!current) return;
    setPicked(current);
    setState('saving');
    const ok = toShop ? await addToShopping([current], true) : await addFood(current.food, current.amount);
    setState(ok ? 'added' : 'idle');
    if (ok && Platform.OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Tap accessibilityLabel="Back" onPress={() => router.back()} style={styles.back}>
          <Icon name="back" size={22} width={2.4} />
        </Tap>
        <View style={styles.field}>
          <Icon name="search" size={22} color={C.chili} width={2.3} />
          <TextInput
            autoFocus
            autoCorrect={false}
            accessibilityLabel="Search food"
            placeholder="Try milk, Eier or daal"
            placeholderTextColor={C.muted}
            returnKeyType="search"
            clearButtonMode="while-editing"
            value={query}
            onChangeText={(text) => { setQuery(text); setPicked(null); setState('idle'); }}
            style={styles.input}
          />
        </View>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={styles.list}>
        <View style={styles.grid}>
          {results.map((food) => {
            const on = current?.food.id === food.id;
            return (
              <Tap key={food.id} accessibilityState={{ selected: on }} onPress={() => pick(food)} style={styles.cell}>
                <Plate food={food} size={124} selected={on} />
                <Txt size={17} weight="semibold" style={styles.center}>{food.name}</Txt>
                <Txt size={14} color={C.muted} style={styles.center}>{food.aliases.slice(0, 2).join(', ')}</Txt>
              </Tap>
            );
          })}
        </View>
        {name.length > 1 && !findFood(name) && (
          <Tap onPress={() => pick(customFood(name, 'pcs'))} style={[styles.own, isOwn && styles.ownOn]}>
            <Plate food={{ name }} size={56} />
            <View style={{ flex: 1 }}>
              <Txt size={17} weight="semibold">Add “{name}”</Txt>
              <Txt size={14} color={C.muted}>As your own food</Txt>
            </View>
            <Icon name="plus" color={C.chili} width={2.4} />
          </Tap>
        )}
      </ScrollView>

      {current && (
        <View style={[styles.panel, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
          {isOwn && (
            <View style={styles.units}>
              {UNITS.map(({ unit, label }) => {
                const on = current.food.unit === unit;
                return (
                  <Tap key={unit} accessibilityState={{ selected: on }} onPress={() => pick(customFood(current.food.name, unit))} style={[styles.unit, on && styles.unitOn]}>
                    <Txt weight="semibold">{label}</Txt>
                  </Tap>
                );
              })}
            </View>
          )}
          <View style={styles.amount}>
            <RoundButton icon="minus" label="Less" onPress={() => change(-1)} disabled={current.amount <= current.food.step} />
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Txt size={34} weight="bold" accessibilityLiveRegion="polite">{formatAmount(current.amount, current.food.unit)}</Txt>
              <Txt size={15} color={C.muted} numberOfLines={1}>
                {[piecesText(current.amount, current.food), current.food.name].filter(Boolean).join(' ')}, {atHome ? `${homeAmount(atHome.amount, atHome.food)} at home` : 'none at home'}
              </Txt>
            </View>
            <RoundButton icon="plus" label="More" onPress={() => change(1)} />
          </View>
          <BigButton
            label={state === 'saving' ? 'Adding…' : toShop ? (state === 'added' ? 'On your list' : 'Add to list') : state === 'added' ? 'Added to pantry' : 'Add to pantry'}
            disabled={state !== 'idle'}
            onPress={add}
          />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.white },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingBottom: 12 },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  field: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, height: 54, paddingHorizontal: 16, borderRadius: 18, backgroundColor: C.soft },
  input: { flex: 1, height: 54, fontFamily: F.medium, fontSize: 18, color: C.ink },
  list: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  cell: { width: '50%', paddingHorizontal: 4, alignItems: 'center' },
  center: { textAlign: 'center', marginTop: 2 },
  own: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 20, padding: 12, paddingRight: 16, borderRadius: 20, backgroundColor: C.soft, borderWidth: 2, borderColor: C.soft },
  ownOn: { borderColor: C.chili },
  panel: { paddingHorizontal: 20, paddingTop: 14, borderTopWidth: 1, borderTopColor: C.line, gap: 12 },
  units: { flexDirection: 'row', gap: 8 },
  unit: { flex: 1, minHeight: 44, borderRadius: 16, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  unitOn: { borderColor: C.ink, backgroundColor: C.mango },
  amount: { flexDirection: 'row', alignItems: 'center' },
});
