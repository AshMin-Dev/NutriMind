import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { KitchenSheet, peopleText } from '@/components/kitchen-sheet';
import { useReminder } from '@/components/low-food';
import { Bar, BigButton, Icon, Plate, Sheet, Stepper, Tap, Txt } from '@/components/mango';
import { C } from '@/constants/mango';
import { usePantry } from '@/context/pantry';
import type { FoodKind } from '@/data/foods';
import { amountToBuy, daysLeft, formatAmount, homeAmount, LEVELS, levelOf, piecesText, isLow, isMonthly, isOnList, needFor, ownNeed, type PantryEntry } from '@/utils/pantry';

const SHELVES: { kind: FoodKind; title: string; hint: string }[] = [
  { kind: 'dry', title: 'Cupboard', hint: 'What you have, of what a month needs' },
  { kind: 'fresh', title: 'Fresh', hint: 'What you have, of what a week needs' },
  { kind: 'spice', title: 'Spices and basics', hint: 'A little goes out every time you cook' },
  { kind: 'treat', title: 'Treats', hint: 'No target, just enjoy' },
  { kind: 'other', title: 'Your own foods', hint: 'No target yet' },
];

const daysText = (days: number) => (days < 1 ? 'Today' : days === 1 ? '1 day left' : `${days} days left`);
const leftText = (e: PantryEntry, days: number) => (e.amount <= 0 ? 'Empty' : e.food.kind === 'spice' || days === Infinity ? homeAmount(e.amount, e.food) : daysText(days));

