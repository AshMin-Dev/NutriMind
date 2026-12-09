import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { say } from '../utils/say';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FoodPlate, Turning } from '@/components/food-plate';
import { BigButton, Chip, DishPlate, Heading, Icon, Plate, Tap, Txt } from '@/components/mango';
import { C, F } from '@/constants/mango';
import { useMe } from '@/context/me';
import { usePantry } from '@/context/pantry';
import { CUISINES } from '@/data/cuisines';
import { FOODS, type Food } from '@/data/foods';
import { askerFor, findIdeas, type Idea } from '@/utils/ai';
import { bestOption, linkTo } from '@/utils/options';
import { customFood, findFood } from '@/utils/pantry';

const ANY = 'Any cuisine';
const MAX = 9;
// With an empty pantry we show foods most people can get.
const COMMON = ['chicken', 'eggs', 'rice', 'pasta', 'potato', 'onion', 'tomato', 'carrot', 'cheddar', 'chickpeas'];
const LOOKS = [{ bg: C.mango, fg: C.ink }, { bg: C.soft, fg: C.ink }, { bg: C.ink, fg: C.white }];

export default function MakeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const start = useLocalSearchParams<{ cuisine?: string }>().cuisine;
  const { entries, kitchen } = usePantry();
  const { profile, dishes } = useMe();
  const [plate, setPlate] = useState<Food[]>([]);
  const [cuisine, setCuisine] = useState(start || ANY);
  const [own, setOwn] = useState('');
  const [view, setView] = useState<'plate' | 'thinking' | 'ideas'>('plate');
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [seen, setSeen] = useState<string[]>([]);

  const pantry = entries.filter((e) => e.amount > 0 && e.food.kind !== 'spice' && e.food.kind !== 'treat').map((e) => e.food);
  const shelf = pantry.length ? pantry : FOODS.filter((f) => COMMON.includes(f.id));
  const cuisines = [...new Set([ANY, ...(start ? [start] : []), ...profile.home, ...CUISINES.map((c) => c.name)])];
  const kind = cuisine === ANY ? '' : cuisine;

  const toggle = (food: Food) => {
    if (plate.some((f) => f.id === food.id)) setPlate(plate.filter((f) => f.id !== food.id));
    else if (plate.length >= MAX) say('Your plate is full', `${MAX} foods are enough for one dish. Take one off first.`);
    else setPlate([...plate, food]);
  };

  const addOwn = () => {
    const name = own.trim();
    if (!name) return;
    const food = findFood(name) ?? customFood(name, 'pcs');
    if (!plate.some((f) => f.id === food.id)) toggle(food);
    setOwn('');
  };

  const think = async () => {
    Keyboard.dismiss();
    setView('thinking');
    try {
      const found = (await findIdeas(3, kind ? [kind] : [], plate.map((f) => f.name), seen, askerFor(profile, entries))).slice(0, 3);
      setIdeas(found);
      setSeen([...seen, ...found.map((i) => i.name)]);
      setView('ideas');
    } catch (error) {
      setView(ideas.length ? 'ideas' : 'plate');
      say('No ideas this time', error instanceof Error ? error.message : String(error));
    }
  };

  const why = (idea: Idea) => {
    const missing = idea.foods.filter((f) => !entries.some((e) => e.amount > 0 && e.food.name === f.name) && !plate.some((p) => p.name === f.name)).map((f) => f.name.toLowerCase());
    return missing.length ? `You also need ${missing.length > 3 ? `${missing.length} more foods` : missing.join(', ').replace(/, ([^,]*)$/, ' and $1')}` : 'You have everything';
  };

  if (view === 'thinking') {
    return (
      <View style={styles.thinking}>
        <Turning><FoodPlate foods={plate.length ? plate : shelf.slice(0, 5)} size={270} style={{ boxShadow: '0px 0px 0px 10px #FFD684' }} /></Turning>
        <Txt size={34} weight="bold" accessibilityLiveRegion="polite" style={{ marginTop: 44, marginBottom: 8, letterSpacing: -0.7 }}>Cooking up ideas</Txt>
        <Txt size={18} style={{ textAlign: 'center' }}>{kind ? `${kind} food` : 'From any country'}{plate.length ? `, with your ${plate.slice(0, 2).map((f) => f.name.toLowerCase()).join(' and ')}` : ''}</Txt>
      </View>
    );
  }

  if (view === 'ideas') {
    return (
      <View style={styles.screen}>
        <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 20 }}>
          <View style={styles.head}>
            <Tap accessibilityLabel="Back to the plate" onPress={() => setView('plate')} style={[styles.back, { backgroundColor: C.soft }]}><Icon name="back" size={22} width={2.4} /></Tap>
            <Txt size={32} weight="bold" accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={{ flex: 1, letterSpacing: -0.6 }}>{ideas.length} {kind ? `${kind} ` : ''}{ideas.length === 1 ? 'idea' : 'ideas'}</Txt>
          </View>
          <Txt color={C.muted} style={{ marginTop: 6, marginBottom: 16, marginLeft: 56 }}>Pick one and we write the full recipe.</Txt>
          {ideas.map((idea, i) => (
            <Tap key={idea.id} onPress={() => router.push(linkTo(bestOption(idea, dishes, profile.avoid, kitchen.people, entries)))} style={[styles.idea, { backgroundColor: LOOKS[i % 3].bg }]}>
              <DishPlate dish={{ ...idea, ingredients: idea.foods.map((food) => ({ food })) }} size={178} style={styles.ideaPlate} />
              <Txt size={23} weight="bold" color={LOOKS[i % 3].fg}>{idea.name}</Txt>
              <Txt size={15} color={LOOKS[i % 3].fg} style={{ marginTop: 4 }}>{why(idea)}</Txt>
              <Txt weight="bold" color={LOOKS[i % 3].fg} style={{ marginTop: 8 }}>{idea.minutes} min</Txt>
            </Tap>
          ))}
        </ScrollView>
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
          <Txt size={14} color={C.muted} style={{ textAlign: 'center', marginBottom: 10 }}>Ideas by AI. Without a photo we show the ingredients.</Txt>
          <BigButton tone="plain" label="Show me 3 more" onPress={think} />
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.top, { paddingTop: insets.top + 6 }]}>
        <View style={styles.head}>
          <Tap accessibilityLabel="Back" onPress={() => router.back()} style={styles.back}><Icon name="back" size={22} width={2.4} /></Tap>
          <Txt size={28} weight="bold" accessibilityRole="header" style={{ letterSpacing: -0.5 }}>Fill your plate</Txt>
        </View>
        <View style={{ alignSelf: 'center', marginTop: 10 }}>
          <FoodPlate foods={plate} size={232} lively style={{ boxShadow: '0px 10px 0px -2px #E79A0C' }} />
          {!plate.length && <View pointerEvents="none" style={styles.hint}><Txt size={18} weight="semibold" style={{ textAlign: 'center' }}>Tap the foods you want to use</Txt></View>}
        </View>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: 18, paddingBottom: 18 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {cuisines.map((c) => <Chip key={c} label={c} on={c === cuisine} onPress={() => { setCuisine(c); setSeen([]); }} />)}
        </ScrollView>
        <View style={styles.shelfHead}>
          <Heading>{pantry.length ? 'In your pantry' : 'Common foods'}</Heading>
          <Tap hitSlop={8} onPress={() => setPlate(plate.length ? [] : shelf.slice(0, MAX))} style={{ minHeight: 44, justifyContent: 'center' }}><Txt weight="bold" color={C.chili}>{plate.length ? 'Clear plate' : 'Use everything'}</Txt></Tap>
        </View>
        <View style={styles.grid}>
          {shelf.map((food) => {
            const on = plate.some((f) => f.id === food.id);
            return (
              <Tap key={food.id} accessibilityState={{ selected: on }} onPress={() => toggle(food)} style={styles.cell}>
                <Plate food={food} size={62} selected={on} />
                <Txt size={14} weight={on ? 'bold' : 'medium'} numberOfLines={1}>{food.name}</Txt>
              </Tap>
            );
          })}
        </View>
        <View style={styles.own}>
          <TextInput accessibilityLabel="Add another food" placeholder="Something else? Type it" placeholderTextColor={C.muted} autoCorrect={false} maxLength={40} returnKeyType="done" submitBehavior="submit" value={own} onChangeText={setOwn} onSubmitEditing={addOwn} style={styles.input} />
          <Tap accessibilityLabel="Put it on the plate" disabled={!own.trim()} onPress={addOwn} style={styles.plus}><Icon name="plus" size={22} color={C.white} width={2.6} /></Tap>
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        <BigButton label={`Show me 3 ${kind ? `${kind} ` : ''}ideas`} onPress={think} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.white },
  thinking: { flex: 1, paddingHorizontal: 30, backgroundColor: C.mango, alignItems: 'center', justifyContent: 'center' },
  top: { paddingHorizontal: 18, paddingBottom: 22, backgroundColor: C.mango },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  hint: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 42 },
  shelfHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, marginBottom: 6, paddingHorizontal: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, rowGap: 12 },
  cell: { width: '20%', paddingHorizontal: 2, alignItems: 'center', gap: 4 },
  own: { flexDirection: 'row', gap: 8, marginTop: 18, paddingHorizontal: 20 },
  input: { flex: 1, height: 52, paddingHorizontal: 16, borderRadius: 16, backgroundColor: C.soft, fontFamily: F.medium, fontSize: 17, color: C.ink },
  plus: { width: 52, height: 52, borderRadius: 16, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  idea: { minHeight: 186, marginBottom: 12, paddingVertical: 18, paddingRight: 18, paddingLeft: 168, borderRadius: 30, overflow: 'hidden', justifyContent: 'center' },
  ideaPlate: { position: 'absolute', left: -24, top: 4 },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
});
