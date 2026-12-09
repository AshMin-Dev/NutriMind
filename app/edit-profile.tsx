import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BigButton, Choices, Icon, RoundButton, Tap, Txt } from '@/components/mango';
import { C, F } from '@/constants/mango';
import { useMe } from '@/context/me';
import { ACTIVITY, GOALS, LIMITS, mayLose, targetsFor, type Profile, type Sex } from '@/utils/nutrition';
import { AVOIDS } from '@/utils/prompts';

type Measure = keyof typeof LIMITS;
const START: Record<Measure, number> = { age: 25, height: 170, weight: 70 };
const MEASURES: { key: Measure; label: string; unit?: string }[] = [
  { key: 'age', label: 'Age' },
  { key: 'height', label: 'Height', unit: 'cm' },
  { key: 'weight', label: 'Weight', unit: 'kg' },
];

export default function EditProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, saveProfile } = useMe();
  const [draft, setDraft] = useState<Profile>(profile);
  const [saving, setSaving] = useState(false);

  const change = (part: Partial<Profile>) => setDraft({ ...draft, ...part });
  const wrong = (key: Measure) => {
    const value = draft[key];
    return value !== null && (value < LIMITS[key][0] || value > LIMITS[key][1]);
  };
  const invalid = MEASURES.filter((m) => wrong(m.key));
  const targets = invalid.length ? null : targetsFor(draft);

  const step = (key: Measure, by: number) => {
    const value = draft[key];
    change({ [key]: value === null ? START[key] : Math.min(LIMITS[key][1], Math.max(LIMITS[key][0], value + by)) });
  };

  const save = async () => {
    setSaving(true);
    const ok = await saveProfile(draft);
    setSaving(false);
    if (ok) router.back();
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Tap accessibilityLabel="Back" onPress={() => router.back()} style={styles.back}><Icon name="back" size={22} width={2.4} /></Tap>
        <Txt size={32} weight="bold" accessibilityRole="header" style={{ letterSpacing: -0.6 }}>Edit profile</Txt>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={styles.form}>
        <Txt size={17} weight="semibold" style={{ marginBottom: 8 }}>Name</Txt>
        <TextInput accessibilityLabel="Name" value={draft.name} onChangeText={(name) => change({ name })} maxLength={40} autoCorrect={false} style={styles.name} />

        <Choices label="Goal" columns={3} options={GOALS} value={[draft.goal]} onPick={(goal) => change({ goal })} />
        {draft.goal === 'lose' && targets && !mayLose(draft) && (
          <Txt size={15} color={C.muted} style={styles.note}>At your age or weight we do not suggest eating less, so your target stays the same.</Txt>
        )}

        {MEASURES.map(({ key, label, unit }) => (
          <View key={key}>
            <View style={styles.measure}>
              <Txt size={17} weight="semibold" style={{ flex: 1 }}>{label}</Txt>
              <RoundButton icon="minus" label={`Less: ${label}`} onPress={() => step(key, -1)} />
              <View style={[styles.number, wrong(key) && { borderColor: C.chili }]}>
                <TextInput
                  accessibilityLabel={label}
                  keyboardType="number-pad"
                  maxLength={3}
                  placeholder="–"
                  placeholderTextColor={C.muted}
                  value={draft[key] === null ? '' : String(draft[key])}
                  onChangeText={(text) => change({ [key]: Number(text.replace(/\D/g, '')) || null })}
                  style={styles.numberInput}
                />
                {!!unit && <Txt color={C.muted}>{unit}</Txt>}
              </View>
              <RoundButton icon="plus" label={`More: ${label}`} onPress={() => step(key, 1)} />
            </View>
            {wrong(key) && <Txt size={15} color={C.chili} style={{ textAlign: 'right' }}>Between {LIMITS[key][0]} and {LIMITS[key][1]}</Txt>}
          </View>
        ))}
        <View style={{ height: 16 }} />

        <Choices label="How active are you?" columns={3} options={ACTIVITY.map((a, i) => ({ value: i, label: a }))} value={[draft.activity]} onPick={(activity) => change({ activity })} />
        <Choices<Sex> label="Sex, used only for the energy formula" columns={2} options={[{ value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' }]}
          value={draft.sex ? [draft.sex] : []} onPick={(sex) => change({ sex: draft.sex === sex ? null : sex })} />
        <Choices label="Foods I avoid" columns={3} options={AVOIDS.map((a) => ({ value: a, label: a }))} value={draft.avoid}
          onPick={(a) => change({ avoid: draft.avoid.includes(a) ? draft.avoid.filter((x) => x !== a) : [...draft.avoid, a] })} />
        <Txt size={15} color={C.muted}>We hide dishes with these foods. With an allergy, always check the packet yourself.</Txt>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        <View style={{ minWidth: 84 }} accessibilityLiveRegion="polite">
          <Txt size={24} weight="bold">{targets ? targets.kcal.toLocaleString('en-GB') : '–'}</Txt>
          <Txt size={14} color={C.muted}>kcal a day</Txt>
        </View>
        <BigButton label={saving ? 'Saving…' : 'Save'} disabled={saving || invalid.length > 0} onPress={save} style={{ flex: 1 }} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.white },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingBottom: 12 },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  form: { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 20 },
  name: { height: 52, marginBottom: 18, paddingHorizontal: 16, borderWidth: 2, borderColor: C.line, borderRadius: 16, fontFamily: F.medium, fontSize: 18, color: C.ink },
  note: { marginTop: -8, marginBottom: 14 },
  measure: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60 },
  number: { width: 100, height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, borderWidth: 2, borderColor: C.line, borderRadius: 16 },
  numberInput: { width: 42, height: 44, padding: 0, textAlign: 'center', fontFamily: F.bold, fontSize: 19, color: C.ink },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
});
