import { Image } from 'expo-image';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Modal, PanResponder, Platform, Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { C, F } from '@/constants/mango';
import type { Food } from '@/data/foods';

import { FoodPlate } from './food-plate';
import { feelTap } from '@/utils/haptics';

const PATHS = {
  home: 'M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',
  jar: 'M7 3h10v4H7zM6 10c0-2 1-3 2-3h8c1 0 2 1 2 3v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM6 13h12',
  pot: 'M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM2 12h3M19 12h3M9 3v3M15 3v3M12 4v3',
  bag: 'M5 8h14l-1 12H6zM9 8V7a3 3 0 0 1 6 0v1',
  person: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4.500 20c.8-3.800 3.700-5.500 7.500-5.500s6.700 1.700 7.500 5.500',
  search: 'm16 16 4.500 4.500',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  back: 'M15 5l-7 7 7 7',
  go: 'm9 5 7 7-7 7',
  check: 'm5 12.500 4.500 4.500L19 7.500',
  x: 'M6 6l12 12M18 6 6 18',
  swap: 'M4 8h14l-3-3M20 16H6l3 3',
  ask: 'M4 5h16v11H11l-5 4v-4H4zM9.500 9.200a2.500 2.500 0 1 1 3.500 2.300c-.7.3-1 .7-1 1.200M12 14v.01',
  globe: 'M3.500 12a8.500 8.500 0 1 0 17 0 8.500 8.500 0 1 0-17 0M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17',
  clock: 'M4.500 13a7.500 7.500 0 1 0 15 0 7.500 7.500 0 1 0-15 0M12 9v4l2.500 2M9.500 2.500h5',
  heart: 'M12 20s-7.500-4.600-7.500-10.200A4.200 4.200 0 0 1 12 7.200a4.200 4.200 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, color = C.ink, width = 2.1, fill = 'none' }: { name: IconName; size?: number; color?: string; width?: number; fill?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {name === 'search' && <Circle cx={11} cy={11} r={6.5} />}
      <Path d={PATHS[name]} />
    </Svg>
  );
}

type TxtProps = TextProps & { size?: number; weight?: keyof typeof F; color?: string };

export function Txt({ size = 16, weight = 'regular', color = C.ink, style, ...rest }: TxtProps) {
  // Big words are titles in Fraunces. Numbers never are: its digits are uneven, so they stay in the clear UI font.
  const words = typeof rest.children === 'string' && !/\d/.test(rest.children);
  const title = size >= 26 && (weight === 'bold' || weight === 'semibold') && words;
  return (
    <Text
      maxFontSizeMultiplier={1.3}
      {...rest}
      style={[{ fontFamily: title ? F.title : F[weight], fontVariant: ['tabular-nums'], fontSize: size, lineHeight: Math.round(size * (size > 24 ? 1.1 : 1.3)), color }, style]}
    />
  );
}

export function Tap({ style, ...rest }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) {
  return <Pressable accessibilityRole="button" {...rest} style={({ pressed }) => [style, pressed && styles.pressed, rest.disabled && styles.disabled]} />;
}

export function Plate({ food, size, selected }: { food: { name: string; image?: number | string }; size: number; selected?: boolean }) {
  const ring = selected ? 4 : 1;
  const inner = size - 2 * Math.max(3, Math.round(size * 0.045)) - 2 * ring;
  return (
    <View style={[styles.plate, { width: size, height: size, borderRadius: size / 2, borderWidth: ring, borderColor: selected ? C.cta : C.edge }]}>
      {food.image ? (
        <Image source={food.image} style={{ width: inner, height: inner, borderRadius: inner / 2 }} contentFit="cover" />
      ) : (
        <View style={[styles.letter, { width: inner, height: inner, borderRadius: inner / 2 }]}>
          <Txt size={Math.round(size * 0.4)} weight="bold" maxFontSizeMultiplier={1}>{food.name.charAt(0).toUpperCase()}</Txt>
        </View>
      )}
    </View>
  );
}

/** The big photo of a dish. Dishes without a photo show their ingredients on a plate, never a made-up picture. */
/** `onShown` is called once the plate is really drawn (a photo needs a moment to decode on the phone). */
export function DishPlate({ dish, size, shadow, style, onShown }: { dish: { name: string; image?: number | string; ingredients?: { food: Food }[] }; size: number; shadow?: boolean; style?: StyleProp<ViewStyle>; onShown?: () => void }) {
  useEffect(() => { if (!dish.image) onShown?.(); }, [dish.image, onShown]);
  if (!dish.image) {
    const main = (dish.ingredients ?? []).map((i) => i.food).filter((f) => f.kind !== 'spice').slice(0, 6);
    return <FoodPlate foods={main} size={size} style={[shadow && styles.plateShadow, style]} />;
  }
  // Our photos already show the plate, so no frame around them.
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2 }, shadow && styles.plateShadow, style]}>
      <Image source={dish.image} accessible={false} transition={0} onDisplay={onShown} style={{ width: size, height: size, borderRadius: size / 2 }} contentFit="cover" />
    </View>
  );
}

