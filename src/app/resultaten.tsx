import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { PlaceCard } from '@/components/PlaceCard';
import { EmptyView, ErrorView, LoadingView } from '@/components/StateView';
import { colors, fontSize, spacing } from '@/constants/theme';
import { useSavedPlaces } from '@/context/SavedPlacesContext';
import { ErrorKind, toAppError } from '@/services/errors';
import { geocodeCity, searchPlaces } from '@/services/places';
import { Place, PlaceFilter } from '@/types/place';

type State =
  | { status: 'loading' }
  | { status: 'error'; kind: ErrorKind }
  | { status: 'done'; places: Place[] };

const titles: Record<PlaceFilter, string> = {
  alles: 'Plekken',
  park: 'Parken',
  speeltuin: 'Speeltuinen',
  natuurgebied: 'Natuurgebieden',
};

/**
 * Resultatenlijst met de toestanden laden (NF7), fout (NF4) en leeg.
 * De zoekgegevens komen uit de route-parameters, zodat de lijst na het
 * draaien van het scherm gewoon blijft staan (NF5).
 */
export default function ResultsScreen() {
  const router = useRouter();
  const { isSaved } = useSavedPlaces();
  const params = useLocalSearchParams<{
    mode: 'city' | 'nearby';
    query?: string;
    type?: PlaceFilter;
    lat?: string;
    lon?: string;
  }>();
  const filter: PlaceFilter = params.type ?? 'alles';
  const [state, setState] = useState<State>({ status: 'loading' });

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const center =
        params.mode === 'nearby'
          ? { lat: Number(params.lat), lon: Number(params.lon) }
          : await geocodeCity(params.query ?? '');
      const places = await searchPlaces(center, filter);
      setState({ status: 'done', places });
    } catch (error) {
      setState({ status: 'error', kind: toAppError(error).kind });
    }
  }, [params.mode, params.query, params.lat, params.lon, filter]);

  useEffect(() => {
    load();
  }, [load]);

  const title =
    params.mode === 'nearby' ? `${titles[filter]} in de buurt` : `${titles[filter]} bij ${params.query}`;

  return (
    <>
      <Stack.Screen options={{ title }} />
      {state.status === 'loading' && <LoadingView text="Plekken worden opgehaald..." />}
      {state.status === 'error' && <ErrorView kind={state.kind} onRetry={load} />}
      {state.status === 'done' && state.places.length === 0 && (
        <EmptyView
          icon="search"
          title="Geen plekken gevonden"
          text="Probeer een andere plaats of kies 'Alles'."
          action={{ label: 'Terug naar zoeken', onPress: () => router.back() }}
        />
      )}
      {state.status === 'done' && state.places.length > 0 && (
        <FlatList
          data={state.places}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Text style={styles.count}>
              {state.places.length} {state.places.length === 1 ? 'plek' : 'plekken'} gevonden
            </Text>
          }
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
          renderItem={({ item }) => (
            <PlaceCard
              place={item}
              saved={isSaved(item.id)}
              onPress={() => router.push({ pathname: '/locatie/[id]', params: { id: item.id } })}
            />
          )}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, width: '100%', maxWidth: 720, alignSelf: 'center' },
  count: { fontSize: fontSize.body, color: colors.textMuted, marginBottom: spacing.sm },
});
