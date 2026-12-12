import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { confirm } from '../../utils/say';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AskedCard, AskSheet } from '@/components/ask-sheet';
import { BigButton, DishPlate, Heading, Icon, Plate, Stepper, Tap, Txt } from '@/components/mango';
import { C, F } from '@/constants/mango';
import { useCook } from '@/context/cook';
import { DISH_COLOURS } from '@/data/dishes';
import { getLift, mix, setLift } from '@/utils/lift';
import { useMe } from '@/context/me';
import { usePantry } from '@/context/pantry';
import { needsFor, toBuy, type Need } from '@/utils/dishes';
import { formatAmount, isOnList, recipeAmount } from '@/utils/pantry';

const status = (n: Need) =>
  n.state === 'home' ? 'At home'
    : n.state === 'other' ? 'At home, check the amount'
      : n.have > 0 ? `Only ${formatAmount(n.have, n.food.unit)} at home` : 'To buy';

const PLATE = 250;
const OPEN = { duration: 500, easing: Easing.bezier(0.2, 0.8, 0.2, 1) };

export default function DishScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { dishes, finishDish, removeDish, taste, rate } = useMe();
  const { withSwaps, swapsFor, undoSwaps, asked, placeOf, clearCooking } = useCook();
  const { entries, status: pantry, refresh, kitchen, shopping, addToShopping } = usePantry();
  const [plates, setPlates] = useState(kitchen.people);
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const { width: screen } = useWindowDimensions();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  // The plate flies up from the table (or just appears, when the dish was opened from somewhere else).
  const plateTop = insets.top + 56;
  const plateLeft = (screen - PLATE) / 2;
  const [from] = useState(() => {
    const lift = getLift();
    return lift?.id === id ? lift : null;
  });
  const open = useSharedValue(0);
  // Start only once this page's plate photo is really drawn, exactly where the table plate is.
  // Then the table hides its plate (no empty frame) and the plate lifts off.
  const started = useRef(false);
  const start = useCallback(() => {
    if (started.current) return;
    started.current = true;
    requestAnimationFrame(() => {
      if (from) setLift({ ...from, shown: true });
      open.set(withTiming(1, OPEN));
    });
  }, [from, open]);
  // If the photo is slow to report, start anyway.
  useEffect(() => {
    const t = setTimeout(start, 350);
    return () => clearTimeout(t);
  }, [start]);
  // However the page closes, the plate is back on the table afterwards.
  useEffect(() => () => setLift(null), []);
  const plateStyle = useAnimatedStyle(() => {
    const k = 1 - open.value;
    if (!from) return { opacity: open.value, transform: [{ translateY: k * 40 }, { scale: 1 - k * 0.1 }] };
    const scale = from.size / PLATE;
    return { transform: [
      { translateX: k * (from.x - plateLeft) },
      { translateY: k * (from.y - plateTop + (from.size - PLATE) / 2) },
      { scale: scale + (1 - scale) * open.value },
    ] };
  });
  // Same timing as the prototype: the colour fades in quickly, the sheet rises a little after the plate.
  const fade = useAnimatedStyle(() => ({ opacity: Math.min(1, open.value / 0.7) }));
  const rise = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, (open.value - 0.1) / 0.6)), transform: [{ translateY: (1 - open.value) * 60 }] }));
  // The long lists are drawn once the plate has landed, so the phone is free while it moves.
  const [full, setFull] = useState(!from);
  useEffect(() => {
    if (full) return;
    const t = setTimeout(() => setFull(true), 520);
    return () => clearTimeout(t);
  }, [full]);

  // Back plays the same move in reverse first, then leaves: the plate lands on the table again.
  // The table shows its own plate when this page is gone, on the very same spot.
  const closing = useRef(false);
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    scroll.current?.scrollTo({ y: 0, animated: false });
    open.set(withTiming(0, { duration: 450, easing: Easing.bezier(0.4, 0, 0.2, 1) }));
    // Show the table plate under this one first, then leave: no empty frame on the way back either.
    setTimeout(() => { setLift(null); requestAnimationFrame(() => router.back()); }, 460);
  };

  useEffect(() => { if (pantry === 'loading') refresh(); }, [pantry, refresh]);

  const original = dishes.find((d) => d.id === id);
  if (!original) {
    return (
      <View style={[styles.gone, { paddingTop: insets.top }]}>
        <Heading>This recipe is gone</Heading>
        <BigButton label="Back" onPress={() => router.back()} style={{ marginTop: 16, alignSelf: 'stretch' }} />
      </View>
    );
  }

  const dish = withSwaps(original);
  const swaps = swapsFor(id);
  const questions = asked(id).filter((q) => q.step === -1);
  const needs = needsFor(dish, plates, entries);
  const spices = needs.filter((n) => n.food.kind === 'spice');
  const missing = needs.filter((n) => n.state === 'short');
  const wanted = toBuy(missing);
  const allListed = missing.every((n) => isOnList(n.food, shopping));

  const buy = async () => {
    setBusy(true);
    await addToShopping(wanted);
    setBusy(false);
  };

  const cooked = () => {
    finishDish(dish, plates);
    clearCooking(dish.id);
    router.replace('/enjoy');
  };

  const remove = () =>
    confirm('Remove this recipe?', dish.name, 'Remove', () => {
      router.back();
      removeDish(dish.id);
    });

  return (
    <View style={styles.screen}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: mix(DISH_COLOURS[dish.id] ?? C.accent, C.page, 0.2) }, fade]} />
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={{ height: plateTop + PLATE + 18 }}>
          <Animated.View style={[{ position: 'absolute', left: plateLeft, top: plateTop, zIndex: 2 }, plateStyle]}>
            <DishPlate dish={dish} size={PLATE} shadow onShown={start} />
          </Animated.View>
        </View>

        <Animated.View style={[styles.body, rise]}>
          <Txt size={34} weight="bold" accessibilityRole="header" style={{ letterSpacing: -0.5 }}>{dish.name}</Txt>
          {!!dish.line && <Txt size={17} color={C.quote} style={{ marginTop: 6, fontFamily: F.quote }}>{dish.line}</Txt>}
          <Txt size={15} color={C.muted} style={{ marginTop: 8 }}>{`${dish.minutes} min · ${dish.kcal} kcal · ${dish.protein} g protein a plate`}</Txt>
          {dish.ai && <Txt size={15} color={C.muted} style={{ marginTop: 6 }}>Written by AI, which can be wrong.{dish.image ? '' : ' The plate shows the ingredients, not a photo.'}</Txt>}
          {!!dish.credit && <Txt size={13} color={C.muted} style={{ marginTop: 6 }}>Photo: {dish.credit}</Txt>}
          <Stepper label="Plates" value={String(plates)} lessDisabled={plates <= 1} onLess={() => setPlates(plates - 1)} onMore={() => setPlates(Math.min(12, plates + 1))} />

          {pantry === 'ready' && missing.length > 0 && (
            <View style={styles.buy}>
              <View style={{ flex: 1 }}>
                <Txt size={17} weight="bold">Still to buy</Txt>
                <Txt size={15}>{missing.map((n) => n.food.name).join(', ')}</Txt>
              </View>
              <Tap onPress={buy} disabled={busy || allListed} style={styles.buyButton}>
                <Txt weight="bold" color={C.white}>{allListed ? 'On your list' : 'Add to Shop'}</Txt>
              </Tap>
            </View>
          )}

          {full && (<>
          <Heading style={{ marginTop: 20, marginBottom: 4 }}>Ingredients</Heading>
          {needs.filter((n) => n.food.kind !== 'spice').map((n) => (
            <View key={n.food.id} style={styles.ingredient}>
              <Plate food={n.food} size={50} />
              <View style={{ flex: 1 }}>
                <Txt size={17} weight="semibold">{n.food.name}</Txt>
                <Txt size={14} color={C.muted}>{pantry === 'ready' ? status(n) : ' '}</Txt>
              </View>
              <Txt weight="bold">{recipeAmount(n.amount, n.food)}</Txt>
            </View>
          ))}
          {swaps.length > 0 && (
            <View style={styles.swap}>
              <Txt weight="semibold" style={{ flex: 1 }}>You changed {swaps.length === 1 ? '1 ingredient' : `${swaps.length} ingredients`}</Txt>
              <Tap onPress={() => undoSwaps(dish.id)} hitSlop={8} style={{ minHeight: 44, justifyContent: 'center' }}><Txt weight="bold" color={C.cta}>Undo</Txt></Tap>
            </View>
          )}

          {spices.length > 0 && (
            <>
              <Heading style={{ marginTop: 22, marginBottom: 10 }}>Spices and basics</Heading>
              <View style={styles.spices}>
                {spices.map((n) => (
                  <View key={n.food.id} style={[styles.spice, n.state === 'short' && { backgroundColor: C.white, borderColor: C.cta }]}>
                    <Plate food={n.food} size={36} />
                    <Txt size={15} style={{ flexShrink: 1 }}>{n.food.name} <Txt size={15} weight="bold">{recipeAmount(n.amount, n.food)}</Txt></Txt>
                  </View>
                ))}
              </View>
            </>
          )}

          {!!dish.tools && (
            <>
              <Heading style={{ marginTop: 24, marginBottom: 4 }}>You need</Heading>
              <Txt size={17} style={{ lineHeight: 24 }}>{dish.tools}</Txt>
            </>
          )}

          <Tap onPress={() => setAsking(true)} style={styles.ask}>
            <Icon name="ask" width={2.2} />
            <Txt size={17} weight="bold">Missing something? Ask</Txt>
          </Tap>
          {questions.map((q, i) => <AskedCard key={i} dish={original} asked={q} plates={plates} />)}

          <Heading style={{ marginTop: 16, marginBottom: 12 }}>How it goes</Heading>
          {dish.steps.map((step, i) => (
            <View key={i} style={styles.step}>
              <View style={styles.number}><Txt weight="bold">{i + 1}</Txt></View>
              <View style={{ flex: 1 }}>
                <Txt size={18} weight="bold">{step.title}{step.minutes > 0 && <Txt size={15} color={C.muted}>  {step.minutes} min</Txt>}</Txt>
                <Txt style={{ marginTop: 2, lineHeight: 23 }}>{step.text}</Txt>
              </View>
            </View>
          ))}
          {dish.ai && (
            <Tap onPress={remove} style={styles.remove}><Txt weight="bold" color={C.cta}>Remove this recipe</Txt></Tap>
          )}
          </>)}
        </Animated.View>
      </ScrollView>

      <Animated.View style={[styles.buttons, { top: insets.top + 6 }, fade]} pointerEvents="box-none">
        <Tap accessibilityLabel="Back" onPress={close} style={styles.round}>
          <Icon name="back" size={22} width={2.4} />
        </Tap>
        {(() => {
          const loved = taste.loved.includes(dish.id);
          return (
            <Tap accessibilityLabel={loved ? 'Remove from favourites' : 'Add to favourites'} accessibilityState={{ selected: loved }} onPress={() => rate(dish.id, loved ? null : 'loved')} style={styles.round}>
              <Icon name="heart" size={22} width={2.2} color={loved ? C.warn : C.ink} fill={loved ? C.warn : 'none'} />
            </Tap>
          );
        })()}
      </Animated.View>

      <Animated.View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 4 }, rise]}>
        <BigButton tone="plain" label="I cooked this" onPress={cooked} />
        <BigButton label={placeOf(dish.id) ? 'Keep cooking' : 'Start cooking'} style={{ flex: 1 }} onPress={() => router.push({ pathname: '/cooking/[id]', params: { id: dish.id, plates: String(plates) } })} />
      </Animated.View>
      {asking && <AskSheet dish={original} step={-1} plates={plates} onClose={() => setAsking(false)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  buttons: { position: 'absolute', left: 18, right: 18, flexDirection: 'row', justifyContent: 'space-between' },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  gone: { flex: 1, padding: 24, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  body: { minHeight: 600, paddingHorizontal: 20, paddingTop: 24, borderTopLeftRadius: 30, borderTopRightRadius: 30, backgroundColor: C.page },
  buy: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8, padding: 14, paddingLeft: 18, borderRadius: 20, backgroundColor: C.soft },
  buyButton: { minHeight: 48, paddingHorizontal: 16, borderRadius: 16, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  ingredient: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64 },
  swap: { flexDirection: 'row', alignItems: 'center', marginTop: 8, paddingHorizontal: 16, paddingVertical: 4, borderRadius: 18, backgroundColor: C.soft },
  spices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  spice: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 46, maxWidth: '100%', paddingLeft: 4, paddingRight: 13, borderRadius: 23, borderWidth: 1, borderColor: C.soft, backgroundColor: C.soft },
  ask: { flexDirection: 'row', gap: 10, minHeight: 54, marginTop: 22, marginBottom: 12, borderRadius: 18, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  step: { flexDirection: 'row', gap: 14, marginBottom: 18 },
  number: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.tint, alignItems: 'center', justifyContent: 'center' },
  remove: { minHeight: 48, marginTop: 12, justifyContent: 'center' },
  footer: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.page },
});
