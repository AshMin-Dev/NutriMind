import { C } from '@/constants/mango';
import { usePantry } from '@/context/pantry';

import { BigButton, Sheet, Stepper, Txt } from './mango';

export const peopleText = (n: number) => (n === 1 ? '1 person' : `${n} people`);

export function KitchenSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { kitchen, setKitchen } = usePantry();
  const set = (key: 'people' | 'meals', value: number, max: number) =>
    setKitchen({ ...kitchen, [key]: Math.min(max, Math.max(1, value)) });

  return (
    <Sheet visible={visible} onClose={onClose}>
      <Txt size={28} weight="bold" accessibilityRole="header">Your kitchen</Txt>
      <Txt color={C.muted} style={{ marginTop: 4, marginBottom: 12 }}>We use this to estimate what you need.</Txt>
      <Stepper label="People" hint="Who you cook for" value={String(kitchen.people)} lessDisabled={kitchen.people <= 1}
        onLess={() => set('people', kitchen.people - 1, 12)} onMore={() => set('people', kitchen.people + 1, 12)} />
      <Stepper label="Meals at home" hint="Per person, each week" value={String(kitchen.meals)} lessDisabled={kitchen.meals <= 1}
        onLess={() => set('meals', kitchen.meals - 1, 21)} onMore={() => set('meals', kitchen.meals + 1, 21)} />
      <BigButton label="Done" onPress={onClose} style={{ marginTop: 16 }} />
    </Sheet>
  );
}
