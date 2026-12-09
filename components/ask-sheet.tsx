import { useState } from 'react';
import { ActivityIndicator, Keyboard, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { C, F } from '@/constants/mango';
import { useCook, type Asked } from '@/context/cook';
import { usePantry } from '@/context/pantry';
import type { Dish } from '@/data/dishes';
import { foodsIn } from '@/utils/dishes';
import { recipeAmount } from '@/utils/pantry';

import { BigButton, Icon, Plate, Sheet, Tap, Txt } from './mango';

/** What the answer changes: old food out, new food in. One tap puts it into the recipe. */
export function AskedCard({ dish, asked, plates, onUse }: { dish: Dish; asked: Asked; plates: number; onUse?: () => void }) {
  const { takeSwaps } = useCook();
  return (
    <View style={styles.answer}>
      <Txt weight="bold">{asked.question}</Txt>
      <Txt size={17} style={{ marginTop: 4, lineHeight: 24 }}>{asked.answer}</Txt>
      {asked.swaps.map((s) => (
        <View key={`${s.from}${s.to.id}`} style={styles.swap}>
          <Plate food={s.to} size={44} />
          <View style={{ flex: 1 }}>
            <Txt weight="bold">{s.to.name}, {recipeAmount(s.amount * plates, s.to)}</Txt>
            <Txt size={14} color={C.muted}>instead of {dish.ingredients.find((i) => i.food.id === s.from)?.food.name.toLowerCase() ?? 'the food in the recipe'}</Txt>
          </View>
        </View>
      ))}
      {asked.swaps.length > 0 && (asked.used
        ? <View style={styles.used}><Icon name="check" size={18} width={3} /><Txt weight="bold">Changed in this recipe</Txt></View>
        : <BigButton tone="dark" label="Use this in my recipe" onPress={() => { takeSwaps(dish.id, asked); onUse?.(); }} style={{ marginTop: 12 }} />)}
    </View>
  );
}

/** A small question in the middle of a recipe. The recipe stays where it is underneath. */
export function AskSheet({ dish, step, plates, onClose }: { dish: Dish; step: number; plates: number; onClose: () => void }) {
  const { askQuestion, asked, swapsFor, withSwaps } = useCook();
  const { entries } = usePantry();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState('');
  const [problem, setProblem] = useState('');
  const [count, setCount] = useState(0);

  const now = withSwaps(dish);
  const uses = step >= 0 ? foodsIn(dish.steps[step], dish).map((id) => swapsFor(dish.id).find((s) => s.from === id)?.to.id ?? id) : now.ingredients.map((i) => i.food.id);
  // Foods that are not at home come first: those are the likely questions.
  const missing = (id: string) => Number(entries.some((e) => e.key === id && e.amount > 0));
  const foods = now.ingredients.map((i) => i.food).filter((f) => uses.includes(f.id) && f.id !== 'salt').sort((a, b) => missing(a.id) - missing(b.id)).slice(0, 4);
  const quick = [
    ...foods.map((f) => ({ label: `No ${f.name.toLowerCase()}?`, question: `I have no ${f.name.toLowerCase()}. What can I use?` })),
    ...(step >= 0 && now.steps[step].heat ? [{ label: 'It sticks or burns', question: 'It sticks or burns. What do I do?' }] : []),
    { label: 'Too spicy for me', question: 'How do I make this less spicy?' },
  ];
  const list = asked(dish.id).filter((q) => q.step === step);
  const answers = count ? list.slice(-count).reverse() : [];

  const send = async (question: string) => {
    if (!question.trim() || busy) return;
    Keyboard.dismiss();
    setBusy(question.trim());
    setProblem('');
    try {
      await askQuestion(dish, step, question.trim());
      setCount(count + 1);
      setText('');
    } catch (error) {
      setText(question.trim());
      setProblem(error instanceof Error ? error.message : String(error));
    }
    setBusy('');
  };

  return (
    <Sheet visible onClose={onClose}>
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Txt size={26} weight="bold" accessibilityRole="header">Ask about {step >= 0 ? 'this step' : 'this recipe'}</Txt>
          <Txt color={C.muted} numberOfLines={1}>{step >= 0 ? now.steps[step].title : dish.name}</Txt>
        </View>
        <Tap accessibilityLabel="Close" onPress={onClose} style={styles.close}><Icon name="x" size={22} width={2.4} /></Tap>
      </View>
      <ScrollView style={{ maxHeight: 330 }} keyboardShouldPersistTaps="handled">
        {!!busy && (
          <View style={styles.answer}>
            <Txt weight="bold">{busy}</Txt>
            <View style={styles.wait}><ActivityIndicator color={C.chili} /><Txt>One moment…</Txt></View>
          </View>
        )}
        {!!problem && <Txt color={C.chili} weight="semibold" style={{ marginBottom: 12 }}>{problem}</Txt>}
        {answers.map((a, i) => <AskedCard key={list.length - i} dish={dish} asked={a} plates={plates} onUse={onClose} />)}
        {!busy && !answers.length && (
          <View style={styles.quick}>
            {quick.map((q) => <Tap key={q.label} onPress={() => send(q.question)} style={styles.chip}><Txt weight="bold">{q.label}</Txt></Tap>)}
          </View>
        )}
      </ScrollView>
      <View style={styles.row}>
        <TextInput accessibilityLabel="Your question" placeholder="I only have tomato paste…" placeholderTextColor={C.muted} maxLength={200} returnKeyType="send" value={text} onChangeText={setText} onSubmitEditing={() => send(text)} style={styles.input} />
        <Tap accessibilityLabel="Ask" disabled={!text.trim() || !!busy} onPress={() => send(text)} style={styles.send}><Icon name="go" size={26} color={C.white} width={2.8} /></Tap>
      </View>
      <Txt size={14} color={C.muted} style={{ marginTop: 10 }}>Answered by AI, which can be wrong. With an allergy, check the packet.</Txt>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  quick: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: C.mango, justifyContent: 'center' },
  answer: { marginBottom: 12, padding: 16, borderRadius: 20, backgroundColor: C.soft },
  wait: { flexDirection: 'row', gap: 10, marginTop: 10 },
  swap: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  used: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  row: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, height: 54, paddingHorizontal: 16, borderWidth: 2, borderColor: C.line, borderRadius: 18, fontFamily: F.medium, fontSize: 17, color: C.ink },
  send: { width: 54, height: 54, borderRadius: 18, backgroundColor: C.chili, alignItems: 'center', justifyContent: 'center' },
});
