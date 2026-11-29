import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/constants/theme';

/** Vriendelijke melding, bijvoorbeeld als locatie niet gedeeld wordt (F5). */
export function InfoBanner({ title, text }: { title: string; text?: string }) {
  return (
    <View style={styles.banner} accessibilityRole="summary">
      <Ionicons name="information-circle" size={24} color={colors.primary} />
      <View style={styles.flex}>
        <Text style={styles.title}>{title}</Text>
        {text && <Text style={styles.text}>{text}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  flex: { flex: 1 },
  title: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  text: { fontSize: fontSize.body, color: colors.text, marginTop: 2 },
});
