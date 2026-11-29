import { describe, expect, it } from '@jest/globals';

import { searchPlaces, toPlace, typeFromCategories } from '@/services/places';

describe('typeFromCategories', () => {
  it('herkent een speeltuin', () => {
    expect(typeFromCategories(['leisure', 'leisure.playground'])).toBe('speeltuin');
  });

  it('herkent een natuurgebied', () => {
    expect(typeFromCategories(['natural', 'natural.forest'])).toBe('natuurgebied');
    expect(typeFromCategories(['leisure.park', 'leisure.park.nature_reserve'])).toBe('natuurgebied');
  });

  it('valt terug op park', () => {
    expect(typeFromCategories(['leisure', 'leisure.park'])).toBe('park');
    expect(typeFromCategories()).toBe('park');
  });
});

describe('toPlace (JSON van Geoapify omzetten)', () => {
  it('neemt naam, adres, afstand en omschrijving over', () => {
    const place = toPlace({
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

    expect(place).toEqual({
      id: 'abc',
      name: 'Wilhelminapark',
      type: 'park',
      address: 'Wilhelminapark, Utrecht',
      lat: 52.08,
      lon: 5.13,
      distance: 800,
      description: 'Mooi park',
    });
  });

  it('bedenkt een naam voor een speeltuin zonder naam', () => {
    const place = toPlace({
      place_id: 'x',
      categories: ['leisure.playground'],
      street: 'Kerkstraat',
      lat: 0,
      lon: 0,
    });
    expect(place.name).toBe('Speeltuin Kerkstraat');
    expect(place.description).toBeUndefined();
  });
});

describe('searchPlaces in demo-modus', () => {
  const utrecht = { lat: 52.0907, lon: 5.1214 };

  it('filtert op type', async () => {
    const places = await searchPlaces(utrecht, 'speeltuin');
    expect(places.length).toBeGreaterThan(0);
    expect(places.every((p) => p.type === 'speeltuin')).toBe(true);
  });

  it('sorteert op afstand, dichtstbijzijnde eerst', async () => {
    const places = await searchPlaces(utrecht, 'alles');
    const distances = places.map((p) => p.distance ?? 0);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
  });
});
