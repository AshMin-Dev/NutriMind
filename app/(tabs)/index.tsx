import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState, RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, interpolateColor, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bar, Icon, Tap, Txt } from '@/components/mango';
import { PotCard } from '@/components/pot-card';
import { RoundTable } from '@/components/round-table';
import { WishField } from '@/components/wish-field';
import { C, F } from '@/constants/mango';
import { useCook } from '@/context/cook';
import { mealsOn, useMe } from '@/context/me';
import { usePantry } from '@/context/pantry';
import { DISH_COLOURS } from '@/data/dishes';
import { mealAt } from '@/utils/dishes';
import { mix, setLift } from '@/utils/lift';
import { buyLine, linkTo, menuFor } from '@/utils/options';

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

export default function TodayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screen } = useWindowDimensions();
  const now = useNow();
  const { entries, kitchen, status, refresh } = usePantry();
  const { profile, profileStatus, targets, meals, pots, dishes, taste, rate } = useMe();
  const { feed } = useCook();
  const [minutes, setMinutes] = useState(45);
  const [at, setAt] = useState(0);
  const [pulling, setPulling] = useState(false);
  // Where the table has turned to: 0 is the first dish. The light and the plates follow it.
  const p = useSharedValue(0);
  const heart = useSharedValue(1);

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
  const menu = ready ? menuFor({ dishes, ideas, profile, entries, kitchen, minutes, breakfast: meal === 'Breakfast', now, meals, pots, needsProtein: protein > 40, taste }) : [];
  const current = menu[Math.min(at, menu.length - 1)];
  const waiting = pots.filter((pot) => pot.left > 0);
  // The light behind the table takes the colour of the dish in front.
  const colours = menu.length ? menu.map((o) => mix(DISH_COLOURS[o.id] ?? C.accent, C.page, 0.2)) : [C.page];
  // Worked out here, not inside the animation: code on the animation thread may only use plain values.
  const steps = colours.map((_, i) => i);
  const glow = useAnimatedStyle(() => ({
    backgroundColor: colours.length > 1 ? interpolateColor(p.value, steps, colours) : colours[0],
  }));
  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: heart.value }] }));
  const loved = !!current && taste.loved.includes(current.id);
  const love = () => {
    if (!current) return;
    rate(current.id, loved ? null : 'loved');
    if (!loved) heart.set(withSequence(withTiming(1.35, { duration: 160 }), withTiming(1, { duration: 260 })));
  };

  if (profileStatus === 'ready' && !profile.started) return <Redirect href="/welcome" />;


  return (
    <View style={styles.screen}>
      <ScrollView keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={pulling} onRefresh={pull} tintColor={C.ink} progressViewOffset={insets.top} />} style={{ backgroundColor: C.page }}>
        {/* Keeps the pull-down area mango instead of white. */}
        <View style={styles.above} />
        <Animated.View style={[styles.glow, { height: insets.top + 470 }, glow]}>
          {/* A soft light behind the plates, like the prototype. */}
          <View style={styles.sheen} />
        </Animated.View>
        <View style={[styles.hero, { paddingTop: insets.top + 6 }]}>
          <View style={styles.head}>
            <Txt size={17} weight="medium">{dayText(now)}</Txt>
            <Tap accessibilityLabel="Your profile" onPress={() => router.navigate('/profile')} style={styles.me}>
              {profile.name
                ? <Txt size={17} weight="bold" color={C.white}>{profile.name.charAt(0).toUpperCase()}</Txt>
                : <Icon name="person" size={22} color={C.white} />}
            </Tap>
          </View>
          <Txt size={37} weight="bold" accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={styles.title}>{meal === 'Breakfast' ? 'What’s for breakfast?' : 'What’s for dinner?'}</Txt>

          {waiting.map((pot) => <PotCard key={pot.id} pot={pot} now={now} />)}

          <View style={styles.times}>
            {TIMES.map((t) => {
              const on = t.minutes === minutes;
              return (
                <Tap key={t.minutes} accessibilityState={{ selected: on }} onPress={() => { setMinutes(t.minutes); setAt(0); }} style={[styles.time, on && { backgroundColor: C.cta }]}>
                  <Txt weight="semibold" color={on ? C.white : C.ink}>{t.label}</Txt>
                </Tap>
              );
            })}
          </View>

        </View>

        {menu.length > 0 ? (
          <View>
            <RoundTable menu={menu} at={Math.min(at, menu.length - 1)} width={screen} p={p} onTurn={setAt} onOpen={(o, from) => { if (!o.idea) setLift({ id: o.id, ...from }); router.push(linkTo(o)); }} />
            {current && (
              <Animated.View style={styles.info} key={current.id} entering={FadeInDown.duration(350)}>
                <Txt size={30} weight="bold" numberOfLines={2} accessibilityRole="header" style={{ letterSpacing: -0.3 }}>{current.name}</Txt>
                {!!current.line && <Txt size={17} color={C.quote} numberOfLines={2} style={{ fontFamily: F.quote, marginTop: 4 }}>{current.line}</Txt>}
                <View style={styles.meta}>
                  <View style={[styles.tag, current.missing.length ? { backgroundColor: C.tint } : { backgroundColor: C.greenl }]}>
                    <View style={[styles.dot, { backgroundColor: current.missing.length ? C.tintInk : C.green }]} />
                    <Txt size={14} weight="bold" color={current.missing.length ? C.tintInk : C.green} numberOfLines={1}>{buyLine(current)}</Txt>
                  </View>
                  <Txt size={14} color={C.muted}>{[current.cuisine, `${current.minutes} min`].join(' · ')}</Txt>
                </View>
                <View style={styles.acts}>
                  <Tap onPress={() => router.push(linkTo(current))} style={styles.start}>
                    <Txt size={18} weight="bold" color={C.white}>Cook this</Txt>
                    <Icon name="pot" size={24} color={C.white} width={2.2} />
                  </Tap>
                  {!current.idea && (
                    <Tap accessibilityLabel={loved ? 'Remove from favourites' : 'Add to favourites'} accessibilityState={{ selected: loved }} onPress={love} style={styles.heart}>
                      <Animated.View style={heartStyle}><Icon name="heart" size={24} width={2.2} color={loved ? C.warn : C.ink} fill={loved ? C.warn : 'none'} /></Animated.View>
                    </Tap>
                  )}
                </View>
                <Txt size={13} color={C.muted} style={{ textAlign: 'center', marginTop: 8 }}>{menu.length > 1 ? `Turn the table for more · ${Math.min(at, menu.length - 1) + 1} of ${menu.length}` : ' '}</Txt>
              </Animated.View>
            )}
          </View>
        ) : (
          <View style={styles.nothing}><Txt size={18} weight="semibold" style={{ textAlign: 'center' }}>{ready ? 'Nothing this quick fits. Give it more time, or tell me what you feel like.' : ' '}</Txt></View>
        )}

        <View style={styles.wish}><WishField /></View>

        {/* Nutrition is an extra: one quiet line here, the details live in Me. */}
        <Tap onPress={() => router.push('/eat')} accessibilityLabel="Add what you ate" style={styles.eaten}>
          <View style={{ flex: 1, gap: 6 }}>
            <Txt size={14} color={C.muted}>What you ate today</Txt>
            <Txt size={17} weight="semibold">
              {targets ? `${today.kcal.toLocaleString('en-GB')} of ${targets.kcal.toLocaleString('en-GB')} kcal` : today.list.length ? `${today.kcal.toLocaleString('en-GB')} kcal` : 'Nothing yet'}
            </Txt>
            {targets && <Bar part={today.kcal / targets.kcal} color={C.accent} height={8} />}
          </View>
          <View style={styles.add}><Icon name="plus" size={18} color={C.white} width={3} /><Txt weight="bold" color={C.white}>Add</Txt></View>
        </Tap>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.page },
  above: { position: 'absolute', top: -600, left: 0, right: 0, height: 600, backgroundColor: C.page },
  hero: {},
  glow: { position: 'absolute', top: 0, left: 0, right: 0 },
  sheen: { ...StyleSheet.absoluteFill, backgroundImage: 'radial-gradient(ellipse 120% 70% at 50% 62%, rgba(255, 253, 240, 0.5) 0%, rgba(255, 253, 240, 0) 70%)' },
  acts: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  heart: { width: 58, height: 58, borderRadius: 29, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', boxShadow: '0px 0px 0px 1.5px #E2DBBF' },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22 },
  me: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.cta, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: 2, marginBottom: 12, marginHorizontal: 22, letterSpacing: -0.4 },
  times: { flexDirection: 'row', gap: 8, marginBottom: 4, paddingHorizontal: 22 },
  time: { height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: C.white, justifyContent: 'center' },
  info: { paddingHorizontal: 24, marginTop: 4 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, columnGap: 10, marginTop: 10, marginBottom: 14 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 28, paddingHorizontal: 11, borderRadius: 14, maxWidth: '100%' },
  dot: { width: 7, height: 7, borderRadius: 4 },
  nothing: { height: 300, paddingHorizontal: 40, justifyContent: 'center' },
  start: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 58, borderRadius: 29, backgroundColor: C.cta, boxShadow: '0px 10px 22px rgba(47, 91, 58, 0.3)' },
  wish: { marginTop: 18, paddingHorizontal: 20 },
  eaten: { flexDirection: 'row', alignItems: 'center', gap: 16, marginHorizontal: 20, marginTop: 22, marginBottom: 28, padding: 18, borderRadius: 20, backgroundColor: C.white },
  add: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, paddingLeft: 12, paddingRight: 16, borderRadius: 22, backgroundColor: C.cta },
});
