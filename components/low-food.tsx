import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePathname, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { say } from '../utils/say';

import { C } from '@/constants/mango';
import { useMe } from '@/context/me';
import { usePantry } from '@/context/pantry';
import { mayNotify, onNotificationTap, planLowFood } from '@/utils/notify';
import { amountToBuy, daysLeft, formatAmount, isLow, isOnList, type PantryEntry } from '@/utils/pantry';

import { BigButton, Icon, Plate, Sheet, Tap, Txt } from './mango';

const ASKED_KEY = 'nutrimind.asked';

/** Asks once about food that runs out, and keeps the phone's reminder in step with the pantry. */
export function LowFood() {
  const router = useRouter();
  const path = usePathname();
  const { entries, kitchen, shopping, status, addToShopping } = usePantry();
  const { profile, profileStatus } = useMe();
  const [asked, setAsked] = useState<string[] | null>(null);
  const [sheet, setSheet] = useState<PantryEntry[] | null>(null);
  const [off, setOff] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const low = entries
    .filter((e) => isLow(e.food, e.amount, kitchen) && !shopping.some((i) => i.food.id === e.food.id))
    .sort((a, b) => daysLeft(a.food, a.amount, kitchen) - daysLeft(b.food, b.amount, kitchen));
  const names = low.filter((e) => !isOnList(e.food, shopping)).map((e) => e.food.name).join('|');
  const ready = status === 'ready' && profileStatus !== 'loading';

  useEffect(() => {
    AsyncStorage.getItem(ASKED_KEY).then((text) => setAsked(text ? JSON.parse(text) : [])).catch(() => setAsked([]));
  }, []);

  const remember = (ids: string[]) => {
    setAsked(ids);
    AsyncStorage.setItem(ASKED_KEY, JSON.stringify(ids)).catch(() => {});
  };

  // Only on the start page, so it never interrupts cooking. Each food is asked about once, until it was full again.
  const isNew = !!asked && low.some((e) => !asked.includes(e.key));
  useEffect(() => {
    if (!ready || !profile.started || path !== '/' || !isNew || sheet) return;
    const timer = setTimeout(() => {
      setOff([]);
      setSheet(low);
    }, 900);
    return () => clearTimeout(timer);
  }, [isNew, low, path, profile.started, ready, sheet]);

  const close = () => {
    remember(low.map((e) => e.key));
    setSheet(null);
  };
  const add = async () => {
    setBusy(true);
    const ok = await addToShopping((sheet ?? []).filter((e) => !off.includes(e.key)).map((e) => ({ food: e.food, amount: amountToBuy(e.food, e.amount, kitchen) })));
    setBusy(false);
    if (ok) close();
  };

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => planLowFood(profile.remind ? names.split('|').filter(Boolean) : [], profile.remindAt, profile.shopDays), 1500);
    return () => clearTimeout(timer);
  }, [names, profile.remind, profile.remindAt, profile.shopDays, ready]);

  useEffect(() => onNotificationTap(() => router.navigate('/grocery')), [router]);

  const count = (sheet ?? []).filter((e) => !off.includes(e.key)).length;
  return (
    <Sheet visible={!!sheet} onClose={close}>
      <Txt size={28} weight="bold" accessibilityRole="header">Almost gone</Txt>
      <Txt color={C.muted} style={{ marginTop: 2, marginBottom: 8 }}>Shall I put these on your shopping list?</Txt>
      <ScrollView style={{ maxHeight: 340 }}>
        {sheet?.map((e) => {
          const on = !off.includes(e.key);
          return (
            <Tap key={e.key} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={e.food.name} onPress={() => setOff(on ? [...off, e.key] : off.filter((k) => k !== e.key))} style={styles.row}>
              <View style={[styles.circle, on && styles.on]}>{on && <Icon name="check" size={18} width={3} />}</View>
              <Plate food={e.food} size={48} />
              <Txt size={17} weight="semibold" style={{ flex: 1 }}>{e.food.name}</Txt>
              <Txt color={C.muted}>{formatAmount(amountToBuy(e.food, e.amount, kitchen), e.food.unit)}</Txt>
            </Tap>
          );
        })}
      </ScrollView>
      <View style={styles.buttons}>
        <BigButton tone="plain" label="Not now" onPress={close} />
        <BigButton label={`Add ${count} to Shop`} disabled={busy || !count} onPress={add} style={{ flex: 1 }} />
      </View>
    </Sheet>
  );
}

/** Turns reminders on (the phone asks for permission the first time) or off. */
export function useReminder() {
  const { profile, savePrefs } = useMe();
  const set = async (on: boolean) => {
    if (on && !(await mayNotify())) {
      say('Notifications are off', 'Allow them for this app in your phone’s settings, then try again.');
      return;
    }
    savePrefs({ remind: on });
  };
  return { on: profile.remind, set };
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62 },
  circle: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: '#A58C80', alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: C.mango, borderColor: C.mango },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 14 },
});
