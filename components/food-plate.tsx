import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, LinearTransition, useAnimatedStyle, useSharedValue, withRepeat, withTiming, ZoomIn } from 'react-native-reanimated';

import { C, F } from '@/constants/mango';
import type { Food } from '@/data/foods';

const MAX = 9;

/** Where each food lies: a ring, with one in the middle when there are many. */
function places(count: number, size: number) {
  const middle = count === 1 || count > 5;
  const around = middle ? count - 1 : count;
  const d = size * (count < 2 ? 0.42 : count < 4 ? 0.36 : count < 6 ? 0.31 : count < 8 ? 0.27 : 0.21);
  const r = size * (count < 4 ? 0.2 : count < 6 ? 0.245 : count < 8 ? 0.285 : 0.32);
  return Array.from({ length: count }, (_, i) => {
    const centre = middle && i === 0;
    const angle = ((middle ? i - 1 : i) / Math.max(1, around)) * Math.PI * 2 - Math.PI / 2;
    return { d, left: size / 2 + (centre ? 0 : r * Math.cos(angle)) - d / 2, top: size / 2 + (centre ? 0 : r * Math.sin(angle)) - d / 2 };
  });
}

/** An empty plate with ingredients on it. */
export function FoodPlate({ foods, size, lively, style }: { foods: Food[]; size: number; lively?: boolean; style?: StyleProp<ViewStyle> }) {
  const shown = foods.slice(0, MAX);
  const spots = places(shown.length, size);
  const rim = size * 0.07;
  return (
    <View accessible accessibilityLabel={shown.map((f) => f.name).join(', ') || 'Empty plate'} style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: C.white }, style]}>
      <View style={[styles.well, { top: rim, left: rim, right: rim, bottom: rim, borderRadius: size / 2 }]} />
      {shown.map((food, i) => {
        const { d, left, top } = spots[i];
        const word = d > 56 && food.name.length < 11;
        return (
          <Animated.View key={food.id} entering={lively ? ZoomIn.duration(260) : undefined} layout={lively ? LinearTransition.duration(260) : undefined}
            style={[styles.food, { width: d, height: d, left, top, borderRadius: d / 2, borderWidth: Math.max(2, d * 0.045) }]}>
            {food.image
              ? <Image source={food.image} style={styles.fill} contentFit="cover" />
              : <Text allowFontScaling={false} numberOfLines={1} style={[styles.word, { fontSize: word ? Math.min(d * 0.2, (d * 1.5) / food.name.length) : d * 0.4 }]}>{word ? food.name : food.name.charAt(0).toUpperCase()}</Text>}
          </Animated.View>
        );
      })}
    </View>
  );
}

/** Turns slowly while the AI is thinking. */
export function Turning({ children }: { children: React.ReactNode }) {
  const turn = useSharedValue(0);
  useEffect(() => { turn.value = withRepeat(withTiming(360, { duration: 9000, easing: Easing.linear }), -1); }, [turn]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  well: { position: 'absolute', borderWidth: 2, borderColor: C.line, backgroundColor: '#FFFCF6' },
  food: { position: 'absolute', borderColor: C.white, backgroundColor: C.mango, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  fill: { width: '100%', height: '100%' },
  word: { fontFamily: F.bold, color: C.ink },
});
