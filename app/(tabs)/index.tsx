import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, FlatList, RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bar, DishPlate, Heading, Icon, Tap, Txt } from '@/components/mango';
import { MealSheet } from '@/components/meal-sheet';
import { PotCard } from '@/components/pot-card';
import { WishField } from '@/components/wish-field';
import { C } from '@/constants/mango';
import { useCook } from '@/context/cook';
import { mealsOn, useMe, type Meal } from '@/context/me';
import { usePantry } from '@/context/pantry';
import { mealAt } from '@/utils/dishes';
import { buyLine, linkTo, menuFor, type Option } from '@/utils/options';

const TIMES = [{ minutes: 20, label: '20 min' }, { minutes: 45, label: '45 min' }, { minutes: 999, label: 'Any time' }];

const dayText = (now: Date) => {
  const hour = now.getHours();
  const part = hour < 4 || hour >= 22 ? 'night' : hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  return `${now.toLocaleDateString('en-GB', { weekday: 'long' })} ${part}`;
};

/** The time, read again whenever the user comes back to the app or this tab. */
function useNow() {
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => setNow(new Date()), []));
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => { if (state === 'active') setNow(new Date()); });
    return () => listener.remove();
  }, []);
  return now;
}

/** One dish of today's menu. The photo does the talking. */
function MenuPage({ option, width, size, onPress }: { option: Option; width: number; size: number; onPress: () => void }) {
  return (
    <Tap onPress={onPress} accessibilityLabel={`${option.name}, ${option.minutes} minutes, ${buyLine(option)}`} style={{ width, alignItems: 'center' }}>
      <DishPlate dish={{ ...option, ingredients: option.foods.map((food) => ({ food })) }} size={size} shadow />
      <View style={styles.name}>
        <Txt size={30} weight="bold" numberOfLines={1} adjustsFontSizeToFit style={{ letterSpacing: -0.6, textAlign: 'center' }}>{option.name}</Txt>
        <Txt size={17} weight="medium" numberOfLines={1} style={{ textAlign: 'center' }}>
          {[option.cuisine, `${option.minutes} min`, option.kcal && `${option.kcal} kcal`].filter(Boolean).join(', ')}
        </Txt>
      </View>
    </Tap>
  );
}

