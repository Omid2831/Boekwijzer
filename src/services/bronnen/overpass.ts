import { Place, PlaceFilter, PlaceType } from '@/types/place';
import { Coordinates, distanceInMeters } from '@/utils/geo';

import { AppError, fetchJson, toAppError } from '../errors';
import { MAX_RESULTS, PlaceSource, SEARCH_RADIUS } from './types';

/**
 * Databron 2: Overpass API (locaties uit OpenStreetMap, géén API-sleutel nodig).
 * https://wiki.openstreetmap.org/wiki/Overpass_API
 *
 * Aandachtspunten uit de opdracht:
 * - De queries zijn complexer: ze worden hieronder in de Overpass-taal opgebouwd.
 * - Er zijn gebruikslimieten: de publieke server is soms druk (HTTP 429/504).
 *   Daarom proberen we bij drukte één reserveserver en tonen we anders een
 *   duidelijke melding (NF4).
 */

const SERVERS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];
const TIMEOUT_MS = 20000;

/** OpenStreetMap-tags per type locatie. */
const selectorsPerType: Record<PlaceType, string[]> = {
  park: ['["leisure"="park"]["name"]'],
  speeltuin: ['["leisure"="playground"]'],
  natuurgebied: [
    '["leisure"="nature_reserve"]["name"]',
    '["boundary"="national_park"]["name"]',
    '["natural"="wood"]["name"]',
  ],
};

/**
 * Rechthoek om Nederland (zuid, west, noord, oost). Veel lichter voor de
 * server dan een zoekopdracht binnen de landsgrens ("area").
 */
const NETHERLANDS_BBOX = '50.7,3.3,53.6,7.3';

/** Privé-speeltuinen e.d. niet tonen. */
const PUBLIC_ONLY = '["access"!~"^(private|no)$"]';

function selectorsFor(filter: PlaceFilter): string[] {
  const list = filter === 'alles' ? Object.values(selectorsPerType).flat() : selectorsPerType[filter];
  return list.map((selector) => selector + PUBLIC_ONLY);
}

/** Tekens die een speciale betekenis hebben in een zoekpatroon onschadelijk maken. */
function escapeForRegex(text: string): string {
  return text.replace(/["\\]/g, '').replace(/[.*+?^${}()|[\]]/g, '\\$&');
}

/** Query: plekken binnen 5 km rond een punt. */
export function buildNearbyQuery({ lat, lon }: Coordinates, filter: PlaceFilter): string {
  const parts = selectorsFor(filter)
    .map((s) => `nwr${s}(around:${SEARCH_RADIUS},${lat},${lon});`)
    .join('');
  return `[out:json][timeout:25];(${parts});out center tags;`;
}

/**
 * Query: eerst de plaats (stad/dorp) in Nederland zoeken, dan de plekken
 * binnen 5 km daaromheen. Alles in één verzoek, zodat we de server ontzien.
 */
export function buildCityQuery(city: string, filter: PlaceFilter): string {
  const name = escapeForRegex(city.trim());
  const parts = selectorsFor(filter)
    .map((s) => `nwr${s}(around.plaats:${SEARCH_RADIUS});`)
    .join('');
  return (
    '[out:json][timeout:25];' +
    `node["place"~"^(city|town|village)$"]["name"~"^${name}$",i](${NETHERLANDS_BBOX})->.plaats;` +
    `(${parts});out center tags;` +
    '.plaats out 1;'
  );
}

// ---------- Antwoord verwerken ----------

export interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements: OverpassElement[];
}

export function typeFromTags(tags: Record<string, string> = {}): PlaceType {
  if (tags.leisure === 'playground') return 'speeltuin';
  if (tags.leisure === 'park') return 'park';
  return 'natuurgebied';
}

/** Zet één OpenStreetMap-element om naar ons Place-model. */
export function toPlace(el: OverpassElement, center: Coordinates, city?: string): Place | null {
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (lat === undefined || lon === undefined) return null;

  const tags = el.tags ?? {};
  const type = typeFromTags(tags);
  const street = tags['addr:street'];
  const place = tags['addr:city'] ?? city;
  const fallbackName = type === 'speeltuin' ? `Speeltuin${street ? ` ${street}` : ''}` : 'Naamloze plek';

  return {
    id: `osm-${el.type}-${el.id}`,
    name: tags.name ?? fallbackName,
    type,
    address: [street, place].filter(Boolean).join(', '),
    lat,
    lon,
    distance: distanceInMeters(center, { lat, lon }),
    description: tags.description,
  };
}

/** Sorteren op afstand, dubbele namen weghalen (een park bestaat soms uit meerdere delen). */
export function cleanUp(places: Place[]): Place[] {
  const seen = new Set<string>();
  return places
    .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0))
    .filter((p) => {
      // Speeltuinen hebben vaak geen (unieke) naam: die nooit samenvoegen.
      const key = p.type === 'speeltuin' ? p.id : `${p.type}:${p.name.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, MAX_RESULTS);
}

/** Verstuurt een query; bij drukte of time-out één keer de reserveserver proberen. */
async function runQuery(query: string): Promise<OverpassElement[]> {
  let lastError: AppError | undefined;
  for (const server of SERVERS) {
    try {
      const data = await fetchJson<OverpassResponse>(
        server,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'BuitenWijzer/1.0 (schoolproject Stichting BuitenSamen)',
          },
          body: `data=${encodeURIComponent(query)}`,
        },
        TIMEOUT_MS,
      );
      return data.elements ?? [];
    } catch (error) {
      lastError = toAppError(error);
      // Alleen bij drukte of traagheid heeft een andere server zin.
      if (lastError.kind !== 'busy' && lastError.kind !== 'timeout') throw lastError;
    }
  }
  throw lastError ?? new AppError('server');
}

export const overpassSource: PlaceSource = {
  id: 'overpass',
  label: 'OpenStreetMap (Overpass API)',
  attribution: '© OpenStreetMap-bijdragers',

  async searchNearby(center, filter) {
    const elements = await runQuery(buildNearbyQuery(center, filter));
    return cleanUp(elements.map((el) => toPlace(el, center)).filter((p): p is Place => p !== null));
  },

  async searchCity(city, filter) {
    const elements = await runQuery(buildCityQuery(city, filter));
    const cityNode = elements.find((el) => el.tags?.place);
    if (!cityNode || cityNode.lat === undefined || cityNode.lon === undefined) {
      throw new AppError('not-found');
    }
    const center = { lat: cityNode.lat, lon: cityNode.lon };
    const cityName = cityNode.tags?.name ?? city;
    return cleanUp(
      elements
        .filter((el) => el !== cityNode)
        .map((el) => toPlace(el, center, cityName))
        .filter((p): p is Place => p !== null),
    );
  },
};
