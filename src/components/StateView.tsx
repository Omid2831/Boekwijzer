import Ionicons from '@expo/vector-icons/Ionicons';
import { ComponentProps } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { ErrorKind, errorMessages } from '@/services/errors';

import { AppButton } from './AppButton';

/**
 * Toestanden die op meerdere schermen voorkomen:
 * laden (NF7), fout met opnieuw proberen (NF4) en leeg.
 */

export function LoadingView({ text = 'Bezig met ophalen...' }: { text?: string }) {
  return (
    <View style={styles.center} accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.muted}>{text}</Text>
    </View>
  );
}

export function ErrorView({ kind, onRetry }: { kind: ErrorKind; onRetry?: () => void }) {
  const message = errorMessages[kind];
  return (
    <View style={styles.center}>
      <View style={styles.errorBox} accessibilityRole="alert">
        <Ionicons name={kind === 'offline' ? 'cloud-offline' : 'alert-circle'} size={28} color={colors.error} />
        <View style={styles.flex}>
          <Text style={styles.errorTitle}>{message.title}</Text>
          <Text style={styles.body}>{message.text}</Text>
        </View>
      </View>
      {onRetry && <AppButton label="Opnieuw proberen" icon="refresh" onPress={onRetry} />}
    </View>
  );
}

interface EmptyProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  text: string;
  action?: { label: string; onPress: () => void };
}

export function EmptyView({ icon, title, text, action }: EmptyProps) {
  return (
    <View style={styles.center}>
      <Ionicons name={icon} size={56} color={colors.border} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={[styles.muted, styles.textCenter]}>{text}</Text>
      {action && <AppButton label={action.label} variant="secondary" onPress={action.onPress} />}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'stretch',
    padding: spacing.lg,
    gap: spacing.md,
  },
  flex: { flex: 1 },
  body: { fontSize: fontSize.body, color: colors.text },
  muted: { fontSize: fontSize.body, color: colors.textMuted, textAlign: 'center' },
  textCenter: { textAlign: 'center' },
  errorBox: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.error,
    backgroundColor: colors.errorLight,
  },
  errorTitle: { fontSize: fontSize.large, fontWeight: '700', color: colors.text, marginBottom: spacing.xs },
  emptyTitle: { fontSize: fontSize.large, fontWeight: '700', color: colors.text, textAlign: 'center' },
});
