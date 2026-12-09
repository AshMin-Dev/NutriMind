import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DishCard } from '@/components/dish-card';
import { FoodPlate, Turning } from '@/components/food-plate';
import { BigButton, Icon, Tap, Txt } from '@/components/mango';
import { C } from '@/constants/mango';
import { useMe } from '@/context/me';
import { usePantry } from '@/context/pantry';
import { askerFor, findIdeas, type Idea } from '@/utils/ai';
import { bestOption, linkTo } from '@/utils/options';

/** The chef's answer to a wish: dishes to choose from, with real photos where there are any. */
export default function IdeasScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { wish = '', cuisine = '' } = useLocalSearchParams<{ wish?: string; cuisine?: string }>();
  const { profile, dishes } = useMe();
  const { entries, kitchen } = usePantry();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [busy, setBusy] = useState(true);
  const [problem, setProblem] = useState('');
  const started = useRef(false);

  const think = useCallback(async (seen: Idea[]) => {
    setBusy(true);
    setProblem('');
    try {
      const surprise = wish === 'Surprise me';
      const found = await findIdeas(4, cuisine ? [cuisine] : surprise ? profile.home : [], [], seen.map((i) => i.name), askerFor(profile, entries), surprise ? 'Something tasty I would not think of myself' : wish);
      setIdeas([...seen, ...found]);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    }
    setBusy(false);
  }, [cuisine, entries, profile, wish]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    think([]);
  }, [think]);

  if (!ideas.length) {
    const shown = entries.filter((e) => e.amount > 0 && e.food.kind === 'fresh').slice(0, 6).map((e) => e.food);
    return (
      <View style={[styles.thinking, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <View style={styles.middle}>
          {busy && <Turning><FoodPlate foods={shown} size={260} style={{ boxShadow: '0px 0px 0px 10px #FFD684' }} /></Turning>}
          <Txt size={34} weight="bold" accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.title}>{busy ? 'The chef is thinking' : 'Hmm'}</Txt>
          <Txt size={18} style={{ textAlign: 'center' }}>{problem || `“${wish}”, with what you have at home`}</Txt>
        </View>
        {!busy && <BigButton label="Try again" onPress={() => think([])} style={{ alignSelf: 'stretch', marginBottom: 10 }} />}
        <BigButton tone="plain" label="Back" onPress={() => router.back()} style={{ alignSelf: 'stretch' }} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={ideas}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 16) + 8 }}
        ListHeaderComponent={(
          <View style={styles.head}>
            <Tap accessibilityLabel="Back" onPress={() => router.back()} style={styles.back}><Icon name="back" size={22} width={2.4} /></Tap>
            <Txt size={26} weight="bold" accessibilityRole="header" numberOfLines={2} style={{ flex: 1, letterSpacing: -0.4 }}>{wish}</Txt>
          </View>
        )}
        renderItem={({ item, index }) => {
          const option = bestOption(item, dishes, profile.avoid, kitchen.people, entries);
          return <DishCard index={index} option={option} onPress={() => router.push(linkTo(option))} />;
        }}
        ListFooterComponent={(
          <View style={{ paddingHorizontal: 20 }}>
            {!!problem && <Txt weight="semibold" color={C.chili} style={{ marginBottom: 10 }}>{problem}</Txt>}
            <BigButton tone="plain" label={busy ? 'Thinking…' : 'Show me more'} disabled={busy} onPress={() => think(ideas)} />
            <Txt size={14} color={C.muted} style={{ marginTop: 12, textAlign: 'center' }}>Ideas by AI. Photos show the dish, not your plate. Without a photo we show the ingredients.</Txt>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.white },
  thinking: { flex: 1, paddingHorizontal: 24, backgroundColor: C.mango },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: 40, marginBottom: 8, letterSpacing: -0.7, textAlign: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16, paddingHorizontal: 20 },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
});
