import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { C } from '@/constants/mango';
import { useMe, type Pot } from '@/context/me';

import { BigButton, DishPlate, Icon, Sheet, Tap, Txt } from './mango';

const servings = (n: number) => (n === 1 ? '1 serving left' : `${n} servings left`);

/** Cooked rice spoils sooner than other leftovers. */
const keepsDays = (pot: Pot) => (pot.foods.some((f) => f.id === 'rice') ? 1 : 3);

export function ageText(pot: Pot, now: Date) {
  const start = new Date(pot.at);
  const days = Math.round((new Date(now.toDateString()).getTime() - new Date(start.toDateString()).getTime()) / 86_400_000);
  const when = days < 1 ? 'cooked today' : days === 1 ? 'cooked yesterday' : `cooked ${days} days ago`;
  const keeps = keepsDays(pot);
  return { when, hint: days > keeps ? 'Better not eat it any more' : days === keeps ? 'Eat it today' : '', old: days > keeps };
}

/** Food that is already cooked. It comes before any new idea. */
export function PotCard({ pot, now }: { pot: Pot; now: Date }) {
  const { eatPot, takeFromPot } = useMe();
  const [open, setOpen] = useState(false);
  const { when, hint, old } = ageText(pot, now);
  const close = (job?: () => void) => {
    setOpen(false);
    job?.();
  };
  return (
    <View style={styles.card}>
      <Tap accessibilityLabel={`${pot.name}, ${servings(pot.left)}, more choices`} onPress={() => setOpen(true)} style={styles.info}>
        <DishPlate dish={{ name: pot.name, image: pot.image, ingredients: pot.foods.map((food) => ({ food })) }} size={66} />
        <View style={{ flex: 1 }}>
          <Txt size={17} weight="bold" numberOfLines={2}>{pot.name}</Txt>
          <Txt size={15} numberOfLines={1}>{servings(pot.left)}</Txt>
          <Txt size={14} weight={hint ? 'bold' : 'regular'} color={hint ? C.chili : C.muted} numberOfLines={1}>{hint || when}</Txt>
        </View>
      </Tap>
      {old
        ? <Tap onPress={() => takeFromPot(pot, pot.left)} style={[styles.eat, { backgroundColor: C.ink }]}><Txt weight="bold" color={C.white}>Clear it</Txt></Tap>
        : <Tap onPress={() => eatPot(pot)} style={styles.eat}><Txt weight="bold" color={C.white}>I ate one</Txt></Tap>}
      <Sheet visible={open} onClose={() => setOpen(false)}>
        <View style={styles.sheetHead}>
          <DishPlate dish={{ name: pot.name, image: pot.image, ingredients: pot.foods.map((food) => ({ food })) }} size={88} />
          <View style={{ flex: 1 }}>
            <Txt size={26} weight="bold" accessibilityRole="header">{pot.name}</Txt>
            <Txt>{servings(pot.left)}, {when}</Txt>
            <Txt color={C.muted}>{pot.kcal} kcal and {pot.protein} g protein each</Txt>
          </View>
        </View>
        <View style={{ gap: 10 }}>
          <BigButton label="I ate one" onPress={() => close(() => eatPot(pot))} />
          <BigButton tone="plain" label="Someone else ate one" onPress={() => close(() => takeFromPot(pot, 1))} />
          <BigButton tone="plain" label="It’s all gone" onPress={() => close(() => takeFromPot(pot, pot.left))} />
        </View>
        <View style={styles.note}><Icon name="clock" size={20} color={C.muted} /><Txt size={14} color={C.muted} style={{ flex: 1 }}>{keepsDays(pot) === 1 ? 'Dishes with rice: cool them quickly, keep them in the fridge and eat them within a day.' : 'Keep it in the fridge and eat it within 3 days. Heat it until it steams.'}</Txt></View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12, marginHorizontal: 20, padding: 10, paddingRight: 12, borderRadius: 24, backgroundColor: C.white },
  info: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  eat: { minHeight: 48, paddingHorizontal: 16, borderRadius: 16, backgroundColor: C.chili, alignItems: 'center', justifyContent: 'center' },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 18 },
  note: { flexDirection: 'row', gap: 10, marginTop: 14 },
});
