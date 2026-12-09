import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DishCard } from '@/components/dish-card';
import { BigButton, Chip, DishPlate, Heading, Icon, Plate, Tap, Txt } from '@/components/mango';
import { C, F } from '@/constants/mango';
import { useCook } from '@/context/cook';
import { useMe } from '@/context/me';
import { usePantry } from '@/context/pantry';
import { ASIAN, CUISINES, cuisineImage, cuisineOf } from '@/data/cuisines';
import { fits, searchDishes } from '@/utils/dishes';
import { dishOption, freshIdeas, ideaOption, linkTo, type Option } from '@/utils/options';

const FOR_YOU = 'For you';

/** Takes cards from each pile in turn, so the feed stays mixed. */
function mix(...piles: Option[][]): Option[] {
  const all: Option[] = [];
  for (let i = 0; piles.some((p) => i < p.length); i++) for (const pile of piles) if (pile[i]) all.push(pile[i]);
  return all;
}

export default function CookScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { entries, kitchen, refresh, status } = usePantry();
  const { dishes, profile, profileStatus, taste } = useMe();
  const { feed, feedReady, loadingKey, failedKey, loadIdeas } = useCook();
  const [query, setQuery] = useState('');
  const [cuisine, setCuisine] = useState(FOR_YOU);
  const [sub, setSub] = useState('');
  const [homeOnly, setHomeOnly] = useState(false);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const near = cuisineOf(profile.country);
  const strip = [...new Set([FOR_YOU, ...profile.home, ...(near ? [near] : []), 'Asian', ...CUISINES.filter((c) => !c.asian).map((c) => c.name)])];
  const picked = strip.includes(cuisine) ? cuisine : FOR_YOU;
  const forYou = picked === FOR_YOU;
  const kinds = useMemo(() => (forYou ? profile.home : picked !== 'Asian' ? [picked] : sub ? [sub] : [...ASIAN].sort((a, b) => Number(profile.home.includes(b)) - Number(profile.home.includes(a)))), [forYou, picked, sub, profile.home]);
  const key = forYou ? `For you: ${profile.home.join(', ')}` : sub || picked;
  const ideas = feed[key];
  const wish = query.trim();

  // The first ideas for a kitchen come on their own, once a day. More only when asked for.
  const ready = feedReady && status === 'ready' && profileStatus !== 'loading' && profile.started;
  useEffect(() => {
    if (ready && !ideas && !loadingKey && failedKey !== key) loadIdeas(key, kinds);
  }, [ready, ideas, loadingKey, failedKey, key, kinds, loadIdeas]);

  const toOption = (d: Parameters<typeof dishOption>[0]) => dishOption(d, kitchen.people, entries);
  const best = (a: Option, b: Option) => b.have / b.all - a.have / a.all;

  const allowed = dishes.filter((d) => fits(d, profile.avoid));
  const mine = (e: { cuisine: string }) => kinds.includes(e.cuisine);
  let cards: Option[];
  if (wish) {
    cards = searchDishes(allowed, wish).map(toOption).sort(best);
  } else {
    const own = allowed.filter(mine).map(toOption).sort(best);
    const fresh = freshIdeas(ideas ?? [], dishes, profile).map((i) => ideaOption(i, entries)).sort(best);
    cards = forYou ? mix(own, fresh, allowed.filter((d) => !mine(d)).map(toOption).sort(best)) : mix(own, fresh);
  }
  if (homeOnly) cards = cards.filter((c) => c.have >= c.all);
  if (!wish) cards = cards.filter((c) => !taste.never.includes(c.id));
  const again = taste.loved.map((id) => dishes.find((d) => d.id === id)).filter((d) => d !== undefined).slice(0, 10);

  const make = () => {
    if (wish) router.push({ pathname: '/ideas', params: { wish } });
    else router.push({ pathname: '/make', params: { cuisine: forYou ? profile.home[0] ?? '' : sub || picked } });
  };

  return (
    <View style={styles.screen}>
      <FlatList
        data={cards}
        keyExtractor={(c) => c.id}
        renderItem={({ item, index }) => <DishCard option={item} index={index} onPress={() => router.push(linkTo(item))} />}
        initialNumToRender={3}
        windowSize={5}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 90 }}
        ListHeaderComponent={(
          <>
            <View style={{ paddingHorizontal: 20 }}>
              <Txt size={40} weight="bold" accessibilityRole="header" style={styles.title}>Cook</Txt>
              <View style={styles.field}>
                <Icon name="search" size={22} color={C.chili} width={2.3} />
                <TextInput accessibilityLabel="Search dishes" placeholder="What do you feel like eating?" placeholderTextColor={C.muted} autoCorrect={false} returnKeyType="search" clearButtonMode="while-editing" maxLength={60} value={query} onChangeText={setQuery} style={styles.input} />
              </View>
            </View>
            {!wish && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 16 }} contentContainerStyle={styles.strip}>
                {strip.map((name) => {
                  const on = name === picked;
                  return (
                    <Tap key={name} accessibilityState={{ selected: on }} onPress={() => { setCuisine(name); setSub(''); }} style={styles.kitchen}>
                      <Plate food={{ name, image: name === FOR_YOU ? profile.home.map(cuisineImage).find(Boolean) ?? cuisineImage('Italian') : cuisineImage(name) }} size={72} selected={on} />
                      <Txt size={14} weight={on ? 'bold' : 'medium'} numberOfLines={1}>{name}</Txt>
                    </Tap>
                  );
                })}
              </ScrollView>
            )}
            {!wish && again.length > 0 && (
              <>
                <Heading style={{ marginTop: 18, marginHorizontal: 20 }}>Cook again</Heading>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.again}>
                  {again.map((d) => (
                    <Tap key={d.id} accessibilityLabel={`${d.name}, cook again`} onPress={() => router.push({ pathname: '/dish/[id]', params: { id: d.id } })} style={styles.loved}>
                      <DishPlate dish={d} size={104} />
                      <Txt size={14} weight="semibold" numberOfLines={2} style={{ textAlign: 'center' }}>{d.name}</Txt>
                    </Tap>
                  ))}
                </ScrollView>
              </>
            )}
            <View style={styles.head}>
              <View style={{ flex: 1 }}>
                <Heading>{wish ? 'Found' : sub || picked}</Heading>
                {forYou && !wish && (
                  <Tap hitSlop={8} onPress={() => router.push({ pathname: '/welcome', params: { edit: '1' } })}>
                    <Txt size={15} color={C.muted} numberOfLines={1} style={{ textDecorationLine: 'underline' }}>{profile.home.length ? `Mostly ${profile.home[0]}${profile.home.length > 1 ? ` +${profile.home.length - 1}` : ''}` : 'A bit of everything'}</Txt>
                  </Tap>
                )}
              </View>
              <Tap accessibilityState={{ selected: homeOnly }} onPress={() => setHomeOnly(!homeOnly)} style={[styles.filter, homeOnly && { backgroundColor: C.ink }]}>
                <Txt weight="bold" color={homeOnly ? C.white : C.ink}>With what I have</Txt>
              </Tap>
            </View>
            {picked === 'Asian' && !wish && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
                {['All', ...ASIAN].map((name) => <Chip key={name} label={name} on={name === (sub || 'All')} onPress={() => setSub(name === 'All' ? '' : name)} />)}
              </ScrollView>
            )}
          </>
        )}
        ListEmptyComponent={loadingKey === key && !wish ? undefined : (
          <Txt size={17} color={C.muted} style={styles.none}>{wish ? 'We don’t have that yet, but the chef has ideas.' : homeOnly ? 'Nothing fits your kitchen right now.' : 'No dishes here yet.'}</Txt>
        )}
        ListFooterComponent={wish ? undefined : (
          <View style={{ paddingHorizontal: 20, paddingTop: 4 }}>
            {loadingKey === key
              ? <View style={styles.loading}><ActivityIndicator color={C.chili} /><Txt weight="semibold">Finding more {forYou ? 'dishes for you' : `${sub || picked} dishes`}…</Txt></View>
              : <BigButton tone="plain" label={failedKey === key ? 'Could not load ideas, try again' : 'Show me more ideas'} disabled={!!loadingKey || !ready} onPress={() => loadIdeas(key, kinds)} />}
          </View>
        )}
      />
      <Tap onPress={make} style={styles.make}>
        <Icon name="pot" size={24} color={C.white} width={2.2} />
        <Txt size={19} weight="bold" color={C.white} numberOfLines={1} style={{ flexShrink: 1 }}>{wish ? `Ask the chef for “${wish}”` : forYou ? 'Make me something' : `Make me something ${sub || picked}`}</Txt>
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.white },
  title: { letterSpacing: -0.8, marginBottom: 16 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 54, paddingHorizontal: 16, borderRadius: 18, backgroundColor: C.soft },
  input: { flex: 1, height: 54, fontFamily: F.medium, fontSize: 18, color: C.ink },
  strip: { paddingHorizontal: 16, gap: 6 },
  again: { paddingHorizontal: 16, paddingTop: 10, gap: 8 },
  loved: { width: 112, alignItems: 'center', gap: 6 },
  kitchen: { minWidth: 82, alignItems: 'center', gap: 6 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, marginTop: 18, marginBottom: 12, paddingHorizontal: 20 },
  filter: { height: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: C.soft, justifyContent: 'center' },
  none: { marginVertical: 20, marginHorizontal: 20, textAlign: 'center' },
  loading: { flexDirection: 'row', gap: 10, minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  make: { position: 'absolute', left: 20, right: 20, bottom: 12, minHeight: 60, paddingHorizontal: 16, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 20, backgroundColor: C.chili, boxShadow: '0px 0px 0px 6px #FFFFFF' },
});
