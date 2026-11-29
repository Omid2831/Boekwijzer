import localActivities from '@/data/activiteiten.json';
import { Activity, ActivityJson } from '@/types/activity';

import { fetchJson } from './errors';

/**
 * Activiteiten ophalen (F7).
 *
 * Er is nog geen digitaal systeem bij de stichting. Daarom gebruiken we
 * testgegevens in activiteiten.json (formaat uit de opdracht). Is
 * EXPO_PUBLIC_ACTIVITIES_URL ingesteld, dan wordt hetzelfde JSON-formaat via
 * HTTP opgehaald (mock-API). Later kan de URL naar een echte bron wijzen.
 */
const ACTIVITIES_URL = process.env.EXPO_PUBLIC_ACTIVITIES_URL ?? '';

export async function getUpcomingActivities(now: Date = new Date()): Promise<Activity[]> {
  const json = ACTIVITIES_URL
    ? await fetchJson<ActivityJson[]>(ACTIVITIES_URL)
    : (localActivities as ActivityJson[]);

  return filterUpcoming(json.map(toActivity), now);
}

/** Zet een regel uit activiteiten.json om naar het model van de app. */
export function toActivity(json: ActivityJson): Activity {
  return {
    id: String(json.id),
    title: json.titel,
    start: `${json.datum}T${json.tijd}`,
    location: json.locatie,
    description: json.omschrijving || undefined,
  };
}

/** Alleen activiteiten die nog moeten komen, de eerstvolgende bovenaan. */
export function filterUpcoming(activities: Activity[], now: Date): Activity[] {
  return activities
    .filter((a) => new Date(a.start).getTime() >= now.getTime())
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
}
