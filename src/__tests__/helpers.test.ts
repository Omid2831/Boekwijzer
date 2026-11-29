import { describe, expect, it } from '@jest/globals';

import { filterUpcoming } from '@/services/activities';
import { AppError, toAppError } from '@/services/errors';
import { Activity } from '@/types/activity';
import { formatActivityDate } from '@/utils/date';
import { distanceInMeters, formatDistance } from '@/utils/geo';

describe('formatDistance', () => {
  it('toont meters onder de 1 km', () => {
    expect(formatDistance(784)).toBe('780 m');
  });

  it('toont kilometers met een komma', () => {
    expect(formatDistance(3420)).toBe('3,4 km');
  });

  it('geeft niets terug als de afstand onbekend is', () => {
    expect(formatDistance(undefined)).toBeUndefined();
  });
});

describe('distanceInMeters', () => {
  it('rekent de afstand Utrecht – Amsterdam ongeveer goed uit', () => {
    const km = distanceInMeters({ lat: 52.0907, lon: 5.1214 }, { lat: 52.3676, lon: 4.9041 }) / 1000;
    expect(km).toBeGreaterThan(33);
    expect(km).toBeLessThan(36);
  });
});

describe('filterUpcoming', () => {
  const activities: Activity[] = [
    { id: 'b', title: 'Later', start: '2026-12-20T10:00:00+01:00', location: 'Park' },
    { id: 'old', title: 'Geweest', start: '2026-10-01T10:00:00+02:00', location: 'Park' },
    { id: 'a', title: 'Eerst', start: '2026-12-06T10:00:00+01:00', location: 'Bos' },
  ];

  it('laat alleen komende activiteiten zien, eerstvolgende bovenaan', () => {
    const result = filterUpcoming(activities, new Date('2026-11-29T12:00:00+01:00'));
    expect(result.map((a) => a.id)).toEqual(['a', 'b']);
  });
});

describe('formatActivityDate', () => {
  it('maakt een Nederlandse datum en tijd', () => {
    const date = formatActivityDate(new Date(2026, 11, 6, 10, 0).toISOString());
    expect(date).toEqual({ day: '6', month: 'dec', weekday: 'zondag', time: '10:00' });
  });
});

describe('toAppError', () => {
  it('ziet een netwerkfout als "geen internet"', () => {
    expect(toAppError(new TypeError('Network request failed')).kind).toBe('offline');
  });

  it('ziet een afgebroken request als "te langzaam"', () => {
    const abort = new Error('aborted');
    abort.name = 'AbortError';
    expect(toAppError(abort).kind).toBe('timeout');
  });

  it('laat een bestaande AppError ongewijzigd', () => {
    expect(toAppError(new AppError('not-found')).kind).toBe('not-found');
  });
});
