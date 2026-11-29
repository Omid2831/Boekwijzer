/**
 * Soorten fouten die de gebruiker te zien kan krijgen (NF4).
 * Elke soort heeft een eigen, begrijpelijke melding.
 */
export type ErrorKind = 'offline' | 'timeout' | 'not-found' | 'busy' | 'server';

export class AppError extends Error {
  kind: ErrorKind;

  constructor(kind: ErrorKind, message?: string) {
    super(message ?? kind);
    this.kind = kind;
  }
}

/** Tekst voor de foutmelding op het scherm. */
export const errorMessages: Record<ErrorKind, { title: string; text: string }> = {
  offline: {
    title: 'Geen internetverbinding',
    text: 'Controleer je wifi of mobiele data en probeer het opnieuw.',
  },
  timeout: {
    title: 'Het duurt te lang',
    text: 'De gegevens konden niet op tijd worden opgehaald. Probeer het opnieuw.',
  },
  'not-found': {
    title: 'Plaats niet gevonden',
    text: 'Controleer de spelling van de plaatsnaam en probeer het opnieuw.',
  },
  busy: {
    title: 'De gegevensbron is even druk',
    text: 'Te veel mensen vragen tegelijk gegevens op. Probeer het over een minuut opnieuw.',
  },
  server: {
    title: 'Er ging iets mis',
    text: 'De gegevens zijn tijdelijk niet beschikbaar. Probeer het later opnieuw.',
  },
};

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof Error && error.name === 'AbortError') return new AppError('timeout');
  // fetch gooit een TypeError als er geen netwerk is.
  if (error instanceof TypeError) return new AppError('offline');
  return new AppError('server');
}

/**
 * fetch met een tijdslimiet, zodat de gebruiker niet eindeloos hoeft te wachten.
 * Geeft het JSON-antwoord terug, of gooit een AppError met de soort fout.
 */
export async function fetchJson<T>(url: string, init: RequestInit = {}, timeoutMs = 10000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    if (response.status === 429 || response.status === 502 || response.status === 503 || response.status === 504) {
      // Server is overbelast of er zijn te veel verzoeken gedaan (gebruikslimiet).
      throw new AppError('busy', `HTTP ${response.status}`);
    }
    if (!response.ok) {
      throw new AppError('server', `HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } catch (error) {
    throw toAppError(error);
  } finally {
    clearTimeout(timer);
  }
}
