import { describe, expect, it } from '@jest/globals';

import { toPlace as geoapifyToPlace, typeFromCategories } from '@/services/bronnen/geoapify';
import { lokaalSource, toPlace as lokaalToPlace } from '@/services/bronnen/lokaal';
import {
  buildCityQuery,
  buildNearbyQuery,
  cleanUp,
  toPlace as overpassToPlace,
  typeFromTags,
} from '@/services/bronnen/overpass';
import { chooseSource } from '@/services/places';
import { AppError } from '@/services/errors';

const utrecht = { lat: 52.0907, lon: 5.1214 };

describe('databron kiezen', () => {
  it('kiest Geoapify als er een sleutel is en niets is ingesteld', () => {
    expect(chooseSource(undefined, true).id).toBe('geoapify');
  });

  it('valt zonder sleutel terug op de lokale testgegevens', () => {
    expect(chooseSource(undefined, false).id).toBe('lokaal');
    expect(chooseSource('geoapify', false).id).toBe('lokaal');
  });

  it('volgt de instelling in .env', () => {
    expect(chooseSource('lokaal', true).id).toBe('lokaal');
    expect(chooseSource('Overpass', false).id).toBe('overpass');
  });
});

describe('Geoapify: JSON omzetten', () => {
  it('herkent het type aan de categorieën', () => {
    expect(typeFromCategories(['leisure.playground'])).toBe('speeltuin');
    expect(typeFromCategories(['natural', 'natural.forest'])).toBe('natuurgebied');
    expect(typeFromCategories(['leisure.park'])).toBe('park');
  });

  it('neemt naam, adres, afstand en omschrijving over', () => {
    const place = geoapifyToPlace({
      place_id: 'abc',
      name: 'Wilhelminapark',
      categories: ['leisure.park'],
      street: 'Wilhelminapark',
      city: 'Utrecht',
      lat: 52.08,
      lon: 5.13,
      distance: 800,
      datasource: { raw: { description: 'Mooi park' } },
    });
    expect(place).toMatchObject({
      id: 'geoapify-abc',
      name: 'Wilhelminapark',
      type: 'park',
      address: 'Wilhelminapark, Utrecht',
      distance: 800,
      description: 'Mooi park',
    });
  });

  it('bedenkt een naam voor een speeltuin zonder naam', () => {
    const place = geoapifyToPlace({ place_id: 'x', categories: ['leisure.playground'], street: 'Kerkstraat', lat: 0, lon: 0 });
    expect(place.name).toBe('Speeltuin Kerkstraat');
  });
});

describe('Overpass: query opbouwen', () => {
  it('zoekt rond een punt binnen 5 km', () => {
    const query = buildNearbyQuery(utrecht, 'park');
    expect(query).toContain('[out:json]');
    expect(query).toContain('nwr["leisure"="park"]["name"]');
    expect(query).toContain('(around:5000,52.0907,5.1214)');
    expect(query).toContain('out center tags;');
  });

  it('zoekt eerst de plaats in Nederland, hoofdletters maken niet uit', () => {
    const query = buildCityQuery('utrecht', 'speeltuin');
    expect(query).toContain('["name"~"^utrecht$",i](50.7,3.3,53.6,7.3)');
    expect(query).toContain('nwr["leisure"="playground"]');
    expect(query).toContain('(around.plaats:5000)');
  });

  it('laat geen privé-plekken zien', () => {
    expect(buildNearbyQuery(utrecht, 'speeltuin')).toContain('["access"!~"^(private|no)$"]');
  });

  it('maakt speciale tekens in de plaatsnaam onschadelijk', () => {
    const query = buildCityQuery('Den "Haag" (test)', 'alles');
    expect(query).toContain('^Den Haag \\(test\\)$');
  });
});

describe('Overpass: antwoord verwerken', () => {
  it('gebruikt het middelpunt van een park (way) en rekent de afstand uit', () => {
    const place = overpassToPlace(
      { type: 'way', id: 1, center: { lat: 52.0868, lon: 5.1386 }, tags: { leisure: 'park', name: 'Wilhelminapark' } },
      utrecht,
      'Utrecht',
    );
    expect(place).toMatchObject({ id: 'osm-way-1', name: 'Wilhelminapark', type: 'park', address: 'Utrecht' });
    expect(place?.distance).toBeGreaterThan(1000);
  });

  it('geeft een speeltuin zonder naam een naam', () => {
    const place = overpassToPlace({ type: 'node', id: 2, lat: 52.1, lon: 5.1, tags: { leisure: 'playground' } }, utrecht);
    expect(place?.name).toBe('Speeltuin');
    expect(typeFromTags({ natural: 'wood' })).toBe('natuurgebied');
  });

  it('sorteert op afstand en haalt dubbele parken weg', () => {
    const base = { type: 'park' as const, address: '', lat: 0, lon: 0 };
    const result = cleanUp([
      { ...base, id: 'a', name: 'Griftpark', distance: 900 },
      { ...base, id: 'b', name: 'Griftpark', distance: 950 },
      { ...base, id: 'c', name: 'Wilhelminapark', distance: 300 },
    ]);
    expect(result.map((p) => p.id)).toEqual(['c', 'a']);
  });
});

describe('Lokaal JSON-bestand (locaties.json)', () => {
  it('zet het formaat uit de opdracht om naar een Place', () => {
    const place = lokaalToPlace({
      id: 1,
      naam: 'Park Oog in Al',
      categorie: 'Park',
      plaats: 'Utrecht',
      omschrijving: 'Een groen park waar bezoekers kunnen wandelen en ontspannen.',
      latitude: 52.0875,
      longitude: 5.0872,
    });
    expect(place).toEqual({
      id: 'lokaal-1',
      name: 'Park Oog in Al',
      type: 'park',
      address: 'Utrecht',
      lat: 52.0875,
      lon: 5.0872,
      description: 'Een groen park waar bezoekers kunnen wandelen en ontspannen.',
    });
  });

  it('zoekt op plaats en filtert op type', async () => {
    const places = await lokaalSource.searchCity('utrecht', 'speeltuin');
    expect(places.length).toBeGreaterThan(0);
    expect(places.every((p) => p.type === 'speeltuin')).toBe(true);
  });

  it('geeft "niet gevonden" bij een onbekende plaats', async () => {
    await expect(lokaalSource.searchCity('Xyzabc', 'alles')).rejects.toBeInstanceOf(AppError);
  });

  it('toont in de buurt alleen plekken binnen 5 km, dichtstbij eerst', async () => {
    const places = await lokaalSource.searchNearby(utrecht, 'alles');
    const distances = places.map((p) => p.distance ?? 0);
    expect(distances.every((d) => d <= 5000)).toBe(true);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
    expect(places.some((p) => p.name === 'Vondelpark')).toBe(false);
  });
});
