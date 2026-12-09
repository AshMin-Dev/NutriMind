import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HapticTab } from '@/components/haptic-tab';
import { Icon, type IconName } from '@/components/mango';
import { C, F } from '@/constants/mango';
import { usePantry } from '@/context/pantry';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Today', icon: 'home' },
  { name: 'pantry', title: 'Pantry', icon: 'jar' },
  { name: 'recipes', title: 'Cook', icon: 'pot' },
  { name: 'grocery', title: 'Shop', icon: 'bag' },
  { name: 'profile', title: 'Me', icon: 'person' },
];

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const toBuy = usePantry().shopping.filter((i) => !i.checked).length;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // A tab you are not looking at does not draw itself again.
        freezeOnBlur: true,
        tabBarButton: HapticTab,
        tabBarActiveTintColor: C.chili,
        tabBarInactiveTintColor: C.muted,
        tabBarLabelStyle: { fontFamily: F.semibold, fontSize: 12, lineHeight: 16 },
        tabBarBadgeStyle: { backgroundColor: C.chili, color: C.white, fontFamily: F.bold, fontSize: 12 },
        tabBarStyle: { height: 60 + insets.bottom, paddingTop: 4, backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.line },
      }}>
      {TABS.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color }) => <Icon name={icon} color={color as string} />,
            tabBarBadge: name === 'grocery' && toBuy ? toBuy : undefined,
          }}
        />
      ))}
    </Tabs>
  );
}
