import { useEffect, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring, type SharedValue } from 'react-native-reanimated';

import { C } from '@/constants/mango';
import { useLift } from '@/utils/lift';
import type { Option } from '@/utils/options';

import { DishPlate } from './mango';

const STEP = (28 * Math.PI) / 180;
const SPRING = { damping: 20, stiffness: 160, mass: 0.9 };
// Like the prototype: light in the middle, a little darker at the edge, fine grain lines all round.
const SURFACE = `radial-gradient(circle, ${C.white} 0%, ${C.white} 55%, ${C.soft} 100%)`;
const GRAIN = Array.from({ length: 40 }, (_, n) => n * 9);

type Ring = { size: number; r: number; cx: number; cy: number };

/** One plate on the turning table. It grows as it comes to the front. */
function TablePlate({ option, i, p, ring, hidden, onPress }: { option: Option; i: number; p: SharedValue<number>; ring: Ring; hidden: boolean; onPress: (i: number) => void }) {
  const style = useAnimatedStyle(() => {
    const a = (i - p.value) * STEP;
    const c = Math.cos(a);
    const s = 0.4 + 0.6 * Math.pow(Math.max(0, c), 6);
    return {
      opacity: c < 0.35 ? 0 : 1,
      zIndex: Math.round(s * 100),
      transform: [
        { translateX: ring.cx + ring.r * Math.sin(a) - ring.size / 2 },
        { translateY: ring.cy - ring.r * c - ring.size / 2 },
        { scale: s },
        { rotate: `${a}rad` },
      ],
    };
  });
  return (
    // While the plate is lifted into the dish page, its place on the table stays empty.
    <Animated.View style={[styles.plate, { width: ring.size, height: ring.size }, style]}>
      <Pressable accessibilityRole="button" accessibilityLabel={option.name} onPress={() => onPress(i)} style={hidden && { opacity: 0 }}>
        <DishPlate dish={{ ...option, ingredients: option.foods.map((food) => ({ food })) }} size={ring.size} shadow />
      </Pressable>
    </Animated.View>
  );
}

/**
 * The lazy Susan: today's dishes as plates on a round table you turn with your thumb.
 * The dish in front is `at`; tapping it opens the dish, tapping a side plate turns it to the front.
 */
export function RoundTable({ menu, at, width, p, onTurn, onOpen }: { menu: Option[]; at: number; width: number; p: SharedValue<number>; onTurn: (i: number) => void; onOpen: (option: Option, from: { x: number; y: number; size: number }) => void }) {
  const k = width / 390;
  const size = Math.round(Math.min(250 * k, 280));
  const r = 400 * k;
  const ring: Ring = { size, r, cx: width / 2, cy: 24 + size / 2 + r };
  const tableR = 540 * k;
  const box = useRef<React.ComponentRef<typeof View>>(null);
  const lifted = useLift();
  const last = menu.length - 1;

  // A new menu (another time, a new day) starts again at the first dish.
  const ids = menu.map((o) => o.id).join('|');
  useEffect(() => { p.set(withSpring(Math.min(at, Math.max(0, last)), SPRING)); }, [ids]); // eslint-disable-line react-hooks/exhaustive-deps

  const state = useRef({ start: 0, at, last, onTurn, r });
  useEffect(() => { Object.assign(state.current, { at, last, onTurn, r }); });

  const turnTo = (i: number) => {
    const to = Math.max(0, Math.min(state.current.last, i));
    p.set(withSpring(to, SPRING));
    if (to !== state.current.at) state.current.onTurn(to);
  };

  // The drag handlers only read the ref while a finger moves, never while drawing.
  // eslint-disable-next-line react-hooks/refs
  const [drag] = useState(() => PanResponder.create({
    // Only a sideways drag turns the table, so the page still scrolls up and down.
    onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.3,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { state.current.start = p.get(); },
    onPanResponderMove: (_, g) => {
      const raw = state.current.start - g.dx / (state.current.r * STEP);
      // A soft edge before the first and after the last dish.
      p.set(raw < 0 ? raw * 0.3 : raw > state.current.last ? state.current.last + (raw - state.current.last) * 0.3 : raw);
    },
    onPanResponderRelease: (_, g) => turnTo(Math.round(p.get() - (g.vx * 180) / (state.current.r * STEP))),
    onPanResponderTerminate: () => turnTo(Math.round(p.get())),
  }));

  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${-p.value * STEP}rad` }] }));

  return (
    <View ref={box} style={{ height: 24 + size + 26 }} {...drag.panHandlers}>
      {/* The table is drawn with plain shapes and a native gradient, not a picture: a picture this big would use too much memory.
          The shadow sits on a part that does not turn, so turning stays smooth. */}
      <View pointerEvents="none" style={[styles.table, styles.edge, { width: tableR * 2, height: tableR * 2, left: ring.cx - tableR, top: ring.cy - tableR }]} />
      <Animated.View pointerEvents="none" style={[styles.table, { width: tableR * 2, height: tableR * 2, left: ring.cx - tableR, top: ring.cy - tableR, backgroundImage: SURFACE }, spin]}>
        {GRAIN.map((deg) => (
          <View key={deg} style={[styles.grain, { left: tableR - tableR * 0.0131, top: tableR, borderLeftWidth: tableR * 0.0131, borderRightWidth: tableR * 0.0131, borderBottomWidth: tableR, transform: [{ rotate: `${deg}deg` }] }]} />
        ))}
        <View style={[styles.ring, styles.dashed, { width: (tableR - 140 * k) * 2, height: (tableR - 140 * k) * 2, left: 140 * k, top: 140 * k }]} />
      </Animated.View>
      {menu.map((option, i) => (
        <TablePlate key={option.id} option={option} i={i} p={p} ring={ring} hidden={lifted?.id === option.id && !!lifted.shown} onPress={(n) => (n === at ? box.current?.measureInWindow((x, y) => onOpen(option, { x: x + ring.cx - size / 2, y: y + 24, size })) : turnTo(n))} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  table: { position: 'absolute', borderRadius: 9999, overflow: 'hidden' },
  edge: { backgroundColor: C.soft, boxShadow: '0px -18px 50px rgba(90, 40, 0, 0.16)', borderTopWidth: 3, borderColor: 'rgba(255, 255, 255, 0.9)' },
  // A thin wedge from the middle to the edge, like one line of the wood.
  grain: { position: 'absolute', width: 0, height: 0, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: 'rgba(120, 70, 20, 0.03)', transformOrigin: '50% 0%' },
  ring: { position: 'absolute', borderRadius: 9999 },
  dashed: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(30, 42, 31, 0.1)' },
  plate: { position: 'absolute', left: 0, top: 0 },
});
