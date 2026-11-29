import { Place, PlaceFilter } from '@/types/place';
import { Coordinates } from '@/utils/geo';

/** De databronnen uit de opdracht "BuitenWijzer databronnen". */
export type DataSourceId = 'geoapify' | 'overpass' | 'lokaal';

/**
 * Elke databron werkt op dezelfde manier, zodat de schermen niet hoeven te
 * weten waar de gegevens vandaan komen. Een andere bron kiezen = één regel in .env.
 */
export interface PlaceSource {
  id: DataSourceId;
  /** Naam voor in de app, bijvoorbeeld "OpenStreetMap (Overpass API)". */
  label: string;
  /** Bronvermelding die onder de resultaten moet staan. */
  attribution: string;
  /** Plekken in of rond een plaats (F1, F2). */
  searchCity(city: string, filter: PlaceFilter): Promise<Place[]>;
  /** Plekken rond een punt, bijvoorbeeld de locatie van de gebruiker (F4). */
  searchNearby(center: Coordinates, filter: PlaceFilter): Promise<Place[]>;
}

/** Zoekstraal rond een punt, in meters (aanname uit de inventarisatie: 5 km). */
export const SEARCH_RADIUS = 5000;

/** Maximaal aantal plekken in de lijst, zodat de lijst overzichtelijk blijft. */
export const MAX_RESULTS = 40;
