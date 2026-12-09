import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BigButton, Heading, Icon, Plate, Sheet, Stepper, Tap, Txt } from '@/components/mango';
import { feelTap } from '@/utils/haptics';
import { C, F } from '@/constants/mango';
import { usePantry } from '@/context/pantry';
import type { Food } from '@/data/foods';
import { amountToBuy, findFood, formatAmount, homeAmount, isLow, isOnList, piecesText, readWish, searchFoods, type GroceryItem } from '@/utils/pantry';

const SHELVES = [
  { title: 'Fresh', kinds: ['fresh'] },
  { title: 'Cupboard', kinds: ['dry', 'treat'] },
  { title: 'Spices and basics', kinds: ['spice'] },
  { title: 'Other', kinds: ['other'] },
];

export default function ShopScreen() {
  const insets = useSafeAreaInsets();
  const { shopping, entries, kitchen, status, offline, refresh, tick, putAway, addToShopping } = usePantry();
  const [view, setView] = useState<'buy' | 'home'>('buy');
  const [text, setText] = useState('');
  const [openId, setOpenId] = useState<GroceryItem['id'] | null>(null);
  const [pulling, setPulling] = useState(false);
  const [busy, setBusy] = useState(false);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const run = async (job: () => Promise<unknown>) => {
    setBusy(true);
    await job();
    setBusy(false);
  };
  const pull = async () => {
    setPulling(true);
    await refresh(true);
    setPulling(false);
  };

  const homeText = (food: Food) => {
    const entry = entries.find((e) => e.key === food.id);
    // Things like toilet paper are never counted, so we say nothing about them.
    if (!entry && food.kind === 'other') return '';
    if (!entry || entry.amount <= 0) return 'None at home';
    return food.kind === 'spice' ? `${homeAmount(entry.amount, food)} at home` : `${formatAmount(entry.amount, food.unit)} at home`;
  };

  // "2 kg onions, milk" adds both. While typing, the best matches show what is at home.
  const wishes = text.split(/[,\n]/).map((t) => t.trim()).filter(Boolean);
  const wish = wishes.length ? readWish(wishes[wishes.length - 1]) : null;
  const own = wish && !findFood(wish.name) ? entries.filter((e) => e.food.kind === 'other' && e.food.name.toLowerCase().includes(wish.name.toLowerCase())).map((e) => e.food) : [];
  const matches = wish ? [...new Set([...(findFood(wish.name) ? [wish.food] : []), ...searchFoods(wish.name), ...own])].slice(0, 4) : [];

  const addTyped = () => run(async () => {
    if (!wishes.length) return;
    const ok = await addToShopping(wishes.map((w) => readWish(w)).map(({ food, amount }) => ({ food, amount })), true);
    if (ok) setText('');
  });
  const addFound = (food: Food) => run(async () => {
    const amount = wish && wish.food.id === food.id ? wish.amount : food.pack;
    const before = wishes.slice(0, -1).map((w) => readWish(w)).map((w) => ({ food: w.food, amount: w.amount }));
    if (await addToShopping([...before, { food, amount }], true)) setText('');
  });

  const basket = shopping.filter((i) => i.checked);
  const open = shopping.filter((i) => !i.checked);
  const groups = [...SHELVES.map((s) => ({ title: s.title, items: open.filter((i) => s.kinds.includes(i.food.kind)) })), { title: 'In your basket', items: basket }].filter((g) => g.items.length);
  const low = entries.filter((e) => isLow(e.food, e.amount, kitchen) && !shopping.some((i) => i.food.id === e.food.id));
  const home = SHELVES.map((s) => ({ title: s.title, items: entries.filter((e) => e.amount > 0 && s.kinds.includes(e.food.kind)).sort((a, b) => a.food.name.localeCompare(b.food.name)) })).filter((g) => g.items.length);

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={pulling} onRefresh={pull} tintColor={C.chili} />}>
        <Txt size={40} weight="bold" accessibilityRole="header" style={styles.title}>Shop</Txt>
        <View style={styles.field}>
          <TextInput accessibilityLabel="Add to your list, or check what is at home" placeholder="Milk, 2 kg onions" placeholderTextColor={C.muted} autoCorrect={false} returnKeyType="done" submitBehavior="submit" maxLength={200} value={text} onChangeText={setText} onSubmitEditing={addTyped} style={styles.input} />
          <Tap accessibilityLabel="Add to my list" disabled={!wishes.length || busy} onPress={addTyped} style={styles.add}><Icon name="plus" color={C.white} width={3} /></Tap>
        </View>

        {matches.map((food) => {
          const listed = isOnList(food, shopping);
          return (
            <Tap key={food.id} disabled={busy} accessibilityLabel={`Add ${food.name}, ${homeText(food)}`} onPress={() => addFound(food)} style={styles.match}>
              <Plate food={food} size={48} />
              <View style={{ flex: 1 }}>
                <Txt size={17} weight="semibold">{food.name}</Txt>
                <Txt size={15} weight="medium" color={homeText(food).startsWith('None') ? C.chili : C.muted}>{homeText(food)}{listed ? ', on your list' : ''}</Txt>
              </View>
              <Icon name="plus" color={C.chili} width={2.6} />
            </Tap>
          );
        })}

        {!text && (
          <View style={styles.switch}>
            {([['buy', open.length ? `To buy (${open.length})` : 'To buy'], ['home', 'At home']] as const).map(([value, label]) => (
              <Tap key={value} accessibilityState={{ selected: view === value }} onPress={() => setView(value)} style={[styles.side, view === value && styles.sideOn]}><Txt size={17} weight="bold" color={view === value ? C.white : C.ink}>{label}</Txt></Tap>
            ))}
          </View>
        )}
        {offline && status === 'ready' && <Txt size={15} color={C.muted} style={{ marginTop: 10 }}>No internet. This is what you last saved. Ticks are kept and sent later.</Txt>}

        {status === 'loading' && <ActivityIndicator color={C.chili} size="large" style={{ marginTop: 60 }} />}
        {status === 'error' && (
          <View style={styles.empty}>
            <Heading>Your list did not load</Heading>
            <Txt color={C.muted} style={{ marginTop: 6, marginBottom: 20 }}>Check your internet connection.</Txt>
            <BigButton label="Try again" onPress={refresh} style={{ alignSelf: 'stretch' }} />
          </View>
        )}

        {status === 'ready' && view === 'buy' && (
          <>
            {!shopping.length && !low.length && (
              <View style={styles.empty}>
                <Heading>Nothing to buy</Heading>
                <Txt color={C.muted} style={{ marginTop: 6 }}>Type above, or add foods from a recipe.</Txt>
              </View>
            )}
            {groups.map((group) => (
              <View key={group.title}>
                <Heading style={{ marginTop: 22, marginBottom: 2 }}>{group.title}</Heading>
                {group.items.map((item) => (
                  <View key={item.id} style={styles.row}>
                    <Tap accessibilityRole="checkbox" accessibilityState={{ checked: item.checked }} accessibilityLabel={`Got ${item.food.name}`} disabled={busy} onPress={() => { feelTap(); tick(item); }} style={styles.item}>
                      <View style={[styles.circle, item.checked && styles.circleOn]}>{item.checked && <Icon name="check" size={18} width={3} />}</View>
                      <View style={item.checked && { opacity: 0.45 }}><Plate food={item.food} size={52} /></View>
                      <View style={{ flex: 1 }}>
                        <Txt size={18} weight="semibold" style={item.checked && { textDecorationLine: 'line-through' }}>{item.food.name}</Txt>
                        {!item.checked && !!homeText(item.food) && <Txt size={14} color={C.muted}>{homeText(item.food)}</Txt>}
                      </View>
                    </Tap>
                    <Tap accessibilityLabel={`Change ${item.food.name}, ${formatAmount(item.amount, item.food.unit)}`} onPress={() => setOpenId(item.id)} style={styles.amount}><Txt size={16} weight="bold">{formatAmount(item.amount, item.food.unit)}</Txt></Tap>
                  </View>
                ))}
              </View>
            ))}
            {low.length > 0 && (
              <View style={styles.low}>
                <Txt size={20} weight="bold" accessibilityRole="header">Almost gone at home</Txt>
                {low.map((e) => (
                  <Tap key={e.key} disabled={busy} accessibilityLabel={`Add ${e.food.name} to my list`} onPress={() => run(() => addToShopping([{ food: e.food, amount: amountToBuy(e.food, e.amount, kitchen) }]))} style={styles.lowRow}>
                    <Plate food={e.food} size={44} />
                    <Txt size={17} weight="semibold" style={{ flex: 1 }}>{e.food.name}</Txt>
                    <Txt size={15}>{e.amount > 0 ? homeAmount(e.amount, e.food) : 'Empty'}</Txt>
                    <Icon name="plus" width={2.6} />
                  </Tap>
                ))}
              </View>
            )}
          </>
        )}

        {status === 'ready' && view === 'home' && !text && (
          <>
            {!home.length && <View style={styles.empty}><Heading>Nothing saved yet</Heading><Txt color={C.muted} style={{ marginTop: 6 }}>Fill your Pantry once, and you can check it here in the store.</Txt></View>}
            {home.map((group) => (
              <View key={group.title}>
                <Heading style={{ marginTop: 22, marginBottom: 2 }}>{group.title}</Heading>
                {group.items.map((e) => {
                  const isShort = isLow(e.food, e.amount, kitchen);
                  return (
                    <View key={e.key} accessible style={styles.have}>
                      <Plate food={e.food} size={40} />
                      <Txt size={17} weight="semibold" style={{ flex: 1 }}>{e.food.name}</Txt>
                      <Txt size={16} weight={isShort ? 'bold' : 'medium'} color={isShort ? C.chili : C.ink}>{homeAmount(e.amount, e.food)}</Txt>
                    </View>
                  );
                })}
              </View>
            ))}
          </>
        )}
      </ScrollView>

      {basket.length > 0 && view === 'buy' && !text && (
        <View style={styles.footer}>
          <BigButton label={busy ? 'One moment…' : `I’m home, put ${basket.length} in my pantry`} disabled={busy} onPress={() => run(putAway)} />
        </View>
      )}

      <ItemSheet key={String(openId)} item={shopping.find((i) => i.id === openId)} homeText={homeText} onClose={() => setOpenId(null)} />
    </KeyboardAvoidingView>
  );
}

