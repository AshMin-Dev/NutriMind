import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import type { Scene as Kind } from '@/data/dishes';

type Tone = { base: string; light: string; bit: string };
const TONES: [RegExp, Tone][] = [
  [/tomato|chillipowder|paprika/, { base: '#B8341B', light: '#DB5A35', bit: '#FBE7C0' }],
  [/lentils|turmeric|curry|corn|daal/, { base: '#D9981F', light: '#F2BC4C', bit: '#C42A1B' }],
  [/milk|cream|yoghurt|oats|potato|egg|cheddar|feta/, { base: '#EBCF8F', light: '#FBEBC2', bit: '#E0A93F' }],
  [/spinach|peas|cabbage|broccoli|coriander|parsley/, { base: '#6E5A3C', light: '#8E7A52', bit: '#7DB548' }],
  [/chicken|beef|pork|sausage|prawn|salmon/, { base: '#6A4B3A', light: '#87624B', bit: '#D89A64' }],
];
const PLAIN: Tone = { base: '#6A5348', light: '#846A5C', bit: '#FBF0E2' };
// The first food that gives colour wins.
const toneOf = (foods: string[]) => foods.map((f) => TONES.find(([test]) => test.test(f))?.[1]).find(Boolean) ?? PLAIN;

// Fixed places that look scattered.
const spots = Array.from({ length: 14 }, (_, i) => {
  const r = 42 * Math.sqrt((i + 0.6) / 14);
  return { x: 60 + r * Math.cos(i * 2.4), y: 60 + r * Math.sin(i * 2.4), turn: (i * 67) % 180 };
});

/** Goes from 0 to 1 and back, forever. */
function useSwing(duration: number, delay = 0) {
  const swing = useSharedValue(0);
  useEffect(() => { swing.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.ease) }), -1, true)); }, [delay, duration, swing]);
  return swing;
}

function Layer({ size, children }: { size: number; children: React.ReactNode }) {
  return <Svg width={size} height={size} viewBox="-6 -6 132 132">{children}</Svg>;
}

function Bubble({ x, y, r, color, unit, delay }: { x: number; y: number; r: number; color: string; unit: number; delay: number }) {
  const pop = useSwing(800, delay);
  const style = useAnimatedStyle(() => ({ opacity: pop.value, transform: [{ scale: 0.3 + pop.value * 0.9 }] }));
  return <Animated.View style={[{ position: 'absolute', left: (x + 6 - r) * unit, top: (y + 6 - r) * unit, width: 2 * r * unit, height: 2 * r * unit, borderRadius: r * unit, borderWidth: 2, borderColor: color }, style]} />;
}

