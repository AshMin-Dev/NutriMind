import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { C } from '@/constants/mango';
import { check, euro, GOALS, saveBudget, type Budget } from '@/utils/budget';

import { BigButton, Sheet, Stepper, Tap, Txt } from './mango';

/** Set the food budget: an amount a week or a month, how many people, and what the money is for. */
export function BudgetSheet({ visible, start, saved, onClose }: { visible: boolean; start: Budget; saved: boolean; onClose: () => void }) {
  const [b, setB] = useState(start);
  const step = b.per === 'week' ? 5 : 20;
  const c = check(b);
  const save = () => {
    saveBudget(b);
    onClose();
  };
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Txt size={28} weight="bold" accessibilityRole="header">Your food budget</Txt>
      <Txt color={C.muted} style={{ marginTop: 4, marginBottom: 14 }}>We plan meals and your shopping to fit it.</Txt>

      <View style={styles.switch}>
        {(['week', 'month'] as const).map((per) => (
          <Tap key={per} accessibilityState={{ selected: b.per === per }}
            onPress={() => setB({ ...b, per, amount: per === b.per ? b.amount : Math.round(per === 'month' ? (b.amount * 52) / 12 / 10 : (b.amount * 12) / 52 / 5) * (per === 'month' ? 10 : 5) })}
            style={[styles.side, b.per === per && styles.sideOn]}>
            <Txt weight="bold" color={b.per === per ? C.white : C.ink}>{per === 'week' ? 'A week' : 'A month'}</Txt>
          </Tap>
        ))}
      </View>

      <Stepper label="Amount" value={euro(b.amount, false)} lessDisabled={b.amount <= step}
        onLess={() => setB({ ...b, amount: Math.max(step, b.amount - step) })} onMore={() => setB({ ...b, amount: b.amount + step })} />
      <Stepper label="People" value={String(b.people)} lessDisabled={b.people <= 1}
        onLess={() => setB({ ...b, people: b.people - 1 })} onMore={() => setB({ ...b, people: Math.min(10, b.people + 1) })} />

      <Txt size={17} weight="semibold" style={{ marginTop: 6, marginBottom: 8 }}>What is it for?</Txt>
      <View style={styles.goals}>
        {GOALS.map((g) => {
          const on = g.value === b.goal;
          return (
            <Tap key={g.value} accessibilityState={{ selected: on }} onPress={() => setB({ ...b, goal: g.value })} style={[styles.goal, on && { backgroundColor: C.tint, borderColor: C.accent }]}>
              <Txt size={15} weight="bold" color={on ? C.tintInk : C.ink}>{g.label}</Txt>
            </Tap>
          );
        })}
      </View>

      {/* The honest check: green when it works, saffron when it is too tight for the goal. */}
      <View style={[styles.check, { backgroundColor: c.tight ? C.tint : C.greenl }]}>
        {c.tight ? (
          <>
            <Txt weight="bold" color={C.tintInk}>{`${euro(c.week, false)} a week for ${b.people === 1 ? 'one person' : `${b.people} people`} is very tight.`}</Txt>
            <Txt size={15} color={C.tintInk} style={{ marginTop: 4 }}>{`Most people need about ${euro(c.enough, false)} a week for this. We will lean on cheap, filling food: eggs, lentils, chickpeas, rice and quark.`}</Txt>
          </>
        ) : (
          <>
            <Txt weight="bold" color={C.green}>This works.</Txt>
            <Txt size={15} color={C.green} style={{ marginTop: 4 }}>{`We plan meals for about ${euro(c.plan, false)} a week and keep ${euro(c.spare, false)} spare for price changes and treats.`}</Txt>
          </>
        )}
      </View>
      <Txt size={13} color={C.muted} style={{ marginTop: 8 }}>Prices are typical discounter prices, so they are shown with ≈.</Txt>

      <View style={styles.buttons}>
        {saved && <BigButton tone="plain" label="Turn off" onPress={() => { saveBudget(null); onClose(); }} />}
        <BigButton label="Save my budget" style={{ flex: 1 }} onPress={save} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  switch: { flexDirection: 'row', padding: 4, borderRadius: 24, backgroundColor: C.soft, marginBottom: 4 },
  side: { flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  sideOn: { backgroundColor: C.ink },
  goals: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  goal: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 2, borderColor: C.line, justifyContent: 'center' },
  check: { marginTop: 16, padding: 14, borderRadius: 18 },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 16 },
});