export function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`}>
      <Txt size={14} weight="medium">{label}</Txt>
      <Txt size={23} weight="bold">{value}</Txt>
    </View>
  );
}

export function Heading({ children, style }: { children: ReactNode; style?: TxtProps['style'] }) {
  return <Txt size={22} weight="bold" accessibilityRole="header" style={style}>{children}</Txt>;
}

export function Choices<T extends string | number>({ label, options, value, onPick, columns }: { label: string; options: { value: T; label: string }[]; value: T[]; onPick: (value: T) => void; columns: number }) {
  return (
    <View style={styles.choices}>
      <Txt size={17} weight="semibold" style={{ marginBottom: 8 }}>{label}</Txt>
      <View style={styles.choiceRow}>
        {options.map((o) => {
          const on = value.includes(o.value);
          return (
            <View key={o.value} style={{ width: `${100 / columns}%`, padding: 4 }}>
              <Tap accessibilityState={{ selected: on }} onPress={() => onPick(o.value)} style={[styles.choice, on && styles.choiceOn]}>
                <Txt size={15} weight="semibold" style={{ textAlign: 'center' }}>{o.label}</Txt>
              </Tap>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export function Bar({ part, color, height = 7 }: { part: number; color: string; height?: number }) {
  const width = `${Math.max(0, Math.min(1, part)) * 100}%` as const;
  return (
    <View style={[styles.bar, { height, borderRadius: height / 2 }]}>
      <View style={{ width, height, borderRadius: height / 2, backgroundColor: color }} />
    </View>
  );
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Tap accessibilityState={{ selected: on }} onPress={onPress} style={[styles.chip, on && styles.choiceOn]}>
      <Txt weight="bold">{label}</Txt>
    </Tap>
  );
}

export function BigButton({ label, onPress, disabled, tone = 'main', style }: { label: string; onPress: () => void; disabled?: boolean; tone?: 'main' | 'dark' | 'plain'; style?: StyleProp<ViewStyle> }) {
  return (
    <Tap onPress={onPress} disabled={disabled} style={[styles.big, tone === 'dark' && styles.bigDark, tone === 'plain' && styles.bigPlain, style]}>
      <Txt size={18} weight="bold" color={tone === 'plain' ? C.ink : C.white} numberOfLines={1} adjustsFontSizeToFit>{label}</Txt>
    </Tap>
  );
}

export function RoundButton({ icon, label, onPress, disabled }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Tap accessibilityLabel={label} onPress={() => { feelTap(); onPress(); }} disabled={disabled} style={styles.round}>
      <Icon name={icon} size={22} color={C.cta} width={2.6} />
    </Tap>
  );
}

export function Stepper({ label, hint, value, onLess, onMore, lessDisabled }: { label: string; hint?: string; value: string; onLess: () => void; onMore: () => void; lessDisabled?: boolean }) {
  return (
    <View style={styles.stepper}>
      <View style={{ flex: 1 }}>
        <Txt size={17} weight="semibold">{label}</Txt>
        {!!hint && <Txt size={14} color={C.muted}>{hint}</Txt>}
      </View>
      <RoundButton icon="minus" label={`Less: ${label}`} onPress={onLess} disabled={lessDisabled} />
      <Txt size={19} weight="bold" style={styles.stepValue} accessibilityLiveRegion="polite">{value}</Txt>
      <RoundButton icon="plus" label={`More: ${label}`} onPress={onMore} />
    </View>
  );
}

/** A card that slides up from the bottom. Drag the handle down, or tap outside, to close it. */
export function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [y] = useState(() => new Animated.Value(SHEET_DROP));

  useEffect(() => {
    if (!visible) return;
    y.setValue(SHEET_DROP);
    Animated.spring(y, { toValue: 0, useNativeDriver: true, bounciness: 0, speed: 16 }).start();
  }, [visible, y]);

  const close = useCallback(() => {
    Animated.timing(y, { toValue: SHEET_DROP, duration: 180, useNativeDriver: true }).start(() => onClose());
  }, [onClose, y]);

  const drag = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, g) => g.dy > 4,
    onPanResponderMove: (_, g) => y.setValue(Math.max(0, g.dy)),
    onPanResponderRelease: (_, g) => {
      if (g.dy > 110 || g.vy > 0.9) close();
      else Animated.spring(y, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
    },
  }), [close, y]);

  const fade = y.interpolate({ inputRange: [0, SHEET_DROP], outputRange: [1, 0], extrapolate: 'clamp' });
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetWrap}>
        <Animated.View style={[styles.dim, { opacity: fade }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <Animated.View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 12, transform: [{ translateY: y }] }]}>
          <View {...drag.panHandlers} accessible={false} style={styles.grab}><View style={styles.handle} /></View>
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const SHEET_DROP = 700;

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.45 },
  plate: { backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  plateShadow: { boxShadow: '0px 18px 30px rgba(70, 35, 5, 0.3)' },
  choices: { marginBottom: 18 },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', margin: -4 },
  choice: { minHeight: 52, paddingHorizontal: 6, borderRadius: 16, borderWidth: 2, borderColor: C.line, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  choiceOn: { borderColor: C.ink, backgroundColor: C.tint },
  chip: { height: 44, paddingHorizontal: 16, borderRadius: 22, borderWidth: 2, borderColor: C.line, backgroundColor: C.white, justifyContent: 'center' },
  letter: { backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  bar: { width: '100%', backgroundColor: C.line, overflow: 'hidden' },
  big: { minHeight: 56, borderRadius: 18, paddingHorizontal: 16, backgroundColor: C.cta, alignItems: 'center', justifyContent: 'center' },
  bigDark: { backgroundColor: C.ink, minHeight: 48, borderRadius: 16 },
  bigPlain: { backgroundColor: C.white, borderWidth: 2, borderColor: C.ink },
  round: { width: 48, height: 48, borderRadius: 16, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 },
  stepValue: { minWidth: 66, textAlign: 'center' },
  sheetWrap: { flex: 1, justifyContent: 'flex-end' },
  grab: { height: 40, marginTop: -22, marginBottom: 0, marginHorizontal: -20, alignItems: 'center', justifyContent: 'center' },
  handle: { width: 40, height: 5, borderRadius: 3, backgroundColor: C.line },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(30, 42, 31, 0.55)' },
  sheet: { backgroundColor: C.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 24 },
});
