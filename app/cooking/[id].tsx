import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AskedCard, AskSheet } from '@/components/ask-sheet';
import { BigButton, DishPlate, Icon, Plate, Tap, Txt } from '@/components/mango';
import { Scene } from '@/components/scene';
import { C } from '@/constants/mango';
import { useCook } from '@/context/cook';
import { useMe } from '@/context/me';
import { foodsIn, needsFor } from '@/utils/dishes';
import { feelDone, feelTap } from '@/utils/haptics';
import { planTimer, stopTimer } from '@/utils/notify';
import { recipeAmount } from '@/utils/pantry';

const HEAT = ['No heat', 'Low heat', 'Medium heat', 'High heat'];
const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const time = () => Date.now();
const NO_TIMERS: Record<number, number> = {};

function Flames({ heat }: { heat: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 1 }}>
      {[1, 2, 3].map((n) => (
        <Svg key={n} width={17} height={21} viewBox="0 0 16 20"><Path d="M8 1c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2.500-7C6 7 7 8 7 9c1.500-2 1.800-5 1-8z" fill={n <= heat ? C.chili : '#FFD684'} /></Svg>
      ))}
    </View>
  );
}

/** Every detail of the step you are at; the steps you finished fold away. The screen stays on. */
export default function CookingScreen() {
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string; plates?: string }>();
  const { dishes, finishDish } = useMe();
  const { withSwaps, swapsFor, asked, placeOf, setPlace, clearCooking } = useCook();
  const [now, setNow] = useState(() => time());
  const [asking, setAsking] = useState(false);
  const page = useRef<ScrollViewInstance>(null);

  const original = dishes.find((d) => d.id === params.id);
  const place = placeOf(params.id);
  const timers = place?.timers ?? NO_TIMERS;

  useEffect(() => {
    const ends = Object.values(timers);
    if (!ends.length) return;
    let last = time();
    const tick = setInterval(() => {
      const moment = time();
      if (Platform.OS !== 'web' && ends.some((end) => end > last && end <= moment)) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      last = moment;
      // Whole seconds only: the screen draws again once a second, not twice. When all timers are done, it stops.
      setNow(Math.floor(moment / 1000) * 1000);
      if (ends.every((end) => end <= moment)) clearInterval(tick);
    }, 500);
    return () => clearInterval(tick);
  }, [timers]);

  if (!original) return <Redirect href="/recipes" />;

  const dish = withSwaps(original);
  const plates = Math.max(1, Number(params.plates) || 1);
  const at = Math.min(place?.step ?? 0, dish.steps.length - 1);
  const step = dish.steps[at];
  const last = at === dish.steps.length - 1;
  const needs = needsFor(dish, plates, []);
  const inStep = foodsIn(original.steps[at], original).map((id) => swapsFor(dish.id).find((s) => s.from === id)?.to.id ?? id);
  const foods = needs.filter((n) => inStep.includes(n.food.id));
  // Salt and spices do not change the colour of the pot, so then the whole dish decides.
  const main = foods.filter((n) => n.food.kind !== 'spice');
  const colour = (main.length ? main : needs).map((n) => n.food.id);
  const swapped = swapsFor(dish.id).filter((s) => inStep.includes(s.to.id));
  const questions = asked(dish.id).filter((q) => q.step === at);
  const end = timers[at];

  const open = (i: number) => {
    setPlace(dish.id, { step: i, timers });
    page.current?.scrollTo({ y: 0, animated: false });
  };

  const setTimer = (i: number, until?: number) => {
    const { [i]: _, ...rest } = timers;
    setNow(time());
    setPlace(dish.id, { step: at, timers: until ? { ...rest, [i]: until } : rest });
    if (until) planTimer(dish.id, i, dish.steps[i].title, until);
    else stopTimer(dish.id, i);
  };

  const next = () => {
    if (!last) {
      feelTap();
      open(at + 1);
      return;
    }
    feelDone();
    Object.keys(timers).forEach((i) => stopTimer(dish.id, Number(i)));
    finishDish(dish, plates);
    clearCooking(dish.id);
    router.dismissTo('/');
    router.push('/enjoy');
  };

  const timerRow = (i: number) => {
    const left = timers[i] - now;
    return (
      <View key={`t${i}`} style={[styles.timer, left <= 0 && { backgroundColor: C.chili }]}>
        <Icon name="clock" color={C.white} width={2.2} />
        <View style={{ flex: 1 }}>
          {i !== at && <Txt size={14} color={C.white} numberOfLines={1}>{dish.steps[i].title}</Txt>}
          <Txt size={22} weight="bold" color={C.white} accessibilityLiveRegion={left <= 0 ? 'assertive' : 'none'} style={{ fontVariant: ['tabular-nums'] }}>{left > 0 ? clock(left) : 'Time’s up'}</Txt>
        </View>
        <Tap accessibilityLabel="One more minute" onPress={() => setTimer(i, Math.max(timers[i], time()) + 60_000)} style={styles.small}><Txt weight="bold" color={C.white}>+1 min</Txt></Tap>
        <Tap accessibilityLabel="Stop the timer" onPress={() => setTimer(i)} style={[styles.small, { paddingHorizontal: 12 }]}><Icon name={left > 0 ? 'x' : 'check'} size={20} color={C.white} width={2.8} /></Tap>
      </View>
    );
  };

  const row = (i: number) => (
    <Tap key={i} accessibilityLabel={`${i < at ? 'Done' : 'Later'}: ${dish.steps[i].title}`} onPress={() => open(i)} style={[styles.row, i < at && { backgroundColor: C.soft }]}>
      <View style={[styles.number, i < at && { backgroundColor: C.mango }]}>{i < at ? <Icon name="check" size={19} width={3} /> : <Txt weight="bold">{i + 1}</Txt>}</View>
      <Txt size={17} weight="semibold" numberOfLines={1} style={{ flex: 1 }}>{dish.steps[i].title}</Txt>
      {dish.steps[i].minutes > 0 && <Txt size={15} color={C.muted}>{dish.steps[i].minutes} min</Txt>}
    </Tap>
  );

  return (
    <View style={styles.screen}>
      <View style={{ paddingTop: insets.top + 6, paddingHorizontal: 20, paddingBottom: 14 }}>
        <View style={styles.head}>
          <Tap accessibilityLabel="Back to the recipe" onPress={() => router.back()} style={styles.close}><Icon name="x" size={22} width={2.4} /></Tap>
          <View style={{ flex: 1 }}>
            <Txt size={18} weight="bold" numberOfLines={1}>{dish.name}</Txt>
            <Txt size={14} color={C.muted}>Step {at + 1} of {dish.steps.length}, {plates === 1 ? '1 plate' : `${plates} plates`}</Txt>
          </View>
          <DishPlate dish={dish} size={48} />
        </View>
        <View style={styles.progress}>
          {dish.steps.map((_, i) => <View key={i} style={[styles.part, i <= at && { backgroundColor: i === at ? C.mango : C.ink }]} />)}
        </View>
      </View>

      <ScrollView ref={page} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20, gap: 8 }}>
        {Object.keys(timers).map(Number).filter((i) => i !== at).map(timerRow)}
        {at > 0 && row(at - 1)}

        <View style={styles.card}>
          <View style={styles.scene}><Scene key={at} kind={step.scene} foods={colour} size={164} /></View>
          <View style={styles.title}>
            <Txt size={28} weight="bold" accessibilityRole="header" style={{ letterSpacing: -0.6 }}>{step.title}</Txt>
            <View style={styles.heat}>{step.heat > 0 && <Flames heat={step.heat} />}<Txt weight="semibold">{HEAT[step.heat] ?? HEAT[0]}</Txt></View>
          </View>
          {foods.length > 0 && (
            <View style={styles.foods}>
              {foods.map(({ food, amount }) => (
                <View key={food.id} accessible accessibilityLabel={`${food.name}, ${recipeAmount(amount, food)}`} style={styles.food}>
                  <Plate food={food} size={36} />
                  <Txt size={15} style={{ flexShrink: 1 }}>{food.name} <Txt size={15} weight="bold">{recipeAmount(amount, food)}</Txt></Txt>
                </View>
              ))}
            </View>
          )}
          <Txt size={19} weight="medium" style={{ lineHeight: 27 }}>{step.text}</Txt>
          {swapped.map((s) => (
            <View key={s.from} style={styles.swap}>
              <Icon name="swap" size={22} width={2.3} />
              <Txt weight="semibold" style={{ flex: 1 }}>You use {s.to.name.toLowerCase()} instead of {original.ingredients.find((i) => i.food.id === s.from)?.food.name.toLowerCase() ?? 'the first food'}</Txt>
            </View>
          ))}
          {(!!step.ready || !!step.watch) && (
            <View style={styles.tips}>
              {!!step.ready && <><Txt weight="bold">It’s ready when</Txt><Txt style={{ marginTop: 1, lineHeight: 22 }}>{step.ready}</Txt></>}
              {!!step.watch && <><Txt weight="bold" color={C.chili} style={{ marginTop: step.ready ? 10 : 0 }}>Watch out</Txt><Txt style={{ marginTop: 1, lineHeight: 22 }}>{step.watch}</Txt></>}
            </View>
          )}
          {step.minutes > 0 && (end ? <View style={{ marginTop: 12 }}>{timerRow(at)}</View> : (
            <Tap onPress={() => setTimer(at, time() + step.minutes * 60_000)} style={styles.start}>
              <Icon name="clock" color={C.white} width={2.2} />
              <Txt size={18} weight="bold" color={C.white}>Start {step.minutes} min timer</Txt>
            </Tap>
          ))}
          <Tap onPress={() => setAsking(true)} style={styles.ask}>
            <Icon name="ask" width={2.2} />
            <Txt size={17} weight="bold">Missing something? Ask</Txt>
          </Tap>
        </View>

        {questions.map((q, i) => <AskedCard key={i} dish={original} asked={q} plates={plates} />)}
        {dish.steps.map((_, i) => i).filter((i) => i > at).map(row)}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        <BigButton label={last ? 'I cooked this' : `Next: ${dish.steps[at + 1].title.charAt(0).toLowerCase()}${dish.steps[at + 1].title.slice(1)}`} onPress={next} style={{ minHeight: 62 }} />
      </View>
      {asking && <AskSheet dish={original} step={at} plates={plates} onClose={() => setAsking(false)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.white },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  progress: { flexDirection: 'row', gap: 6, marginTop: 14 },
  part: { flex: 1, height: 8, borderRadius: 4, backgroundColor: C.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, paddingHorizontal: 14, borderRadius: 22 },
  number: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.line, alignItems: 'center', justifyContent: 'center' },
  card: { padding: 18, borderRadius: 30, backgroundColor: C.mango, overflow: 'hidden' },
  scene: { position: 'absolute', right: -22, top: -16 },
  title: { minHeight: 122, marginRight: 136, justifyContent: 'center' },
  heat: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  foods: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  food: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44, maxWidth: '100%', paddingLeft: 4, paddingRight: 13, borderRadius: 22, backgroundColor: C.white },
  swap: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 18, backgroundColor: '#FFD684' },
  tips: { marginTop: 16, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 20, backgroundColor: C.white },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, paddingLeft: 16, paddingRight: 8, borderRadius: 18, backgroundColor: C.ink },
  small: { minHeight: 44, paddingHorizontal: 14, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  start: { flexDirection: 'row', gap: 10, minHeight: 56, marginTop: 12, borderRadius: 18, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  ask: { flexDirection: 'row', gap: 10, minHeight: 54, marginTop: 8, borderRadius: 18, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
});
