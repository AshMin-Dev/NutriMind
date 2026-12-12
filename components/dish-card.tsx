import { StyleSheet, View } from 'react-native';

import { C, DARK_MODE } from '@/constants/mango';
import { buyLine, type Option } from '@/utils/options';

import { FoodPlate } from './food-plate';
import { DishPlate, Tap, Txt } from './mango';

const LOOKS = [
  { bg: C.tint, fg: C.ink, track: C.white, fill: C.ink },
  { bg: C.soft, fg: C.ink, track: C.edge, fill: C.cta },
  { bg: C.ink, fg: C.white, track: DARK_MODE ? '#C9CDB8' : '#3A4A3B', fill: C.accent },
];

/** One big card in the feed. The photo is real, or it shows the ingredients. */
export function DishCard({ option, index, onPress }: { option: Option; index: number; onPress: () => void }) {
  const look = LOOKS[index % LOOKS.length];
  const side = index % 2 ? { left: -22 } : { right: -22 };
  return (
    <Tap onPress={onPress} style={[styles.card, { backgroundColor: look.bg }]}>
      {option.image
        ? <DishPlate dish={option} size={262} style={[styles.plate, side, { top: -30 }]} />
        : <FoodPlate foods={option.foods} size={224} style={[styles.plate, side, { top: -16 }]} />}
      <Txt size={31} weight="bold" color={look.fg} numberOfLines={1} adjustsFontSizeToFit style={{ letterSpacing: -0.6 }}>{option.name}</Txt>
      <Txt color={look.fg} style={{ marginTop: 2 }}>{[option.cuisine, `${option.minutes} min`, option.kcal ? `${option.kcal} kcal` : option.idea && 'AI idea'].filter(Boolean).join(', ')}</Txt>
      <View style={styles.home}>
        <View style={[styles.track, { backgroundColor: look.track }]}><View style={{ height: 8, borderRadius: 4, backgroundColor: look.fill, width: `${(option.have / Math.max(1, option.all)) * 100}%` }} /></View>
        <Txt weight="semibold" color={look.fg} numberOfLines={1} style={{ flex: 1 }}>{buyLine(option)}</Txt>
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  card: { height: 340, marginHorizontal: 20, marginBottom: 14, paddingHorizontal: 20, paddingBottom: 18, borderRadius: 32, overflow: 'hidden', justifyContent: 'flex-end' },
  plate: { position: 'absolute' },
  home: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  track: { width: 92, height: 8, borderRadius: 4, overflow: 'hidden' },
});
