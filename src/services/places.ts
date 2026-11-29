import { Place, PlaceFilter } from '@/types/place';
import { Coordinates } from '@/utils/geo';

import { geoapifySource, hasGeoapifyKey } from './bronnen/geoapify';
import { lokaalSource } from './bronnen/lokaal';
import { overpassSource } from './bronnen/overpass';
import { DataSourceId, PlaceSource } from './bronnen/types';

/**
 * Ophalen van recreatieve locaties (F1, F2, F4, F6).
 *
 * De databron kies je in .env met EXPO_PUBLIC_DATA_SOURCE:
 *   geoapify  – Geoapify Places API (API-sleutel nodig)
 *   overpass  – OpenStreetMap via de Overpass API (geen sleutel nodig)
 *   lokaal    – testgegevens uit src/data/locaties.json (werkt offline)
 * Niets ingevuld? Dan Geoapify als er een sleutel is, anders de lokale
 * testgegevens. Overpass kies je zelf: de publieke server is soms overbelast.
 */

const sources: Record<DataSourceId, PlaceSource> = {
  geoapify: geoapifySource,
  overpass: overpassSource,
  lokaal: lokaalSource,
};

export function chooseSource(setting: string | undefined, hasKey: boolean): PlaceSource {
  const wanted = (setting ?? '').trim().toLowerCase();
  if (wanted === 'geoapify' && hasKey) return geoapifySource;
  if (wanted in sources && wanted !== 'geoapify') return sources[wanted as DataSourceId];
  return hasKey ? geoapifySource : lokaalSource;
}

export const activeSource = chooseSource(process.env.EXPO_PUBLIC_DATA_SOURCE, hasGeoapifyKey);

/** True als de app testgegevens toont in plaats van echte locaties. */
export const isTestData = activeSource.id === 'lokaal';

// ---------- Cache: zodat het detailscherm de plek kan terugvinden ----------

const placeCache = new Map<string, Place>();

export function getCachedPlace(id: string): Place | undefined {
  return placeCache.get(id);
}

function remember(places: Place[]): Place[] {
  places.forEach((place) => placeCache.set(place.id, place));
  return places;
}

// ---------- Publieke functies voor de schermen ----------

export async function searchByCity(city: string, filter: PlaceFilter): Promise<Place[]> {
  return remember(await activeSource.searchCity(city, filter));
}

export async function searchNearby(center: Coordinates, filter: PlaceFilter): Promise<Place[]> {
  return remember(await activeSource.searchNearby(center, filter));
}