export default function PantryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { entries, shopping, status, kitchen, refresh, addToShopping } = usePantry();
  const reminder = useReminder();
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [kitchenOpen, setKitchenOpen] = useState(false);
  const [showAllLow, setShowAllLow] = useState(false);
  const [pulling, setPulling] = useState(false);
  const [busy, setBusy] = useState(false);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const pull = async () => {
    setPulling(true);
    await refresh(true);
    setPulling(false);
  };

  const low = entries
    .filter((e) => isLow(e.food, e.amount, kitchen))
    .sort((a, b) => daysLeft(a.food, a.amount, kitchen) - daysLeft(b.food, b.amount, kitchen));
  const lowOpen = low.filter((e) => !isOnList(e.food, shopping));
  const lowShown = showAllLow ? lowOpen : lowOpen.slice(0, 3);

  const buyLow = async () => {
    setBusy(true);
    await addToShopping(lowShown.map((e) => ({ food: e.food, amount: amountToBuy(e.food, e.amount, kitchen) })));
    setShowAllLow(false);
    setBusy(false);
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 28 }}
        refreshControl={<RefreshControl refreshing={pulling} onRefresh={pull} tintColor={C.chili} />}>
        <Txt size={40} weight="bold" accessibilityRole="header" style={styles.title}>Pantry</Txt>

        <Tap onPress={() => router.push('/add-food')} style={styles.search}>
          <Icon name="search" size={22} color={C.muted} />
          <Txt size={17} color={C.muted} style={{ flex: 1 }}>Add or find food</Txt>
          <Icon name="plus" color={C.chili} width={2.4} />
        </Tap>

        <Tap onPress={() => setKitchenOpen(true)} style={styles.planned}>
          <Txt>Planned for <Txt weight="bold">{peopleText(kitchen.people)}</Txt></Txt>
          <Txt weight="bold" color={C.chili}>Change</Txt>
        </Tap>

        {status === 'loading' && <ActivityIndicator color={C.chili} size="large" style={{ marginTop: 60 }} />}

        {status === 'error' && (
          <View style={styles.empty}>
            <Txt size={22} weight="bold">Your pantry did not load</Txt>
            <Txt color={C.muted} style={styles.emptyText}>Check your internet connection.</Txt>
            <BigButton label="Try again" onPress={refresh} style={{ alignSelf: 'stretch' }} />
          </View>
        )}

        {status === 'ready' && entries.length === 0 && (
          <View style={styles.empty}>
            <Txt size={22} weight="bold">Nothing here yet</Txt>
            <Txt color={C.muted} style={styles.emptyText}>Tap what you have at home, all in one go.</Txt>
            <BigButton label="Fill my kitchen" onPress={() => router.push('/stock')} style={{ alignSelf: 'stretch' }} />
          </View>
        )}

        {lowShown.length > 0 && (
          <View style={styles.low}>
            <View style={styles.lowHead}>
              <Txt size={22} weight="bold" accessibilityRole="header">Running out first</Txt>
              {lowOpen.length > 3 && (
                <Tap onPress={() => setShowAllLow(!showAllLow)} hitSlop={12}>
                  <Txt weight="bold">{showAllLow ? 'Show less' : `See all ${lowOpen.length}`}</Txt>
                </Tap>
              )}
            </View>
            <View style={styles.grid}>
              {lowShown.map((e) => (
                <Tap key={e.key} onPress={() => setOpenKey(e.key)} style={styles.cell}>
                  <Plate food={e.food} size={70} />
                  <Txt size={15} weight="semibold" numberOfLines={1} style={{ marginTop: 6 }}>{e.food.name}</Txt>
                  <Txt size={14}>{leftText(e, daysLeft(e.food, e.amount, kitchen))}</Txt>
                </Tap>
              ))}
            </View>
            <BigButton tone="dark" disabled={busy} onPress={buyLow} label={lowShown.length === 1 ? 'Add to Shop' : `Add these ${lowShown.length} to Shop`} />
          </View>
        )}

        {low.length > 0 && lowOpen.length === 0 && (
          <Tap onPress={() => router.navigate('/grocery')} style={styles.onList}>
            <Txt weight="semibold" style={{ flex: 1 }}>{low.length === 1 ? '1 food' : `${low.length} foods`} running low, on your list</Txt>
            <Icon name="go" size={20} width={2.4} />
          </Tap>
        )}

        {status === 'ready' && entries.length > 0 && (
          <View style={{ marginTop: 10, gap: 8 }}>
            {!reminder.on && (
              <Tap onPress={() => reminder.set(true)} style={styles.onList}>
                <Icon name="bell" size={22} width={2.2} />
                <Txt weight="semibold" style={{ flex: 1, marginLeft: 12 }}>Remind me before food runs out</Txt>
                <Icon name="go" size={20} width={2.4} />
              </Tap>
            )}
            <Tap onPress={() => router.push('/stock')} style={styles.onList}>
              <Icon name="jar" size={22} width={2.2} />
              <Txt weight="semibold" style={{ flex: 1, marginLeft: 12 }}>Add many foods at once</Txt>
              <Icon name="go" size={20} width={2.4} />
            </Tap>
          </View>
        )}

        {SHELVES.map((shelf) => {
          const items = entries.filter((e) => e.food.kind === shelf.kind);
          if (!items.length) return null;
          return (
            <View key={shelf.kind}>
              <Txt size={22} weight="bold" accessibilityRole="header" style={{ marginTop: 26 }}>{shelf.title}</Txt>
              <Txt size={15} color={C.muted} style={{ marginBottom: 14 }}>{shelf.hint}</Txt>
              <View style={styles.grid}>
                {items.map((e) => {
                  const spice = e.food.kind === 'spice';
                  const need = spice ? 0 : needFor(e.food, kitchen);
                  const have = homeAmount(e.amount, e.food);
                  return (
                    <Tap key={e.key} onPress={() => setOpenKey(e.key)} style={styles.cell}>
                      <Plate food={e.food} size={94} />
                      <Txt weight="semibold" numberOfLines={1} style={{ marginTop: 8 }}>{e.food.name}</Txt>
                      <Txt size={14} color={C.muted} numberOfLines={1} adjustsFontSizeToFit style={{ marginBottom: 5 }}>
                        {need > e.amount ? `${have} of ${formatAmount(need, e.food.unit)}` : have}
                      </Txt>
                      {spice && <Bar part={levelOf(e.food, e.amount).part} color={isLow(e.food, e.amount, kitchen) ? C.chili : C.mango} />}
                      {need > 0 && <Bar part={e.amount / need} color={isLow(e.food, e.amount, kitchen) ? C.chili : C.mango} />}
                    </Tap>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>

      <FoodSheet entry={entries.find((e) => e.key === openKey)} onClose={() => setOpenKey(null)} />
      <KitchenSheet visible={kitchenOpen} onClose={() => setKitchenOpen(false)} />
    </View>
  );
}

function FoodSheet({ entry, onClose }: { entry?: PantryEntry; onClose: () => void }) {
  const { kitchen, setKitchen, setAmount, removeEntry, addToShopping, shopping } = usePantry();
  const [busy, setBusy] = useState(false);
  if (!entry) return null;

  const { food, amount } = entry;
  const spice = food.kind === 'spice';
  const need = spice ? 0 : needFor(food, kitchen);
  const days = daysLeft(food, amount, kitchen);
  const buy = amountToBuy(food, amount, kitchen);
  const listed = isOnList(food, shopping);
  const monthly = isMonthly(food);

  const lasts = spice ? 'How full is it?' : !need
    ? 'No target, just enjoy'
    : amount >= need
      ? `Enough for the ${monthly ? 'month' : 'week'}`
      : days < 1 ? 'Less than a day left' : `Lasts about ${days} ${days === 1 ? 'day' : 'days'}`;

  const changeNeed = (by: number) =>
    setKitchen({ ...kitchen, own: { ...kitchen.own, [food.id]: ownNeed(Math.max(food.step, need + by * food.step), kitchen) } });

  const buyIt = async () => {
    setBusy(true);
    await addToShopping([{ food, amount: buy }]);
    setBusy(false);
  };

  const remove = () =>
    Alert.alert(`Remove ${food.name}?`, 'It will be taken out of your pantry.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => { onClose(); removeEntry(entry); } },
    ]);

  return (
    <Sheet visible onClose={onClose}>
      <View style={styles.sheetHead}>
        <Plate food={food} size={112} />
        <View style={{ flex: 1 }}>
          <Txt size={28} weight="bold" accessibilityRole="header">{food.name}</Txt>
          <Txt size={17} style={{ marginTop: 4 }}>{food.kind === 'other' ? 'Your own food' : lasts}</Txt>
        </View>
      </View>
      {need > 0 && <Bar part={amount / need} color={isLow(food, amount, kitchen) ? C.chili : C.mango} height={14} />}
      <View style={{ height: 10 }} />
      {spice ? (
        <View style={styles.levels}>
          {LEVELS.map((level) => {
            const on = levelOf(food, amount) === level;
            return (
              <Tap key={level.label} accessibilityState={{ selected: on }} onPress={() => setAmount(entry, food.pack * level.part)} style={[styles.level, on && styles.levelOn]}>
                <View style={styles.jar}><View style={{ height: `${level.part * 100}%`, backgroundColor: level.part < 0.5 ? C.chili : on ? C.ink : C.mango }} /></View>
                <Txt size={14} weight="bold" style={{ textAlign: 'center' }}>{level.label}</Txt>
              </Tap>
            );
          })}
        </View>
      ) : (
        <Stepper
          label="At home"
          hint={piecesText(amount, food)}
          value={formatAmount(amount, food.unit)}
          lessDisabled={amount <= 0}
          onLess={() => setAmount(entry, amount - food.step)}
          onMore={() => setAmount(entry, amount + food.step)}
        />
      )}
      {need > 0 && (
        <Stepper
          label={monthly ? 'Per month' : 'Per week'}
          hint={kitchen.own[food.id] ? 'Set by you' : `Our guess for ${peopleText(kitchen.people)}`}
          value={formatAmount(need, food.unit)}
          lessDisabled={need <= food.step}
          onLess={() => changeNeed(-1)}
          onMore={() => changeNeed(1)}
        />
      )}
      <View style={styles.sheetButtons}>
        <BigButton tone="plain" label="Remove" disabled={busy} onPress={remove} />
        <BigButton
          style={{ flex: 1 }}
          disabled={busy || listed}
          label={listed ? 'On your shopping list' : spice ? 'Put on my list' : `Buy ${formatAmount(buy, food.unit)}`}
          onPress={buyIt}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.white },
  title: { letterSpacing: -0.8, marginBottom: 16 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 54, paddingHorizontal: 16, borderRadius: 18, backgroundColor: C.soft },
  planned: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, marginTop: 8, paddingHorizontal: 4 },
  low: { marginTop: 4, padding: 16, borderRadius: 24, backgroundColor: C.mango, gap: 14 },
  lowHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  onList: { flexDirection: 'row', alignItems: 'center', minHeight: 54, paddingHorizontal: 16, borderRadius: 18, backgroundColor: C.soft },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6, rowGap: 20 },
  cell: { width: '33.33%', paddingHorizontal: 6, alignItems: 'center' },
  empty: { alignItems: 'center', paddingTop: 48 },
  emptyText: { marginTop: 4, marginBottom: 20, textAlign: 'center' },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 18, marginBottom: 14 },
  levels: { flexDirection: 'row', gap: 8 },
  level: { flex: 1, minHeight: 112, paddingVertical: 10, paddingHorizontal: 2, gap: 8, borderRadius: 18, borderWidth: 2, borderColor: C.line, alignItems: 'center' },
  levelOn: { borderColor: C.ink, backgroundColor: C.mango },
  jar: { width: 32, height: 44, borderRadius: 8, borderWidth: 2, borderColor: C.ink, backgroundColor: C.white, overflow: 'hidden', justifyContent: 'flex-end' },
  sheetButtons: { flexDirection: 'row', gap: 10, marginTop: 14 },
});
