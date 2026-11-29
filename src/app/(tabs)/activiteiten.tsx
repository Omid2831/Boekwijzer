import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { EmptyView, ErrorView, LoadingView } from '@/components/StateView';
import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { getUpcomingActivities } from '@/services/activities';
import { ErrorKind, toAppError } from '@/services/errors';
import { Activity } from '@/types/activity';
import { formatActivityDate } from '@/utils/date';

type State =
  | { status: 'loading' }
  | { status: 'error'; kind: ErrorKind }
  | { status: 'done'; activities: Activity[] };

/** Haalt de activiteiten op en geeft de nieuwe toestand terug. */
async function fetchActivities(): Promise<State> {
  try {
    return { status: 'done', activities: await getUpcomingActivities() };
  } catch (error) {
    return { status: 'error', kind: toAppError(error).kind };
  }
}

/** Overzicht van komende activiteiten: wat, waar en hoe laat (F7). */
export default function ActivitiesScreen() {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let active = true;
    fetchActivities().then((next) => active && setState(next));
    return () => {
      active = false;
    };
  }, []);

  async function onRefresh() {
    setRefreshing(true);
    setState(await fetchActivities());
    setRefreshing(false);
  }

  function retry() {
    setState({ status: 'loading' });
    fetchActivities().then(setState);
  }

  if (state.status === 'loading') return <LoadingView text="Activiteiten worden opgehaald..." />;
  if (state.status === 'error') return <ErrorView kind={state.kind} onRetry={retry} />;
  if (state.activities.length === 0) {
    return (
      <EmptyView
        icon="calendar-outline"
        title="Geen activiteiten gepland"
        text="Er staan op dit moment geen activiteiten op de planning. Kijk later nog eens."
      />
    );
  }

  return (
    <FlatList
      data={state.activities}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
      ListHeaderComponent={<Text style={styles.header}>Binnenkort</Text>}
      ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
      renderItem={({ item }) => <ActivityCard activity={item} />}
    />
  );
}

function ActivityCard({ activity }: { activity: Activity }) {
  const date = formatActivityDate(activity.start);
  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={`${activity.title}, ${date.weekday} ${date.day} ${date.month} om ${date.time}, ${activity.location}`}
    >
      <View style={styles.date}>
        <Text style={styles.day}>{date.day}</Text>
        <Text style={styles.month}>{date.month}</Text>
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{activity.title}</Text>
        <View style={styles.row}>
          <Ionicons name="time" size={18} color={colors.textMuted} />
          <Text style={styles.meta}>
            {date.weekday} om {date.time}
          </Text>
        </View>
        <View style={styles.row}>
          <Ionicons name="location" size={18} color={colors.textMuted} />
          <Text style={styles.meta}>
            {activity.location}
            {activity.meetingPoint ? ` – ${activity.meetingPoint}` : ''}
          </Text>
        </View>
        {activity.description && <Text style={styles.description}>{activity.description}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, width: '100%', maxWidth: 720, alignSelf: 'center' },
  header: { fontSize: fontSize.body, fontWeight: '700', color: colors.textMuted, marginBottom: spacing.sm },
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
  },
  date: {
    width: 60,
    height: 64,
    borderRadius: radius,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: { fontSize: fontSize.title, fontWeight: '700', color: colors.primary },
  month: { fontSize: fontSize.small, fontWeight: '700', color: colors.primary },
  text: { flex: 1, gap: spacing.xs },
  title: { fontSize: fontSize.large, fontWeight: '700', color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  meta: { flex: 1, fontSize: fontSize.body, color: colors.text },
  description: { fontSize: fontSize.body, color: colors.textMuted, marginTop: spacing.xs },
});
