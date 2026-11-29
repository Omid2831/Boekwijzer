import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, spacing, touchTarget } from '@/constants/theme';
import { filterOptions, PlaceFilter } from '@/types/place';

interface Props {
  value: PlaceFilter;
  onChange: (value: PlaceFilter) => void;
}

/** Filterknoppen: Alles, Park, Speeltuin of Natuurgebied (F2). */
export function TypeFilter({ value, onChange }: Props) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Type locatie">
      {filterOptions.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            style={[styles.chip, selected && styles.selected]}
          >
            <Text style={[styles.label, selected && styles.selectedLabel]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: touchTarget - 4,
    paddingHorizontal: spacing.md,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: colors.primary,
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  selected: { backgroundColor: colors.primaryLight },
  label: { fontSize: fontSize.body, color: colors.text },
  selectedLabel: { fontWeight: '700' },
});
