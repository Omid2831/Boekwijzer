/** De drie soorten recreatieve locaties uit de casus (F2). */
export type PlaceType = 'park' | 'speeltuin' | 'natuurgebied';

/** Filterkeuze op het zoekscherm: één type of alles. */
export type PlaceFilter = PlaceType | 'alles';

/** Een recreatieve locatie zoals de app hem gebruikt (F3). */
export interface Place {
  id: string;
  name: string;
  type: PlaceType;
  /** Adres of plaats, bijvoorbeeld "Wilhelminapark, Utrecht". */
  address: string;
  lat: number;
  lon: number;
  /** Afstand in meters tot het zoekpunt, als die bekend is. */
  distance?: number;
  /** Korte omschrijving; niet elke locatie heeft er een. */
  description?: string;
}

export const placeTypeLabels: Record<PlaceType, string> = {
  park: 'Park',
  speeltuin: 'Speeltuin',
  natuurgebied: 'Natuurgebied',
};

export const filterOptions: { value: PlaceFilter; label: string }[] = [
  { value: 'alles', label: 'Alles' },
  { value: 'park', label: 'Park' },
  { value: 'speeltuin', label: 'Speeltuin' },
  { value: 'natuurgebied', label: 'Natuurgebied' },
];
