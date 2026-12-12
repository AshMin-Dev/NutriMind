import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { EatenList } from '@/components/eaten-list';
import { BudgetSheet } from '@/components/budget-sheet';
import { KitchenSheet, peopleText } from '@/components/kitchen-sheet';
import { check, euro, GOALS as MONEY_GOALS, useBudget, type Budget } from '@/utils/budget';
import { useReminder } from '@/components/low-food';
import { Bar, BigButton, Heading, Icon, Stepper, Tap, Txt } from '@/components/mango';
import { C } from '@/constants/mango';
import { mealsOn, useMe } from '@/context/me';
import { usePantry } from '@/context/pantry';
import { ACTIVITY, GOALS, type Targets } from '@/utils/nutrition';

const SIZE = 152;
const RING = 20;
const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((name, i) => ({ name, label: name.slice(0, 2), day: (i + 1) % 7 }));

function Ring({ targets }: { targets: Targets }) {
  const r = (SIZE - RING) / 2;
  const around = 2 * Math.PI * r;
  const energy = [targets.protein * 4, targets.carbs * 4, targets.fat * 9];
  const total = energy.reduce((a, b) => a + b, 0);
  const parts = energy.map((e, i) => ({
    color: [C.cta, C.accent, C.ink][i],
    length: (e / total) * around,
    start: (energy.slice(0, i).reduce((a, b) => a + b, 0) / total) * around,
  }));
  return (
    <View accessible accessibilityLabel={`${targets.kcal} kcal a day, split into protein, carbs and fat`} style={styles.ring}>
      <Svg width={SIZE} height={SIZE} style={StyleSheet.absoluteFill}>
        {parts.map((p) => (
          <Circle key={p.color} cx={SIZE / 2} cy={SIZE / 2} r={r} fill="none" stroke={p.color} strokeWidth={RING}
            strokeDasharray={`${p.length} ${around - p.length}`} strokeDashoffset={around / 4 - p.start} />
        ))}
      </Svg>
      <Txt size={32} weight="bold" maxFontSizeMultiplier={1}>{targets.kcal.toLocaleString('en-GB')}</Txt>
      <Txt size={15} maxFontSizeMultiplier={1}>kcal</Txt>
    </View>
  );
}

function Macro({ label, eaten, target, color }: { label: string; eaten: number; target: number; color: string }) {
  return (
    <View>
      <View style={styles.macro}>
        <Txt weight="semibold">{label}</Txt>
        <Txt size={15} color={C.muted}>{eaten} of {target} g</Txt>
      </View>
      <Bar part={eaten / target} color={color} height={8} />
    </View>
  );
}

