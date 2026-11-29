import demoPlaces from '@/data/places.json';
import { Place, PlaceFilter, PlaceType } from '@/types/place';
import { Coordinates, distanceInMeters } from '@/utils/geo';

import { AppError, fetchJson } from './errors';

/**
 * Ophalen van recreatieve locaties via de Geoapify Places API (F1, F2, F6).
 *
 * Zonder API-sleutel draait de app in demo-modus met testgegevens uit
 * src/data/places.json. Zo kan de app ook getest worden zonder account.
 */

const API_KEY = process.env.EXPO_PUBLIC_GEOAPIFY_KEY ?? '';
const BASE_URL = 'https://api.geoapify.com';

/** Zoekstraal rond een punt, in meters (aanname uit de inventarisatie: 5 km). */
export const SEARCH_RADIUS = 5000;
const MAX_RESULTS = 30;

export const isDemoMode = API_KEY.length === 0;

/** Welke Geoapify-categorieën bij welk type horen. */
const categoriesPerType: Record<PlaceType, string[]> = {
  park: ['leisure.park'],
  speeltuin: ['leisure.playground'],
  natuurgebied: ['natural', 'national_park', 'leisure.park.nature_reserve'],
};

function categoriesFor(filter: PlaceFilter): string {
  if (filter === 'alles') {
    return Object.values(categoriesPerType).flat().join(',');
  }
  return categoriesPerType[filter].join(',');
}

/** Bepaalt het type aan de hand van de categorieën uit de API. */
export function typeFromCategories(categories: string[] = []): PlaceType {
  if (categories.includes('leisure.playground')) return 'speeltuin';
  const isNature = categories.some(
    (c) => c.startsWith('natural') || c === 'national_park' || c === 'leisure.park.nature_reserve',
  );
  return isNature ? 'natuurgebied' : 'park';
}

// ---------- Geoapify-antwoorden (alleen de velden die we gebruiken) ----------

interface GeoapifyPlaceProperties {
  place_id: string;
  name?: string;
  categories?: string[];
  formatted?: string;
  address_line1?: string;
  address_line2?: string;
  street?: string;
  city?: string;
  lat: number;
  lon: number;
  distance?: number;
  datasource?: { raw?: { description?: string } };
}

interface GeoapifyPlacesResponse {
  features: { properties: GeoapifyPlaceProperties }[];
}

interface GeoapifyGeocodeResponse {
  results: { lat: number; lon: number; formatted?: string }[];
}

/** Zet één Geoapify-resultaat om naar ons eigen Place-model. */
export function toPlace(p: GeoapifyPlaceProperties): Place {
  const type = typeFromCategories(p.categories);
  // Speeltuinen hebben vaak geen naam; dan maken we er zelf een.
  const fallbackName = p.street ? `Speeltuin ${p.street}` : 'Speeltuin';
  const name = p.name ?? (type === 'speeltuin' ? fallbackName : 'Naamloze plek');
  const address =
    [p.street, p.city].filter(Boolean).join(', ') || p.address_line2 || p.formatted || '';

  return {
    id: p.place_id,
    name,
    type,
    address,
    lat: p.lat,
    lon: p.lon,
    distance: p.distance,
    description: p.datasource?.raw?.description,
  };
}

// ---------- Cache: zodat het detailscherm de plek kan terugvinden ----------

const placeCache = new Map<string, Place>();

export function getCachedPlace(id: string): Place | undefined {
  return placeCache.get(id);
}

function remember(places: Place[]): Place[] {
  places.forEach((place) => placeCache.set(place.id, place));
  return places;
}

// ---------- Publieke functies ----------

/** Zet een plaatsnaam (bijvoorbeeld "Utrecht") om naar coördinaten. */
export async function geocodeCity(query: string): Promise<Coordinates> {
  if (isDemoMode) {
    await delay(400);
    return { lat: 52.0907, lon: 5.1214 }; // demo: altijd centrum Utrecht
  }
  const url =
    `${BASE_URL}/v1/geocode/search?text=${encodeURIComponent(query)}` +
    `&filter=countrycode:nl&lang=nl&limit=1&format=json&apiKey=${API_KEY}`;
  const data = await fetchJson<GeoapifyGeocodeResponse>(url);
  const first = data.results?.[0];
  if (!first) throw new AppError('not-found');
  return { lat: first.lat, lon: first.lon };
}

/** Haalt locaties op rond een punt, gesorteerd op afstand (F1, F2, F4). */
export async function searchPlaces(center: Coordinates, filter: PlaceFilter): Promise<Place[]> {
  if (isDemoMode) {
    await delay(600);
    const places = (demoPlaces as Place[])
      .filter((p) => filter === 'alles' || p.type === filter)
      .map((p) => ({ ...p, distance: distanceInMeters(center, p) }))
      .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
    return remember(places);
  }

  const { lat, lon } = center;
  const url =
    `${BASE_URL}/v2/places?categories=${categoriesFor(filter)}` +
    `&filter=circle:${lon},${lat},${SEARCH_RADIUS}&bias=proximity:${lon},${lat}` +
    `&limit=${MAX_RESULTS}&lang=nl&apiKey=${API_KEY}`;
  const data = await fetchJson<GeoapifyPlacesResponse>(url);
  const places = (data.features ?? []).map((f) => toPlace(f.properties));
  return remember(places);
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
