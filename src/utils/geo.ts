export interface Coordinates {
  lat: number;
  lon: number;
}

/** Afstand tussen twee punten in meters (haversine-formule). */
export function distanceInMeters(a: Coordinates, b: Coordinates): number {
  const earthRadius = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * earthRadius * Math.asin(Math.sqrt(h));
}

/** Maakt van meters een leesbare tekst, bijvoorbeeld "800 m" of "3,4 km". */
export function formatDistance(meters?: number): string | undefined {
  if (meters === undefined) return undefined;
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`;
  return `${(meters / 1000).toFixed(1).replace('.', ',')} km`;
}
