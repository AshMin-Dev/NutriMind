import { StyleSheet, View } from 'react-native';

import { C } from '@/constants/mango';
import { useMe, type Pot } from '@/context/me';

import { BigButton, DishPlate, Icon, Sheet, Txt } from './mango';

const servings = (n: number) => (n === 1 ? '1 serving left' : `${n} servings left`);

/** Cooked rice spoils sooner than other leftovers. */
const keepsDays = (pot: Pot) => (pot.foods.some((f) => f.id === 'rice') ? 1 : 3);

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** "Eat by Thursday", or today when it is the last day. */
export function eatBy(pot: Pot, now: Date) {
  const last = new Date(pot.at);
  last.setDate(last.getDate() + keepsDays(pot));
  const today = new Date(now.toDateString()).getTime() === new Date(last.toDateString()).getTime();
  return today ? 'Eat it today' : `Eat by ${DAYS[last.getDay()]}`;
}

/** The choices for a pot: eat one, someone else ate one, or it is all gone. */
export function PotSheet({ pot, now, visible, onClose }: { pot: Pot; now: Date; visible: boolean; onClose: () => void }) {
  const { eatPot, takeFromPot } = useMe();
  const { when } = ageText(pot, now);
  const close = (job?: () => void) => {
    onClose();
    job?.();
  };
  return (
    <Sheet visible={visible} onClose={onClose}>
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
  );
}

export function ageText(pot: Pot, now: Date) {
  const start = new Date(pot.at);
  const days = Math.round((new Date(now.toDateString()).getTime() - new Date(start.toDateString()).getTime()) / 86_400_000);
  const when = days < 1 ? 'cooked today' : days === 1 ? 'cooked yesterday' : `cooked ${days} days ago`;
  const keeps = keepsDays(pot);
  return { when, hint: days > keeps ? 'Better not eat it any more' : days === keeps ? 'Eat it today' : '', old: days > keeps };
}

const styles = StyleSheet.create({
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 18 },
  note: { flexDirection: 'row', gap: 10, marginTop: 14 },
});
