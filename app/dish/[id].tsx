import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AskedCard, AskSheet } from '@/components/ask-sheet';
import { BigButton, DishPlate, Fact, Heading, Icon, Plate, Stepper, Tap, Txt } from '@/components/mango';
import { C } from '@/constants/mango';
import { useCook } from '@/context/cook';
import { useMe } from '@/context/me';
import { usePantry } from '@/context/pantry';
import { needsFor, toBuy, type Need } from '@/utils/dishes';
import { formatAmount, isOnList, recipeAmount } from '@/utils/pantry';

const status = (n: Need) =>
  n.state === 'home' ? 'At home'
    : n.state === 'other' ? 'At home, check the amount'
      : n.have > 0 ? `Only ${formatAmount(n.have, n.food.unit)} at home` : 'To buy';

export default function DishScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { dishes, finishDish, removeDish, taste, rate } = useMe();
  const { withSwaps, swapsFor, undoSwaps, asked, placeOf, clearCooking } = useCook();
  const { entries, status: pantry, refresh, kitchen, shopping, addToShopping } = usePantry();
  const [plates, setPlates] = useState(kitchen.people);
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);

  useEffect(() => { if (pantry === 'loading') refresh(); }, [pantry, refresh]);

  const original = dishes.find((d) => d.id === id);
  if (!original) {
    return (
      <View style={[styles.gone, { paddingTop: insets.top }]}>
        <Heading>This recipe is gone</Heading>
        <BigButton label="Back" onPress={() => router.back()} style={{ marginTop: 16, alignSelf: 'stretch' }} />
      </View>
    );
  }

  const dish = withSwaps(original);
  const swaps = swapsFor(id);
  const questions = asked(id).filter((q) => q.step === -1);
  const needs = needsFor(dish, plates, entries);
  const spices = needs.filter((n) => n.food.kind === 'spice');
  const missing = needs.filter((n) => n.state === 'short');
  const wanted = toBuy(missing);
  const allListed = missing.every((n) => isOnList(n.food, shopping));

  const buy = async () => {
    setBusy(true);
    await addToShopping(wanted);
    setBusy(false);
  };

  const cooked = () => {
    finishDish(dish, plates);
    clearCooking(dish.id);
    router.replace('/enjoy');
  };

  const remove = () =>
    Alert.alert('Remove this recipe?', dish.name, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => { router.back(); removeDish(dish.id); } },
    ]);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        {/* Keeps the area above mango when the page bounces. */}
        <View style={{ position: 'absolute', top: -600, left: 0, right: 0, height: 600, backgroundColor: C.mango }} />
        <View style={[styles.top, { height: 266 + insets.top }]}>
          <DishPlate dish={dish} size={272} style={[styles.plate, { top: insets.top - 22 }]} />
          <Tap accessibilityLabel="Back" onPress={() => router.back()} style={[styles.back, { top: insets.top + 6 }]}>
            <Icon name="back" size={22} width={2.4} />
          </Tap>
          {(() => {
            const loved = taste.loved.includes(dish.id);
            return (
              <Tap accessibilityLabel={loved ? 'Remove from favourites' : 'Add to favourites'} accessibilityState={{ selected: loved }} onPress={() => rate(dish.id, loved ? null : 'loved')} style={[styles.back, { top: insets.top + 6, left: 70 }, loved && { backgroundColor: C.chili }]}>
                <Icon name="heart" size={22} width={2.2} color={loved ? C.white : C.ink} />
              </Tap>
            );
          })()}
          <View style={[styles.facts, { top: insets.top + 72 }]}>
            <Fact label="Ready in" value={`${dish.minutes} min`} />
            <Fact label="Per plate" value={`${dish.kcal} kcal`} />
            <Fact label="Protein" value={`${dish.protein} g`} />
          </View>
        </View>

        <View style={styles.body}>
          <Txt size={34} weight="bold" accessibilityRole="header" style={{ letterSpacing: -0.7 }}>{dish.name}</Txt>
          {!!dish.line && <Txt size={17} style={{ marginTop: 6 }}>{dish.line}</Txt>}
          {dish.ai && <Txt size={15} color={C.muted} style={{ marginTop: 6 }}>Written by AI, which can be wrong.{dish.image ? '' : ' The plate shows the ingredients, not a photo.'}</Txt>}
          {!!dish.credit && <Txt size={13} color={C.muted} style={{ marginTop: 6 }}>Photo: {dish.credit}</Txt>}
          <Stepper label="Plates" value={String(plates)} lessDisabled={plates <= 1} onLess={() => setPlates(plates - 1)} onMore={() => setPlates(Math.min(12, plates + 1))} />

          {pantry === 'ready' && missing.length > 0 && (
            <View style={styles.buy}>
              <View style={{ flex: 1 }}>
                <Txt size={17} weight="bold">Still to buy</Txt>
                <Txt size={15}>{missing.map((n) => n.food.name).join(', ')}</Txt>
              </View>
              <Tap onPress={buy} disabled={busy || allListed} style={styles.buyButton}>
                <Txt weight="bold" color={C.white}>{allListed ? 'On your list' : 'Add to Shop'}</Txt>
              </Tap>
            </View>
          )}

          <Heading style={{ marginTop: 20, marginBottom: 4 }}>Ingredients</Heading>
          {needs.filter((n) => n.food.kind !== 'spice').map((n) => (
            <View key={n.food.id} style={styles.ingredient}>
              <Plate food={n.food} size={50} />
              <View style={{ flex: 1 }}>
                <Txt size={17} weight="semibold">{n.food.name}</Txt>
                <Txt size={14} color={C.muted}>{pantry === 'ready' ? status(n) : ' '}</Txt>
              </View>
              <Txt weight="bold">{recipeAmount(n.amount, n.food)}</Txt>
            </View>
          ))}
          {swaps.length > 0 && (
            <View style={styles.swap}>
              <Txt weight="semibold" style={{ flex: 1 }}>You changed {swaps.length === 1 ? '1 ingredient' : `${swaps.length} ingredients`}</Txt>
              <Tap onPress={() => undoSwaps(dish.id)} hitSlop={8} style={{ minHeight: 44, justifyContent: 'center' }}><Txt weight="bold" color={C.chili}>Undo</Txt></Tap>
            </View>
          )}

          {spices.length > 0 && (
            <>
              <Heading style={{ marginTop: 22, marginBottom: 10 }}>Spices and basics</Heading>
              <View style={styles.spices}>
                {spices.map((n) => (
                  <View key={n.food.id} style={[styles.spice, n.state === 'short' && { backgroundColor: C.white, borderColor: C.chili }]}>
                    <Plate food={n.food} size={36} />
                    <Txt size={15} style={{ flexShrink: 1 }}>{n.food.name} <Txt size={15} weight="bold">{recipeAmount(n.amount, n.food)}</Txt></Txt>
                  </View>
                ))}
              </View>
            </>
          )}

          {!!dish.tools && (
            <>
              <Heading style={{ marginTop: 24, marginBottom: 4 }}>You need</Heading>
              <Txt size={17} style={{ lineHeight: 24 }}>{dish.tools}</Txt>
            </>
          )}

          <Tap onPress={() => setAsking(true)} style={styles.ask}>
            <Icon name="ask" width={2.2} />
            <Txt size={17} weight="bold">Missing something? Ask</Txt>
          </Tap>
          {questions.map((q, i) => <AskedCard key={i} dish={original} asked={q} plates={plates} />)}

          <Heading style={{ marginTop: 16, marginBottom: 12 }}>How it goes</Heading>
          {dish.steps.map((step, i) => (
            <View key={i} style={styles.step}>
              <View style={styles.number}><Txt weight="bold">{i + 1}</Txt></View>
              <View style={{ flex: 1 }}>
                <Txt size={18} weight="bold">{step.title}{step.minutes > 0 && <Txt size={15} color={C.muted}>  {step.minutes} min</Txt>}</Txt>
                <Txt style={{ marginTop: 2, lineHeight: 23 }}>{step.text}</Txt>
              </View>
            </View>
          ))}
          {dish.ai && (
            <Tap onPress={remove} style={styles.remove}><Txt weight="bold" color={C.chili}>Remove this recipe</Txt></Tap>
          )}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        <BigButton tone="plain" label="I cooked this" onPress={cooked} />
        <BigButton label={placeOf(dish.id) ? 'Keep cooking' : 'Start cooking'} style={{ flex: 1 }} onPress={() => router.push({ pathname: '/cooking/[id]', params: { id: dish.id, plates: String(plates) } })} />
      </View>
      {asking && <AskSheet dish={original} step={-1} plates={plates} onClose={() => setAsking(false)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.white },
  gone: { flex: 1, padding: 24, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  top: { backgroundColor: C.mango, overflow: 'hidden' },
  plate: { position: 'absolute', right: -30 },
  back: { position: 'absolute', left: 18, width: 44, height: 44, borderRadius: 22, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  facts: { position: 'absolute', left: 22, gap: 10 },
  body: { paddingHorizontal: 20, paddingTop: 22 },
  buy: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8, padding: 14, paddingLeft: 18, borderRadius: 20, backgroundColor: C.soft },
  buyButton: { minHeight: 48, paddingHorizontal: 16, borderRadius: 16, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  ingredient: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64 },
  swap: { flexDirection: 'row', alignItems: 'center', marginTop: 8, paddingHorizontal: 16, paddingVertical: 4, borderRadius: 18, backgroundColor: C.soft },
  spices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  spice: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 46, maxWidth: '100%', paddingLeft: 4, paddingRight: 13, borderRadius: 23, borderWidth: 1, borderColor: C.soft, backgroundColor: C.soft },
  ask: { flexDirection: 'row', gap: 10, minHeight: 54, marginTop: 22, marginBottom: 12, borderRadius: 18, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  step: { flexDirection: 'row', gap: 14, marginBottom: 18 },
  number: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.mango, alignItems: 'center', justifyContent: 'center' },
  remove: { minHeight: 48, marginTop: 12, justifyContent: 'center' },
  footer: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
});
