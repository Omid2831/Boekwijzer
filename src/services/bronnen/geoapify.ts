import { Place, PlaceFilter, PlaceType } from '@/types/place';
import { Coordinates } from '@/utils/geo';

import { AppError, fetchJson } from '../errors';
import { MAX_RESULTS, PlaceSource, SEARCH_RADIUS } from './types';

/**
 * Databron 1: Geoapify Places API (echte locaties, gratis API-sleutel nodig).
 * https://apidocs.geoapify.com/docs/places/
 */

const API_KEY = process.env.EXPO_PUBLIC_GEOAPIFY_KEY ?? '';
const BASE_URL = 'https://api.geoapify.com';

export const hasGeoapifyKey = API_KEY.length > 0;

/** Welke Geoapify-categorieën bij welk type horen. */
const categoriesPerType: Record<PlaceType, string[]> = {
  park: ['leisure.park'],
  speeltuin: ['leisure.playground'],
  natuurgebied: ['natural', 'national_park', 'leisure.park.nature_reserve'],
};

function categoriesFor(filter: PlaceFilter): string {
  if (filter === 'alles') return Object.values(categoriesPerType).flat().join(',');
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

// Alleen de velden uit het antwoord die we gebruiken.
export interface GeoapifyPlaceProperties {
  place_id: string;
  name?: string;
  categories?: string[];
  formatted?: string;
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
  results: { lat: number; lon: number }[];
}

/** Zet één Geoapify-resultaat om naar ons eigen Place-model. */
export function toPlace(p: GeoapifyPlaceProperties): Place {
  const type = typeFromCategories(p.categories);
  // Speeltuinen hebben vaak geen naam; dan maken we er zelf een.
  const fallbackName = p.street ? `Speeltuin ${p.street}` : 'Speeltuin';
  const name = p.name ?? (type === 'speeltuin' ? fallbackName : 'Naamloze plek');
  const address = [p.street, p.city].filter(Boolean).join(', ') || p.address_line2 || p.formatted || '';

  return {
    id: `geoapify-${p.place_id}`,
    name,
    type,
    address,
    lat: p.lat,
    lon: p.lon,
    distance: p.distance,
    description: p.datasource?.raw?.description,
  };
}

async function geocodeCity(city: string): Promise<Coordinates> {
  const url =
    `${BASE_URL}/v1/geocode/search?text=${encodeURIComponent(city)}` +
    `&filter=countrycode:nl&lang=nl&limit=1&format=json&apiKey=${API_KEY}`;
  const data = await fetchJson<GeoapifyGeocodeResponse>(url);
  const first = data.results?.[0];
  if (!first) throw new AppError('not-found');
  return { lat: first.lat, lon: first.lon };
}

async function searchNearby({ lat, lon }: Coordinates, filter: PlaceFilter): Promise<Place[]> {
  const url =
    `${BASE_URL}/v2/places?categories=${categoriesFor(filter)}` +
    `&filter=circle:${lon},${lat},${SEARCH_RADIUS}&bias=proximity:${lon},${lat}` +
    `&limit=${MAX_RESULTS}&lang=nl&apiKey=${API_KEY}`;
  const data = await fetchJson<GeoapifyPlacesResponse>(url);
  return (data.features ?? []).map((f) => toPlace(f.properties));
}

export const geoapifySource: PlaceSource = {
  id: 'geoapify',
  label: 'Geoapify',
  attribution: 'Powered by Geoapify · © OpenStreetMap-bijdragers',
  searchNearby,
  async searchCity(city, filter) {
    return searchNearby(await geocodeCity(city), filter);
  },
};
