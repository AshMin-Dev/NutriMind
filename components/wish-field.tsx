import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { C, F } from '@/constants/mango';

import { Icon, Tap, Txt } from './mango';

const EXAMPLES = ['Surprise me', 'Something spicy', 'Quick and cheap', 'Comfort food', 'Light and healthy', 'High protein'];

/** The line to the AI chef: any wish becomes dishes, never a chat. */
export function WishField() {
  const router = useRouter();
  const [wish, setWish] = useState('');
  const go = (text: string) => {
    if (!text.trim()) return;
    router.push({ pathname: '/ideas', params: { wish: text.trim() } });
    setWish('');
  };
  return (
    <View style={styles.box}>
      <Txt size={20} weight="bold" accessibilityRole="header">Or tell the chef what you feel like</Txt>
      <View style={styles.row}>
        <TextInput accessibilityLabel="What do you feel like?" placeholder="Chicken, spicy, 20 minutes" placeholderTextColor={C.muted} returnKeyType="go" maxLength={140} value={wish} onChangeText={setWish} onSubmitEditing={() => go(wish)} style={styles.input} />
        <Tap accessibilityLabel="Ask the chef" disabled={!wish.trim()} onPress={() => go(wish)} style={styles.send}><Icon name="go" size={26} color={C.white} width={2.8} /></Tap>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
        {EXAMPLES.map((e) => <Tap key={e} onPress={() => go(e)} style={styles.chip}><Txt weight="bold">{e}</Txt></Tap>)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 12, padding: 16, borderRadius: 24, backgroundColor: C.soft, overflow: 'hidden' },
  row: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, height: 54, paddingHorizontal: 16, borderRadius: 18, backgroundColor: C.white, fontFamily: F.medium, fontSize: 17, color: C.ink },
  send: { width: 54, height: 54, borderRadius: 18, backgroundColor: C.chili, alignItems: 'center', justifyContent: 'center' },
  chip: { height: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: C.mango, justifyContent: 'center' },
});
