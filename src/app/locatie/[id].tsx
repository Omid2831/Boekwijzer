import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Linking, Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { placeTypeIcons } from '@/components/PlaceCard';
import { EmptyView } from '@/components/StateView';
import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { useSavedPlaces } from '@/context/SavedPlacesContext';
import { getCachedPlace } from '@/services/places';
import { Place, placeTypeLabels } from '@/types/place';
import { formatDistance } from '@/utils/geo';

/**
 * Detailscherm van één plek (F3).
 * - Bewaren of verwijderen uit Bewaard (F8, F9)
 * - Openen in de kaarten-app van de telefoon (F10)
 * - Liggend scherm: afbeelding links en tekst rechts, er valt niets weg (NF5)
 */
export default function PlaceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const { isSaved, toggleSaved, getSavedPlace } = useSavedPlaces();

  const place = getCachedPlace(id) ?? getSavedPlace(id);
  const isLandscape = width > height;

  if (!place) {
    return (
      <>
        <Stack.Screen options={{ title: 'Plek' }} />
        <EmptyView
          icon="help-circle"
          title="Deze plek is niet meer beschikbaar"
          text="Zoek de plek opnieuw op."
          action={{ label: 'Naar zoeken', onPress: () => router.navigate('/') }}
        />
      </>
    );
  }

  const saved = isSaved(place.id);
  const distance = formatDistance(place.distance);

  return (
    <>
      <Stack.Screen options={{ title: place.name }} />
      <ScrollView contentContainerStyle={[styles.container, isLandscape && styles.containerLandscape]}>
        <View style={[styles.hero, isLandscape && styles.heroLandscape]} accessible={false}>
          <Ionicons name={placeTypeIcons[place.type]} size={72} color={colors.primary} />
        </View>

        <View style={[styles.info, isLandscape && styles.infoLandscape]}>
          <Text style={styles.name} accessibilityRole="header">
            {place.name}
          </Text>
          <Text style={styles.type}>{placeTypeLabels[place.type].toUpperCase()}</Text>

          <InfoRow icon="location" text={place.address || 'Geen adres bekend – bekijk de ligging in de kaarten-app'} />
          {distance && <InfoRow icon="walk" text={`${distance} van het zoekpunt`} />}

          <Text style={place.description ? styles.description : styles.noDescription}>
            {place.description ?? 'Geen omschrijving beschikbaar.'}
          </Text>

          <AppButton
            label={saved ? 'Verwijder uit bewaard' : 'Bewaar deze plek'}
            icon={saved ? 'star' : 'star-outline'}
            variant={saved ? 'secondary' : 'primary'}
            onPress={() => toggleSaved(place)}
          />
          <AppButton label="Open in kaarten-app" icon="map" variant="secondary" onPress={() => openInMaps(place)} />
        </View>
      </ScrollView>
    </>
  );
}

function InfoRow({ icon, text }: { icon: 'location' | 'walk'; text: string }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={20} color={colors.textMuted} />
      <Text style={styles.rowText}>{text}</Text>
    </View>
  );
}

/** Opent de plek in Google Maps / Apple Kaarten. BuitenWijzer navigeert zelf niet. */
async function openInMaps(place: Place) {
  const label = encodeURIComponent(place.name);
  const { lat, lon } = place;
  const nativeUrl =
    Platform.OS === 'ios'
      ? `https://maps.apple.com/?q=${label}&ll=${lat},${lon}`
      : `geo:${lat},${lon}?q=${lat},${lon}(${label})`;
  const webUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;

  try {
    await Linking.openURL(nativeUrl);
  } catch {
    try {
      await Linking.openURL(webUrl);
    } catch {
      Alert.alert('Kaart openen lukt niet', 'Er is geen kaarten-app gevonden op deze telefoon.');
    }
  }
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.md, width: '100%', maxWidth: 720, alignSelf: 'center' },
  containerLandscape: { flexDirection: 'row', maxWidth: 1000, alignItems: 'flex-start' },
  hero: {
    height: 160,
    borderRadius: radius,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLandscape: { width: '38%', height: 220 },
  info: { gap: spacing.md },
  infoLandscape: { flex: 1 },
  name: { fontSize: fontSize.heading, fontWeight: '700', color: colors.text },
  type: { fontSize: fontSize.small, fontWeight: '700', color: colors.primary, letterSpacing: 1, marginTop: -8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rowText: { flex: 1, fontSize: fontSize.body, color: colors.text },
  description: { fontSize: fontSize.body, color: colors.text, lineHeight: 24 },
  noDescription: { fontSize: fontSize.body, color: colors.textMuted, fontStyle: 'italic' },
});