function ItemSheet({ item, homeText, onClose }: { item?: GroceryItem; homeText: (food: Food) => string; onClose: () => void }) {
  const { setToBuy, removeFromShopping } = usePantry();
  const [amount, setAmount] = useState(item?.amount ?? 0);
  if (!item) return null;
  const { food } = item;
  const close = () => {
    onClose();
    if (amount !== item.amount) setToBuy(item, amount);
  };
  return (
    <Sheet visible onClose={close}>
      <View style={styles.sheetHead}>
        <Plate food={food} size={96} />
        <View style={{ flex: 1 }}>
          <Txt size={28} weight="bold" accessibilityRole="header">{food.name}</Txt>
          <Txt color={C.muted} style={{ marginTop: 4 }}>{homeText(food)}</Txt>
        </View>
      </View>
      <Stepper label="Buy" hint={piecesText(amount, food)} value={formatAmount(amount, food.unit)} lessDisabled={amount <= food.step}
        onLess={() => setAmount(Math.max(food.step, amount - food.step))} onMore={() => setAmount(amount + food.step)} />
      <View style={styles.sheetButtons}>
        <BigButton tone="plain" label="Remove" onPress={() => { onClose(); removeFromShopping([item.id]); }} />
        <BigButton label="Done" style={{ flex: 1 }} onPress={close} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.white },
  title: { letterSpacing: -0.8, marginBottom: 14 },
  field: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, height: 56, paddingHorizontal: 16, borderRadius: 18, backgroundColor: C.soft, fontFamily: F.medium, fontSize: 18, color: C.ink },
  add: { width: 56, height: 56, borderRadius: 18, backgroundColor: C.chili, alignItems: 'center', justifyContent: 'center' },
  match: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, borderBottomWidth: 1, borderBottomColor: C.line },
  switch: { flexDirection: 'row', marginTop: 12, padding: 4, borderRadius: 24, backgroundColor: C.soft },
  side: { flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  sideOn: { backgroundColor: C.ink },
  empty: { alignItems: 'center', paddingTop: 48 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 1, borderBottomColor: C.line },
  item: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72 },
  circle: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: '#A58C80', alignItems: 'center', justifyContent: 'center' },
  circleOn: { backgroundColor: C.mango, borderColor: C.mango },
  amount: { minWidth: 64, height: 44, paddingHorizontal: 12, borderRadius: 14, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  low: { marginTop: 24, padding: 16, borderRadius: 24, backgroundColor: C.mango },
  lowRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 },
  have: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54, borderBottomWidth: 1, borderBottomColor: C.line },
  footer: { paddingHorizontal: 20, paddingVertical: 10 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 18, marginBottom: 12 },
  sheetButtons: { flexDirection: 'row', gap: 10, marginTop: 14 },
});
