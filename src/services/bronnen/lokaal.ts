import locaties from '@/data/locaties.json';
import { Place, PlaceFilter, PlaceType } from '@/types/place';
import { Coordinates, distanceInMeters } from '@/utils/geo';

import { AppError } from '../errors';
import { PlaceSource, SEARCH_RADIUS } from './types';

/**
 * Databron 3: lokaal JSON-bestand (locaties.json, formaat uit de opdracht).
 * Werkt zonder internet en zonder API-sleutel; handig om situaties te testen.
 */

/** Eén regel uit locaties.json. */
export interface LocatieJson {
  id: number;
  naam: string;
  categorie: string;
  plaats: string;
  omschrijving?: string;
  latitude: number;
  longitude: number;
}

const categorieNaarType: Record<string, PlaceType> = {
  park: 'park',
  speeltuin: 'speeltuin',
  natuurgebied: 'natuurgebied',
};

/** Zet een regel uit locaties.json om naar het Place-model van de app. */
export function toPlace(json: LocatieJson): Place {
  return {
    id: `lokaal-${json.id}`,
    name: json.naam,
    type: categorieNaarType[json.categorie.toLowerCase()] ?? 'park',
    address: json.plaats,
    lat: json.latitude,
    lon: json.longitude,
    description: json.omschrijving || undefined,
  };
}

const allPlaces = (locaties as LocatieJson[]).map(toPlace);

function matchesFilter(place: Place, filter: PlaceFilter) {
  return filter === 'alles' || place.type === filter;
}

/** Korte wachttijd, zodat ook de laadtoestand te zien en te testen is. */
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const lokaalSource: PlaceSource = {
  id: 'lokaal',
  label: 'Testgegevens (locaties.json)',
  attribution: 'Testgegevens uit locaties.json',

  async searchCity(city, filter) {
    await delay(500);
    const inCity = allPlaces.filter((p) => p.address.toLowerCase() === city.trim().toLowerCase());
    if (inCity.length === 0) throw new AppError('not-found');

    // Middelpunt van de plaats = gemiddelde van de plekken; afstanden vanaf daar.
    const center: Coordinates = {
      lat: inCity.reduce((sum, p) => sum + p.lat, 0) / inCity.length,
      lon: inCity.reduce((sum, p) => sum + p.lon, 0) / inCity.length,
    };
    return inCity
      .filter((p) => matchesFilter(p, filter))
      .map((p) => ({ ...p, distance: distanceInMeters(center, p) }))
      .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  },

  async searchNearby(center, filter) {
    await delay(500);
    return allPlaces
      .filter((p) => matchesFilter(p, filter))
      .map((p) => ({ ...p, distance: distanceInMeters(center, p) }))
      .filter((p) => p.distance <= SEARCH_RADIUS)
      .sort((a, b) => a.distance - b.distance);
  },
};
