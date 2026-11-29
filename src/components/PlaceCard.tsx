import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { Place, PlaceType, placeTypeLabels } from '@/types/place';
import { formatDistance } from '@/utils/geo';

export const placeTypeIcons: Record<PlaceType, 'leaf' | 'happy' | 'trail-sign'> = {
  park: 'leaf',
  speeltuin: 'happy',
  natuurgebied: 'trail-sign',
};

interface Props {
  place: Place;
  onPress: () => void;
  saved?: boolean;
}

/** Eén regel in een lijst met plekken: naam, type en afstand (F3). */
export function PlaceCard({ place, onPress, saved }: Props) {
  const distance = formatDistance(place.distance);
  const subtitle = [placeTypeLabels[place.type], distance ?? place.address].filter(Boolean).join(' · ');

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${place.name}, ${subtitle}`}
      accessibilityHint="Opent de details van deze plek"
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        <Ionicons name={placeTypeIcons[place.type]} size={26} color={colors.primary} />
      </View>
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={2}>
          {place.name}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      <Ionicons
        name={saved ? 'star' : 'chevron-forward'}
        size={22}
        color={saved ? colors.primary : colors.textMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  pressed: { backgroundColor: colors.surface },
  icon: {
    width: 48,
    height: 48,
    borderRadius: radius,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1 },
  name: { fontSize: fontSize.large, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: fontSize.body, color: colors.textMuted, marginTop: 2 },
});
