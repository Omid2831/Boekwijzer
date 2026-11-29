import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { InfoBanner } from '@/components/InfoBanner';
import { TypeFilter } from '@/components/TypeFilter';
import { colors, fontSize, radius, spacing, touchTarget } from '@/constants/theme';
import { isTestData } from '@/services/places';
import { PlaceFilter } from '@/types/place';

type LocationNotice = 'denied' | 'unavailable' | null;

/**
 * Zoekscherm (start van de app).
 * - Zoeken op plaatsnaam (F1) met filter op type (F2)
 * - "Zoek in mijn buurt" met de locatie van de telefoon (F4)
 * - Zonder toestemming blijft zoeken op plaatsnaam werken (F5)
 */
export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PlaceFilter>('alles');
  const [notice, setNotice] = useState<LocationNotice>(null);
  const [isLocating, setIsLocating] = useState(false);

  function searchByCity() {
    const city = query.trim();
    if (!city) {
      Alert.alert('Plaatsnaam ontbreekt', 'Typ eerst een plaatsnaam, bijvoorbeeld Utrecht.');
      return;
    }
    router.push({ pathname: '/resultaten', params: { mode: 'city', query: city, type: filter } });
  }

  /** Eerst uitleggen waarom, dan pas om toestemming vragen (NF6). */
  async function onNearbyPress() {
    const current = await Location.getForegroundPermissionsAsync();
    if (current.granted) {
      await searchNearby();
      return;
    }
    if (!current.canAskAgain) {
      setNotice('denied');
      return;
    }
    Alert.alert(
      'Locatie gebruiken?',
      'We gebruiken je locatie alleen om plekken in de buurt te tonen. Je locatie wordt niet opgeslagen.',
      [
        { text: 'Liever niet', style: 'cancel', onPress: () => setNotice('denied') },
        { text: 'Toestaan', onPress: requestAndSearch },
      ],
    );
  }

  async function requestAndSearch() {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) {
      setNotice('denied');
      return;
    }
    await searchNearby();
  }

  async function searchNearby() {
    setIsLocating(true);
    setNotice(null);
    try {
      // "Bij benadering" is genoeg om plekken binnen een paar km te vinden.
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Low,
      });
      router.push({
        pathname: '/resultaten',
        params: {
          mode: 'nearby',
          type: filter,
          lat: String(position.coords.latitude),
          lon: String(position.coords.longitude),
        },
      });
    } catch {
      // Bijvoorbeeld: locatievoorzieningen staan uit.
      setNotice('unavailable');
    } finally {
      setIsLocating(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      {isTestData && (
        <InfoBanner
          title="Testgegevens"
          text="De app gebruikt locaties uit locaties.json (bijvoorbeeld Utrecht of Amsterdam)."
        />
      )}

      {notice === 'denied' && (
        <InfoBanner title="Geen locatie? Geen probleem." text="Typ een plaatsnaam om te zoeken." />
      )}
      {notice === 'unavailable' && (
        <InfoBanner
          title="Je locatie is nu niet beschikbaar"
          text="Staat locatie uit op je telefoon? Je kunt ook een plaatsnaam typen."
        />
      )}

      <Text style={styles.heading}>Waar wil je naar buiten?</Text>

      <AppButton
        label={isLocating ? 'Locatie bepalen...' : 'Zoek in mijn buurt'}
        icon="locate"
        onPress={onNearbyPress}
        disabled={isLocating}
        accessibilityHint="Zoekt plekken in de buurt van je huidige locatie"
      />

      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.muted}>of zoek op plaats</Text>
        <View style={styles.line} />
      </View>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Plaatsnaam, bv. Utrecht"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        returnKeyType="search"
        onSubmitEditing={searchByCity}
        accessibilityLabel="Plaatsnaam"
        autoCapitalize="words"
        autoCorrect={false}
      />

      <Text style={styles.label}>Type locatie</Text>
      <TypeFilter value={filter} onChange={setFilter} />

      <AppButton label="Zoeken" icon="search" variant="secondary" onPress={searchByCity} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
    gap: spacing.md,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  heading: { fontSize: fontSize.title, fontWeight: '700', color: colors.text, marginTop: spacing.sm },
  label: { fontSize: fontSize.body, fontWeight: '700', color: colors.textMuted },
  muted: { fontSize: fontSize.small, color: colors.textMuted },
  input: {
    minHeight: touchTarget + 4,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius,
    paddingHorizontal: spacing.md,
    fontSize: fontSize.large,
    color: colors.text,
    backgroundColor: colors.background,
  },
  divider: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
});
