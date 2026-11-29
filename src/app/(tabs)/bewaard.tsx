import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { PlaceCard } from '@/components/PlaceCard';
import { EmptyView, LoadingView } from '@/components/StateView';
import { colors, fontSize, spacing } from '@/constants/theme';
import { useSavedPlaces } from '@/context/SavedPlacesContext';

/** Bewaarde plekken (F8, F9). Verwijderen kan via het detailscherm. */
export default function SavedScreen() {
  const router = useRouter();
  const { savedPlaces, isLoaded } = useSavedPlaces();

  if (!isLoaded) return <LoadingView />;

  if (savedPlaces.length === 0) {
    return (
      <EmptyView
        icon="star-outline"
        title="Nog niets bewaard"
        text="Tik bij een plek op 'Bewaar deze plek' om hem hier terug te vinden."
        action={{ label: 'Plekken zoeken', onPress: () => router.navigate('/') }}
      />
    );
  }

  return (
    <FlatList
      data={savedPlaces}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <Text style={styles.header}>Blijft bewaard op deze telefoon, ook zonder account.</Text>
      }
      ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
      renderItem={({ item }) => (
        <PlaceCard
          place={item}
          saved
          onPress={() => router.push({ pathname: '/locatie/[id]', params: { id: item.id } })}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, width: '100%', maxWidth: 720, alignSelf: 'center' },
  header: { fontSize: fontSize.body, color: colors.textMuted, marginBottom: spacing.sm },
});