function Tool({ kind, swing, size }: { kind: 'knife' | 'spoon'; swing: SharedValue<number>; size: number }) {
  const unit = size / 132;
  const style = useAnimatedStyle(() => ({
    transform: kind === 'knife'
      ? [{ translateY: (swing.value * 15 - 9) * unit }]
      : [{ translateX: (swing.value * 31 - 16) * unit }, { translateY: (6 - swing.value * 10) * unit }, { rotate: `${swing.value * 18 - 9}deg` }],
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Layer size={size}>
        {kind === 'knife' ? (
          <G>
            <Path d="M62 18c8 10 8 40 0 66l-5-1V20z" fill="#E9EEF0" />
            <Path d="M57 20v63l-2-1V22z" fill="#B7C2C7" />
            <Rect x={54} y={-4} width={11} height={26} rx={5} fill="#2A1510" />
          </G>
        ) : (
          <G>
            <Path d="M62 58 100 8" stroke="#B9793C" strokeWidth={7} strokeLinecap="round" />
            <Ellipse cx={58} cy={63} rx={10} ry={13} transform="rotate(38 58 63)" fill="#CF9150" />
            <Ellipse cx={57} cy={64} rx={6} ry={9} transform="rotate(38 57 64)" fill="#B9793C" />
          </G>
        )}
      </Layer>
    </Animated.View>
  );
}

/** A small moving picture of the step, seen from above like every plate in the app. */
export function Scene({ kind, foods, size }: { kind: Kind; foods: string[]; size: number }) {
  const swing = useSwing(kind === 'chop' ? 420 : 1300);
  const unit = size / 132;
  const tone = toneOf(foods);
  const wet = kind === 'simmer' || kind === 'boil';
  const glow = useAnimatedStyle(() => ({ opacity: 0.35 + swing.value * 0.65 }));

  const bits = spots.map((s, i) => (
    <Rect key={i} x={s.x - 5} y={s.y - 3} width={10} height={6.5} rx={2} transform={`rotate(${s.turn} ${s.x} ${s.y})`} fill={i % 3 ? tone.bit : tone.light} />
  ));

  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }}>
      <Layer size={size}>
        {kind === 'chop' && (
          <G>
            <Circle cx={60} cy={60} r={56} fill="#C98F52" /><Circle cx={60} cy={60} r={52} fill="#E5B678" />
            <Path d="M16 42c30 5 60-4 88 2M12 66c34 6 64-5 96 2M22 88c26 4 52-4 78 0" stroke="#D3A062" strokeWidth={2} fill="none" />
            {[[26, 64], [37, 70], [48, 65]].map(([x, y]) => <G key={x}><Circle cx={x} cy={y} r={13} fill="#C42A1B" /><Circle cx={x} cy={y} r={10} fill="#EC5540" /><Path d={`M${x - 5} ${y}h10M${x} ${y - 5}v10`} stroke="#F8C0A0" strokeWidth={2.4} strokeLinecap="round" /></G>)}
            <Circle cx={79} cy={66} r={18} fill="#C42A1B" /><Circle cx={74} cy={60} r={5} fill="#F0806C" />
          </G>
        )}
        {kind === 'mix' && (
          <G>
            <Circle cx={60} cy={60} r={56} fill="#FFFFFF" /><Circle cx={60} cy={60} r={50} fill="#E9DFD2" /><Circle cx={60} cy={60} r={46} fill={tone === PLAIN ? '#F3E3C3' : tone.light} />
            <Path d="M60 60c6-8 18-2 16 9-3 14-24 16-34 4C30 58 40 34 62 31c26-3 43 18 38 42" fill="none" stroke={tone === PLAIN ? '#E2CB9C' : tone.base} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
          </G>
        )}
        {(kind === 'fry' || kind === 'simmer') && (
          <G>
            <Path d="M98 98 126 126" stroke="#2B2320" strokeWidth={11} strokeLinecap="round" />
            <Circle cx={60} cy={60} r={56} fill="#2B2320" /><Circle cx={60} cy={60} r={50} fill="#453A35" /><Circle cx={60} cy={60} r={47} fill={tone.base} />
            {kind === 'fry' ? bits : spots.slice(3, 12).map((s, i) => <Circle key={i} cx={s.x} cy={s.y} r={5 + (i % 3) * 2} fill={tone.light} />)}
          </G>
        )}
        {kind === 'boil' && (
          <G>
            <Rect x={-6} y={52} width={132} height={16} rx={8} fill="#8C979B" />
            <Circle cx={60} cy={60} r={56} fill="#AEB9BD" /><Circle cx={60} cy={60} r={49} fill="#8FBBC4" />
            {spots.slice(0, 9).map((s, i) => <Path key={i} d={`M${s.x - 14} ${s.y}q14 ${i % 2 ? -14 : 14} 28 0`} stroke={i % 2 ? '#F8D77F' : '#FFF3CF'} strokeWidth={4} fill="none" strokeLinecap="round" />)}
          </G>
        )}
        {kind === 'bake' && (
          <G>
            <Rect x={2} y={8} width={116} height={104} rx={14} fill="#2B2320" /><Rect x={12} y={30} width={96} height={72} rx={8} fill="#5A2413" />
            {[28, 44, 60, 76, 92].map((x) => <Circle key={x} cx={x} cy={19} r={4} fill="#ECE5C8" />)}
            <Ellipse cx={60} cy={70} rx={36} ry={20} fill="#E0A04A" /><Ellipse cx={60} cy={67} rx={30} ry={15} fill="#F4C877" />
          </G>
        )}
        {kind === 'rest' && (
          <G>
            <Circle cx={60} cy={60} r={56} fill="#FFFFFF" /><Circle cx={60} cy={60} r={48} fill="#AEB9BD" /><Circle cx={60} cy={60} r={43} fill="#CBD5D8" />
            <Path d="M30 48c6-12 16-18 28-18" stroke="#EEF3F4" strokeWidth={6} strokeLinecap="round" fill="none" /><Circle cx={60} cy={60} r={9} fill="#2B2320" />
          </G>
        )}
        {kind === 'serve' && (
          <G><Circle cx={60} cy={60} r={56} fill="#FFFFFF" /><Circle cx={60} cy={60} r={44} fill="#F3EADF" /><Circle cx={60} cy={60} r={35} fill={tone.base} />{spots.slice(0, 10).map((s, i) => <Circle key={i} cx={60 + (s.x - 60) * 0.7} cy={60 + (s.y - 60) * 0.7} r={4 + (i % 3)} fill={i % 2 ? tone.light : tone.bit} />)}</G>
        )}
      </Layer>
      {kind === 'bake' && (
        <Animated.View style={[StyleSheet.absoluteFill, glow]}>
          <Layer size={size}><Path d="M20 96h80M20 36h80" stroke="#FF7A2F" strokeWidth={5} strokeLinecap="round" /></Layer>
        </Animated.View>
      )}
      {(kind === 'rest' || kind === 'serve') && (
        <Animated.View style={[StyleSheet.absoluteFill, glow]}>
          <Layer size={size}>{[42, 60, 78].map((x) => <Path key={x} d={`M${x} 46c-7-8 7-14 0-24`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" />)}</Layer>
        </Animated.View>
      )}
      {wet && spots.slice(1, 9).map((s, i) => <Bubble key={i} x={s.x} y={s.y} r={5 + (i % 3) * 1.5} unit={unit} delay={i * 190} color={kind === 'boil' ? '#FFFFFF' : '#FFE3CC'} />)}
      {kind === 'chop' && <Tool kind="knife" swing={swing} size={size} />}
      {(kind === 'mix' || kind === 'fry') && <Tool kind="spoon" swing={swing} size={size} />}
    </View>
  );
}
