import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { colors } from '@/constants/theme';
import { SavedPlacesProvider } from '@/context/SavedPlacesContext';

/**
 * Hoofdlayout van de app.
 * Bovenaan de stack staan de tabbladen; detailschermen worden daarboven geopend.
 */
export default function RootLayout() {
  return (
    <SavedPlacesProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: colors.primary,
          headerTitleStyle: { color: colors.text },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Zoeken' }} />
        <Stack.Screen name="resultaten" options={{ title: 'Resultaten' }} />
        <Stack.Screen name="locatie/[id]" options={{ title: 'Plek' }} />
      </Stack>
    </SavedPlacesProvider>
  );
}
