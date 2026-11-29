import localActivities from '@/data/activities.json';
import { Activity } from '@/types/activity';

import { fetchJson } from './errors';

/**
 * Activiteiten ophalen (F7).
 *
 * Er is nog geen digitaal systeem bij de stichting. Daarom gebruiken we
 * testgegevens in JSON-formaat. Is EXPO_PUBLIC_ACTIVITIES_URL ingesteld,
 * dan wordt het JSON-bestand via HTTP opgehaald (mock-API); anders wordt het
 * bestand uit de app gebruikt. Later kan de URL naar een echte bron wijzen.
 */
const ACTIVITIES_URL = process.env.EXPO_PUBLIC_ACTIVITIES_URL ?? '';

export async function getUpcomingActivities(now: Date = new Date()): Promise<Activity[]> {
  const all = ACTIVITIES_URL
    ? await fetchJson<Activity[]>(ACTIVITIES_URL)
    : (localActivities as Activity[]);

  return filterUpcoming(all, now);
}

/** Alleen activiteiten die nog moeten komen, de eerstvolgende bovenaan. */
export function filterUpcoming(activities: Activity[], now: Date): Activity[] {
  return activities
    .filter((a) => new Date(a.start).getTime() >= now.getTime())
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
}
