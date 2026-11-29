import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';

import { colors, fontSize } from '@/constants/theme';

/**
 * Onderste menubalk met de drie hoofdonderdelen: Zoeken, Activiteiten en Bewaard.
 * Elke knop heeft een icoon én een tekst (NF3).
 */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: fontSize.small - 1 },
        tabBarStyle: { minHeight: 60 },
        headerTitleStyle: { fontSize: fontSize.title },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Zoeken',
          headerTitle: 'BuitenWijzer',
          tabBarIcon: ({ color, size }) => <Ionicons name="search" size={size} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="activiteiten"
        options={{
          title: 'Activiteiten',
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar" size={size} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="bewaard"
        options={{
          title: 'Bewaard',
          headerTitle: 'Bewaarde plekken',
          tabBarIcon: ({ color, size }) => <Ionicons name="star" size={size} color={color as string} />,
        }}
      />
    </Tabs>
  );
}
