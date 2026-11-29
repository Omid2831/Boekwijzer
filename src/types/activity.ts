/** Een activiteit van Stichting BuitenSamen (F7). */
export interface Activity {
  id: string;
  title: string;
  /** Begintijd in ISO-formaat, bijvoorbeeld "2026-12-06T10:00:00+01:00". */
  start: string;
  /** Waar de activiteit is. */
  location: string;
  /** Precieze verzamelplek (optioneel). */
  meetingPoint?: string;
  description?: string;
}
