import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BigButton, Chip, Choices, Heading, Icon, Plate, Tap, Txt } from '@/components/mango';
import { C, F } from '@/constants/mango';
import { useMe } from '@/context/me';
import { CUISINES } from '@/data/cuisines';
import { AVOIDS } from '@/utils/prompts';

const COUNTRIES = ['Germany', 'Pakistan', 'India', 'Italy', 'United States', 'United Kingdom'];
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** The first questions. With ?edit=1 only the food from home is asked again. */
export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const edit = useLocalSearchParams<{ edit?: string }>().edit === '1';
  const { profile, savePrefs } = useMe();
  const [page, setPage] = useState(0);
  const [home, setHome] = useState(profile.home);
  const [everything, setEverything] = useState(profile.started && !profile.home.length);
  const [country, setCountry] = useState(profile.country);
  const [otherCountry, setOtherCountry] = useState(!!profile.country && !COUNTRIES.includes(profile.country));
  const [avoid, setAvoid] = useState(profile.avoid);
  const [query, setQuery] = useState('');

  const wish = query.trim();
  const own = home.filter((h) => !CUISINES.some((c) => c.name === h));
  const found = CUISINES.filter((c) => `${c.name} ${c.countries}`.toLowerCase().includes(wish.toLowerCase()));

  const toggle = (name: string) => {
    setEverything(false);
    setHome(home.includes(name) ? home.filter((h) => h !== name) : [...home, name]);
  };

  const next = () => {
    if (edit) {
      savePrefs({ home, country: country.trim() });
      router.back();
    } else if (page === 0) {
      setPage(1);
    } else {
      savePrefs({ home, country: country.trim(), avoid, started: true });
      router.replace({ pathname: '/stock', params: { first: '1' } });
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView key={page} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 24 }}>
        {(edit || page > 0) && (
          <Tap accessibilityLabel="Back" onPress={() => (edit ? router.back() : setPage(0))} style={styles.back}><Icon name="back" size={22} width={2.4} /></Tap>
        )}
        {page === 0 ? (
          <>
            <Txt size={37} weight="bold" accessibilityRole="header" style={styles.title}>Which food feels like home?</Txt>
            <Txt size={17} style={{ marginBottom: 16 }}>Pick one or more. Your feed starts here, and you can change it any time.</Txt>
            <View style={styles.field}>
              <Icon name="search" size={22} color={C.chili} width={2.3} />
              <TextInput accessibilityLabel="Search a country" placeholder="Search any country" placeholderTextColor={C.muted} autoCorrect={false} clearButtonMode="while-editing" maxLength={40} value={query} onChangeText={setQuery} style={styles.input} />
            </View>
            <View style={styles.grid}>
              {own.map((name) => (
                <Tap key={name} accessibilityState={{ selected: true }} onPress={() => toggle(name)} style={styles.cell}>
                  <Plate food={{ name }} size={78} selected />
                  <Txt size={14} weight="bold" numberOfLines={1} adjustsFontSizeToFit>{name}</Txt>
                </Tap>
              ))}
              {found.map((c) => {
                const on = home.includes(c.name);
                return (
                  <Tap key={c.name} accessibilityState={{ selected: on }} onPress={() => toggle(c.name)} style={styles.cell}>
                    <Plate food={c} size={78} selected={on} />
                    {on && <View style={styles.tick}><Icon name="check" size={14} color={C.white} width={4} /></View>}
                    <Txt size={14} weight={on ? 'bold' : 'medium'} numberOfLines={1} adjustsFontSizeToFit>{c.name}</Txt>
                  </Tap>
                );
              })}
              {!wish && (
                <Tap accessibilityState={{ selected: everything }} onPress={() => { setEverything(true); setHome([]); }} style={styles.cell}>
                  <View style={[styles.all, everything && { borderWidth: 4, borderColor: C.chili }]}><Icon name="globe" size={36} /></View>
                  <Txt size={14} weight={everything ? 'bold' : 'medium'}>All of it</Txt>
                </Tap>
              )}
            </View>
            {wish.length > 2 && !found.length && !home.includes(capital(wish)) && (
              <Tap onPress={() => { toggle(capital(wish)); setQuery(''); }} style={styles.add}>
                <View style={{ flex: 1 }}>
                  <Txt size={17} weight="semibold">Add “{capital(wish)}”</Txt>
                  <Txt size={15} color={C.muted}>AI finds the dishes for this kitchen</Txt>
                </View>
                <Icon name="plus" color={C.chili} width={2.4} />
              </Tap>
            )}

            <Heading style={{ marginTop: 26 }}>Where do you live now?</Heading>
            <Txt color={C.muted} style={{ marginBottom: 12 }}>So recipes use food your shops really sell.</Txt>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginHorizontal: -20 }} contentContainerStyle={styles.chips}>
              {COUNTRIES.map((c) => <Chip key={c} label={c} on={!otherCountry && country === c} onPress={() => { setOtherCountry(false); setCountry(country === c ? '' : c); }} />)}
              <Chip label="Another country" on={otherCountry} onPress={() => { setOtherCountry(true); setCountry(''); }} />
            </ScrollView>
            {otherCountry && <TextInput autoFocus={!country} accessibilityLabel="Country you live in" placeholder="Type your country" placeholderTextColor={C.muted} maxLength={40} value={country} onChangeText={setCountry} style={styles.country} />}
          </>
        ) : (
          <>
            <Txt size={37} weight="bold" accessibilityRole="header" style={styles.title}>Anything you never eat?</Txt>
            <Txt size={17} style={{ marginBottom: 20 }}>We leave it out everywhere, also in recipes written by AI.</Txt>
            <Choices label="Tap all that fit, or skip" columns={2} options={AVOIDS.map((a) => ({ value: a, label: a }))} value={avoid} onPick={(a) => setAvoid(avoid.includes(a) ? avoid.filter((x) => x !== a) : [...avoid, a])} />
            <Txt size={15} color={C.muted}>With an allergy, always check the packet yourself. AI and recipes can be wrong.</Txt>
          </>
        )}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        <BigButton label={edit ? 'Save' : page === 0 ? 'Next' : avoid.length ? 'Next' : 'I eat everything'} disabled={page === 0 && !home.length && !everything} onPress={next} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.white },
  back: { width: 44, height: 44, marginBottom: 12, borderRadius: 22, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  title: { letterSpacing: -0.8, marginBottom: 8 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 54, paddingHorizontal: 16, borderRadius: 18, backgroundColor: C.soft },
  input: { flex: 1, height: 54, fontFamily: F.medium, fontSize: 18, color: C.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 18, marginHorizontal: -4, rowGap: 14 },
  cell: { width: '25%', paddingHorizontal: 3, alignItems: 'center', gap: 6 },
  tick: { position: 'absolute', right: 2, top: -4, width: 28, height: 28, borderRadius: 14, borderWidth: 3, borderColor: C.white, backgroundColor: C.chili, alignItems: 'center', justifyContent: 'center' },
  all: { width: 78, height: 78, borderRadius: 39, borderWidth: 1, borderColor: C.edge, backgroundColor: C.mango, alignItems: 'center', justifyContent: 'center' },
  add: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 20, backgroundColor: C.soft },
  chips: { paddingHorizontal: 20, gap: 8 },
  country: { height: 52, marginTop: 12, paddingHorizontal: 16, borderWidth: 2, borderColor: C.line, borderRadius: 16, fontFamily: F.medium, fontSize: 18, color: C.ink },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
});