function Stat({ value, unit, label }: { value: number | null; unit?: string; label: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Txt size={34} weight="bold" numberOfLines={1} adjustsFontSizeToFit>{value ?? '–'}{!!unit && !!value && <Txt size={17} weight="semibold"> {unit}</Txt>}</Txt>
      <Txt size={15}>{label}</Txt>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Txt size={17} color={C.muted}>{label}</Txt>
      <Txt size={17} weight="semibold" style={{ flex: 1, textAlign: 'right' }}>{value}</Txt>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, profileStatus, loadProfile, savePrefs, targets, meals } = useMe();
  const { kitchen } = usePantry();
  const reminder = useReminder();
  const [kitchenOpen, setKitchenOpen] = useState(false);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => setNow(new Date()), []));

  const today = mealsOn(meals, now);
  const goal = GOALS.find((g) => g.value === profile.goal)?.label;
  const edit = () => router.push('/edit-profile');
  const money = useBudget(now);
  const budgetStart: Budget = money.budget ?? { amount: 60, per: 'week', people: Math.max(1, Math.round(kitchen.people || 1)), goal: profile.goal === 'gain' ? 'muscle' : profile.goal === 'lose' ? 'lose' : 'save' };

  if (profileStatus === 'error') {
    return (
      <View style={styles.failed}>
        <Heading>Your profile did not load</Heading>
        <Txt color={C.muted} style={{ marginTop: 6, marginBottom: 20 }}>Check your internet connection.</Txt>
        <BigButton label="Try again" onPress={loadProfile} style={{ alignSelf: 'stretch' }} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView style={{ backgroundColor: C.white }}>
        {/* Keeps the area above mango when the page bounces. */}
        <View style={{ position: 'absolute', top: -600, left: 0, right: 0, height: 600, backgroundColor: C.page }} />
        <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
          <View style={styles.head}>
            <Txt size={44} weight="bold" accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={{ flex: 1, letterSpacing: -1 }}>{profile.name || 'Hello'}</Txt>
            <Tap onPress={edit} disabled={profileStatus !== 'ready'} style={styles.edit}><Txt weight="bold" color={C.white}>Edit</Txt></Tap>
          </View>
          <Txt size={17} style={{ marginTop: 2, marginBottom: 22 }}>{targets ? `${goal}, ${ACTIVITY[profile.activity].toLowerCase()}` : 'Tell us a little about you'}</Txt>
          <View style={styles.stats}>
            <Stat value={profile.age} label="Years" />
            <Stat value={profile.height} unit="cm" label="Height" />
            <Stat value={profile.weight} unit="kg" label="Weight" />
          </View>
        </View>

        <View style={styles.body}>
          <Heading>Your day</Heading>
          {targets ? (
            <>
              <View style={styles.day}>
                <Ring targets={targets} />
                <View style={{ flex: 1, gap: 14 }}>
                  <Macro label="Protein" eaten={today.protein} target={targets.protein} color={C.cta} />
                  <Macro label="Carbs" eaten={today.carbs} target={targets.carbs} color={C.accent} />
                  <Macro label="Fat" eaten={today.fat} target={targets.fat} color={C.ink} />
                </View>
              </View>
              <Txt size={14} color={C.muted}>An estimate from your body, activity and goal, not medical advice. The bars count what you logged today.</Txt>
            </>
          ) : (
            <>
              <Txt size={17} style={{ marginTop: 6, marginBottom: 14 }}>Add your height and weight, and we work out what a good day looks like.</Txt>
              <BigButton label="Add my details" onPress={edit} disabled={profileStatus !== 'ready'} />
            </>
          )}
          <View style={styles.ate}>
            <Heading>What you ate</Heading>
            <Tap onPress={() => router.push('/eat')} style={styles.add}><Icon name="plus" size={18} color={C.white} width={3} /><Txt weight="bold" color={C.white}>Add</Txt></Tap>
          </View>
          <EatenList meals={today.list} />

          <View style={styles.kitchen}>
            <Heading>Your food budget</Heading>
            <Tap onPress={() => setBudgetOpen(true)} hitSlop={8} style={{ minHeight: 44, justifyContent: 'center' }}><Txt weight="bold" color={C.cta}>{money.budget ? 'Change' : 'Set it'}</Txt></Tap>
          </View>
          {money.budget ? (
            <>
              <Row label="Budget" value={`${euro(money.budget.amount, false)} a ${money.budget.per}`} />
              <Row label="For" value={`${MONEY_GOALS.find((g) => g.value === money.budget!.goal)?.label}, ${money.budget.people === 1 ? '1 person' : `${money.budget.people} people`}`} />
              <Row label="Left this week" value={`≈ ${euro(Math.max(0, money.left), false)} of ${euro(money.week, false)}`} />
              {check(money.budget).tight && <Txt size={14} color={C.tintInk} style={{ marginTop: 8 }}>This budget is very tight for the goal. We lean on cheap, filling food.</Txt>}
            </>
          ) : (
            <Txt color={C.muted} style={{ marginTop: 4 }}>Tell us what you want to spend on food, and we plan meals and shopping to fit it.</Txt>
          )}

          <View style={styles.kitchen}>
            <Heading>Your kitchen</Heading>
            <Tap onPress={() => setKitchenOpen(true)} hitSlop={8} style={{ minHeight: 44, justifyContent: 'center' }}><Txt weight="bold" color={C.cta}>Change</Txt></Tap>
          </View>
          <Row label="Cooking for" value={peopleText(kitchen.people)} />
          <Row label="Meals at home" value={`${kitchen.meals} a week`} />
          <Row label="Foods I avoid" value={profile.avoid.join(', ') || 'Nothing'} />
          <View style={styles.row}>
            <Txt size={17} color={C.muted} style={{ flex: 1 }}>Remind me before food runs out</Txt>
            <Switch accessibilityLabel="Remind me before food runs out" value={reminder.on} onValueChange={reminder.set} trackColor={{ true: C.cta, false: C.line }} thumbColor={C.white} />
          </View>
          {reminder.on && (
            <>
              <Stepper label="At" hint="Pick a time that suits you" value={`${profile.remindAt}:00`} lessDisabled={profile.remindAt <= 6}
                onLess={() => savePrefs({ remindAt: profile.remindAt - 1 })} onMore={() => savePrefs({ remindAt: Math.min(22, profile.remindAt + 1) })} />
              <Txt size={17} weight="semibold" style={{ marginBottom: 8 }}>On my shopping days</Txt>
              <View style={styles.week}>
                {WEEK.map(({ day, label, name }) => {
                  const on = profile.shopDays.includes(day);
                  return (
                    <Tap key={day} accessibilityLabel={name} accessibilityState={{ selected: on }} onPress={() => savePrefs({ shopDays: on ? profile.shopDays.filter((d) => d !== day) : [...profile.shopDays, day] })} style={[styles.weekDay, on && { backgroundColor: C.page, borderColor: C.ink }]}>
                      <Txt size={15} weight="bold">{label}</Txt>
                    </Tap>
                  );
                })}
              </View>
              {!profile.shopDays.length && <Txt size={14} color={C.muted} style={{ marginTop: 6 }}>No day picked means any day.</Txt>}
            </>
          )}

          <View style={styles.kitchen}>
            <Heading>Your food</Heading>
            <Tap onPress={() => router.push({ pathname: '/welcome', params: { edit: '1' } })} hitSlop={8} style={{ minHeight: 44, justifyContent: 'center' }}><Txt weight="bold" color={C.cta}>Change</Txt></Tap>
          </View>
          <Row label="Feels like home" value={profile.home.join(', ') || 'A bit of everything'} />
          <Row label="I live in" value={profile.country || 'Not set'} />
        </View>
      </ScrollView>
      <KitchenSheet visible={kitchenOpen} onClose={() => setKitchenOpen(false)} />
      {budgetOpen && <BudgetSheet visible start={budgetStart} saved={!!money.budget} onClose={() => setBudgetOpen(false)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  ate: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 30, marginBottom: 8 },
  add: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, paddingLeft: 12, paddingRight: 16, borderRadius: 22, backgroundColor: C.ink },
  screen: { flex: 1, backgroundColor: C.page },
  failed: { flex: 1, padding: 24, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  top: { paddingHorizontal: 20, paddingBottom: 24, backgroundColor: C.page },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  edit: { height: 44, paddingHorizontal: 20, borderRadius: 22, backgroundColor: C.ink, justifyContent: 'center' },
  stats: { flexDirection: 'row', gap: 12 },
  body: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 28 },
  day: { flexDirection: 'row', alignItems: 'center', gap: 22, marginTop: 16, marginBottom: 12 },
  ring: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  macro: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 5 },
  kitchen: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 28 },
  week: { flexDirection: 'row', gap: 6 },
  weekDay: { flex: 1, height: 44, borderRadius: 14, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.line },
});