export default function TodayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // A little narrower than the screen, so the next dish peeks in from the side.
  const { width: screen, height } = useWindowDimensions();
  const width = Math.min(340, screen - 64);
  const now = useNow();
  const { entries, kitchen, status, refresh } = usePantry();
  const { profile, profileStatus, targets, meals, pots, dishes } = useMe();
  const { feed } = useCook();
  const [minutes, setMinutes] = useState(45);
  const [at, setAt] = useState(0);
  const [pulling, setPulling] = useState(false);
  const [opened, setOpened] = useState<Meal | null>(null);
  const list = useRef<FlatList<Option>>(null);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));
  const ready = status === 'ready' && profileStatus !== 'loading' && profile.started;

  const pull = async () => {
    setPulling(true);
    await refresh(true);
    setPulling(false);
  };

  const meal = mealAt(now);
  const today = mealsOn(meals, now);
  const protein = targets ? targets.protein - today.protein : 0;
  const ideas = Object.values(feed).flat();
  const menu = ready ? menuFor({ dishes, ideas, profile, entries, kitchen, minutes, breakfast: meal === 'Breakfast', now, meals, pots, needsProtein: protein > 40 }) : [];
  const current = menu[Math.min(at, menu.length - 1)];
  const waiting = pots.filter((p) => p.left > 0);
  // On a small phone the photo shrinks, so the name and the button stay in view.
  const plate = Math.max(200, Math.min(304, width - 18, height - insets.top - insets.bottom - 377 - waiting.length * 112));
  const left = targets ? targets.kcal - today.kcal : 0;
  // Foods at home that fill the gap, the richest first.
  const helpers = entries.filter((e) => e.amount > 0 && (e.food.per100?.[1] ?? 0) >= 11 && e.food.kind !== 'spice' && e.food.id !== 'flour').sort((a, b) => (b.food.per100?.[1] ?? 0) - (a.food.per100?.[1] ?? 0)).slice(0, 3).map((e) => e.food.name.toLowerCase());

  if (profileStatus === 'ready' && !profile.started) return <Redirect href="/welcome" />;

  const show = (index: number) => {
    setAt(index);
    list.current?.scrollToOffset({ offset: index * width, animated: index > 0 });
  };

  return (
    <View style={styles.screen}>
      <ScrollView keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={pulling} onRefresh={pull} tintColor={C.ink} progressViewOffset={insets.top} />} style={{ backgroundColor: C.white }}>
        {/* Keeps the pull-down area mango instead of white. */}
        <View style={styles.above} />
        <View style={[styles.hero, { paddingTop: insets.top + 6 }]}>
          <View style={styles.head}>
            <Txt size={17} weight="medium">{dayText(now)}</Txt>
            <Tap accessibilityLabel="Your profile" onPress={() => router.navigate('/profile')} style={styles.me}>
              {profile.name
                ? <Txt size={17} weight="bold" color={C.white}>{profile.name.charAt(0).toUpperCase()}</Txt>
                : <Icon name="person" size={22} color={C.white} />}
            </Tap>
          </View>
          <Txt size={37} weight="bold" accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={styles.title}>{meal === 'Breakfast' ? 'What’s for breakfast?' : 'What to eat today?'}</Txt>

          {waiting.map((pot) => <PotCard key={pot.id} pot={pot} now={now} />)}

          <View style={styles.times}>
            {TIMES.map((t) => {
              const on = t.minutes === minutes;
              return (
                <Tap key={t.minutes} accessibilityState={{ selected: on }} onPress={() => { setMinutes(t.minutes); show(0); }} style={[styles.time, on && { backgroundColor: C.ink }]}>
                  <Txt weight="bold" color={on ? C.white : C.ink}>{t.label}</Txt>
                </Tap>
              );
            })}
          </View>

          {menu.length > 0 ? (
            <FlatList
              ref={list}
              horizontal
              snapToInterval={width}
              decelerationRate="fast"
              contentContainerStyle={{ paddingHorizontal: (screen - width) / 2 }}
              data={menu}
              keyExtractor={(o) => o.id}
              renderItem={({ item }) => <MenuPage option={item} width={width} size={plate} onPress={() => router.push(linkTo(item))} />}
              getItemLayout={(_, index) => ({ length: width, offset: (screen - width) / 2 + width * index, index })}
              initialNumToRender={2}
              windowSize={3}
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => setAt(Math.round(e.nativeEvent.contentOffset.x / width))}
            />
          ) : (
            <View style={styles.nothing}><Txt size={18} weight="semibold" style={{ textAlign: 'center' }}>{ready ? 'Nothing this quick fits. Give it more time, or tell me what you feel like.' : ' '}</Txt></View>
          )}
        </View>

        <View style={styles.actions}>
          <Tap disabled={!current} onPress={() => current && router.push(linkTo(current))} style={styles.start}>
            <View style={{ flex: 1 }}>
              <Txt size={22} weight="bold" color={C.white}>Cook this</Txt>
              <Txt size={15} color={C.white} numberOfLines={1}>{current ? buyLine(current) : ' '}</Txt>
            </View>
            <Icon name="pot" size={28} color={C.white} width={2.2} />
          </Tap>
          <Tap accessibilityLabel={`Show another dish, ${at + 1} of ${menu.length}`} disabled={menu.length < 2} onPress={() => show((at + 1) % menu.length)} style={styles.swap}>
            <Icon name="go" size={26} width={2.6} />
            <Txt size={13} weight="semibold">{menu.length ? `${Math.min(at, menu.length - 1) + 1} of ${menu.length}` : ' '}</Txt>
          </Tap>
        </View>

        <View style={styles.wish}><WishField /></View>

        <View style={styles.day}>
          <View style={styles.room}>
            <Heading>What you ate</Heading>
            <Tap onPress={() => router.push('/eat')} style={styles.add}><Icon name="plus" size={18} color={C.white} width={3} /><Txt weight="bold" color={C.white}>Add</Txt></Tap>
          </View>
          {targets ? (
            <>
              <View style={styles.bars}>
                <View style={{ flex: 1 }}>
                  <Txt weight="semibold">{today.kcal.toLocaleString('en-GB')} <Txt size={14} color={C.muted}>of {targets.kcal.toLocaleString('en-GB')} kcal</Txt></Txt>
                  <View style={{ height: 6 }} />
                  <Bar part={today.kcal / targets.kcal} color={C.mango} height={10} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt weight="semibold">{today.protein} <Txt size={14} color={C.muted}>of {targets.protein} g protein</Txt></Txt>
                  <View style={{ height: 6 }} />
                  <Bar part={today.protein / targets.protein} color={C.chili} height={10} />
                </View>
              </View>
              {meal !== 'Breakfast' && protein > 30 && left > 0 && helpers.length > 0 && (
                <Txt size={15} color={C.muted} style={{ marginTop: 10 }}>About {Math.round(protein / 5) * 5} g protein to go. You have {helpers.join(', ').replace(/, ([^,]*)$/, ' and $1')}.</Txt>
              )}
            </>
          ) : profileStatus === 'ready' && (
            <Tap onPress={() => router.push('/edit-profile')} style={styles.ask}>
              <View style={{ flex: 1 }}>
                <Txt size={18} weight="bold">How much should I eat?</Txt>
                <Txt size={15}>Add your height and weight to find out</Txt>
              </View>
              <Icon name="go" size={22} width={2.4} />
            </Tap>
          )}
          <View style={{ marginTop: 10 }}>
            {today.list.map((m) => (
              <Tap key={m.id} accessibilityLabel={`${m.name}, ${m.kcal} kcal`} onPress={() => setOpened(m)} style={styles.meal}>
                <DishPlate dish={{ name: m.name, image: dishes.find((d) => d.id === m.dishId)?.image ?? pots.find((p) => p.id === m.potId)?.image, ingredients: m.foods ?? pots.find((p) => p.id === m.potId)?.foods.map((food) => ({ food })) }} size={54} />
                <View style={{ flex: 1 }}>
                  <Txt size={14} color={C.muted}>{m.meal}</Txt>
                  <Txt size={17} weight="semibold" numberOfLines={1}>{m.name}</Txt>
                </View>
                <Txt size={15} color={C.muted}>{m.kcal} kcal</Txt>
              </Tap>
            ))}
            {!today.list.length && <Txt size={15} color={C.muted}>Nothing yet. Add a breakfast, a snack or something you ate outside.</Txt>}
          </View>
        </View>
      </ScrollView>
      {opened && <MealSheet meal={opened} onClose={() => setOpened(null)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.mango },
  above: { position: 'absolute', top: -600, left: 0, right: 0, height: 600, backgroundColor: C.mango },
  hero: { paddingBottom: 60, backgroundColor: C.mango, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22 },
  me: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: 2, marginBottom: 12, marginHorizontal: 22, letterSpacing: -0.8 },
  times: { flexDirection: 'row', gap: 8, marginBottom: 16, paddingHorizontal: 22 },
  time: { height: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: '#FFD684', justifyContent: 'center' },
  name: { alignSelf: 'stretch', marginTop: 22, paddingHorizontal: 8 },
  nothing: { height: 300, paddingHorizontal: 40, justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: 10, marginTop: -44, paddingHorizontal: 20 },
  start: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 76, paddingHorizontal: 20, borderRadius: 20, backgroundColor: C.chili },
  swap: { width: 76, minHeight: 76, borderRadius: 20, borderWidth: 2, borderColor: C.ink, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  wish: { marginTop: 14, paddingHorizontal: 20 },
  day: { paddingHorizontal: 20, paddingTop: 26, paddingBottom: 24 },
  room: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  add: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, paddingLeft: 12, paddingRight: 16, borderRadius: 22, backgroundColor: C.ink },
  bars: { flexDirection: 'row', gap: 18 },
  ask: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingLeft: 18, borderRadius: 20, backgroundColor: C.soft },
  meal: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 68 },
});
