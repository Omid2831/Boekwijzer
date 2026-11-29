/**
 * Een activiteit zoals hij in activiteiten.json staat
 * (formaat uit de opdracht "BuitenWijzer databronnen").
 */
export interface ActivityJson {
  id: number;
  titel: string;
  /** Datum als "JJJJ-MM-DD", bijvoorbeeld "2027-04-10". */
  datum: string;
  /** Tijd als "UU:MM", bijvoorbeeld "10:00". */
  tijd: string;
  locatie: string;
  omschrijving?: string;
}

/** Een activiteit zoals de app hem gebruikt (F7). */
export interface Activity {
  id: string;
  title: string;
  /** Begintijd in ISO-formaat (lokale tijd), bijvoorbeeld "2027-04-10T10:00". */
  start: string;
  location: string;
  description?: string;
}
