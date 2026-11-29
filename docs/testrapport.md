# Testrapport BuitenWijzer – versie 1

**Student:** Omid Mehrabi (340306, klas A)
**Testomgeving:** Expo Go op een Android-telefoon (Android 10 of nieuwer) en de Android-emulator.

> Vul bij elke test het resultaat in nadat je hem zelf op je telefoon hebt uitgevoerd:
> ✅ = geslaagd, ❌ = niet geslaagd (met toelichting).

## Automatische tests

| Controle | Commando | Resultaat |
|---|---|---|
| TypeScript | `npm run typecheck` | ✅ geen fouten |
| ESLint | `npm run lint` | ✅ geen fouten |
| Unit tests | `npm test` | ✅ 28 van 28 geslaagd |

## Handmatige tests per eis

| Nr. | Eis | Stappen | Verwacht resultaat | Resultaat |
|---|---|---|---|---|
| T1 | F1 | Typ *Utrecht* en tik op *Zoeken* | Lijst met plekken bij Utrecht, dichtstbijzijnde bovenaan | |
| T2 | F2 | Kies *Speeltuin* en zoek opnieuw | Alleen speeltuinen in de lijst | |
| T3 | F3 | Tik op een plek in de lijst | Naam, type, adres, afstand en omschrijving (of *Geen omschrijving beschikbaar*) | |
| T4 | F4 | Tik op *Zoek in mijn buurt* → *Toestaan* → Android-toestemming geven | Plekken rond je huidige locatie | |
| T5 | F5 | Tik op *Zoek in mijn buurt* → *Liever niet* | Melding *Geen locatie? Geen probleem.*; zoeken op plaats werkt nog | |
| T6 | F5 | Weiger de Android-toestemming | Zelfde melding; app crasht niet | |
| T7 | F5 | Zet locatie uit in Android en tik op *Zoek in mijn buurt* | Melding *Je locatie is nu niet beschikbaar* | |
| T8 | F6 | `EXPO_PUBLIC_DATA_SOURCE=geoapify` + geldige sleutel in `.env` | Geen testgegevens-melding; echte plekken; onder de lijst *Powered by Geoapify* | |
| T8b | F6 | `EXPO_PUBLIC_DATA_SOURCE=overpass` in `.env` | Echte plekken uit OpenStreetMap; onder de lijst *© OpenStreetMap-bijdragers* | |
| T8c | F6 | `EXPO_PUBLIC_DATA_SOURCE=lokaal`, zoek *Utrecht* | Melding *Testgegevens*; o.a. Park Oog in Al en Griftpark uit locaties.json | |
| T8d | NF4 | Overpass terwijl de server druk is | Melding *De gegevensbron is even druk* + *Opnieuw proberen* | |
| T9 | F7 | Open de tab *Activiteiten* | Alleen komende activiteiten uit activiteiten.json, met datum, tijd en plek (o.a. *Samen wandelen* op 10 april) | |
| T10 | F8 | Bewaar een plek, sluit de app helemaal af en open hem opnieuw | Plek staat nog in *Bewaard* | |
| T11 | F9 | Open een bewaarde plek → *Verwijder uit bewaard* | Plek verdwijnt uit *Bewaard*; lege toestand als de lijst leeg is | |
| T12 | F10 | Tik op *Open in kaarten-app* | Google Maps opent op de juiste plek | |
| T13 | NF4 | Zet vliegtuigmodus aan (met API-sleutel) en zoek | Melding *Geen internetverbinding* + *Opnieuw proberen* | |
| T14 | NF4 | Typ een plaats die niet bestaat (bv. *Xyzabc*) | Melding *Plaats niet gevonden* | |
| T15 | NF4 | Vliegtuigmodus uit → tik op *Opnieuw proberen* | Resultaten worden alsnog geladen | |
| T16 | NF5 | Draai de telefoon op het zoekscherm met een ingevulde plaatsnaam | Tekst en filter blijven staan | |
| T17 | NF5 | Draai de telefoon op het detailscherm | Afbeelding links, tekst rechts; niets valt weg | |
| T18 | NF5 | Draai de telefoon op de resultatenlijst | Lijst blijft staan, niet opnieuw laden | |
| T19 | NF6 | Kijk bij Android-instellingen → Apps → BuitenWijzer → Toestemmingen | Alleen *Locatie* (bij benadering); geen camera | |
| T20 | NF7 | Zoek een plaats | Spinner met *Plekken worden opgehaald...* tijdens het laden | |
| T21 | NF3 | Zet de lettergrootte van Android op groot | Teksten blijven leesbaar, knoppen bruikbaar | |

## Bekende beperkingen

- Met de lokale testgegevens werken alleen de plaatsen uit locaties.json (Utrecht, Amsterdam, Amstelveen); andere plaatsen geven *Plaats niet gevonden*.
- De publieke Overpass-server is soms overbelast. Tijdens het bouwen (29 november 2026) gaf hij meerdere keren een time-out. Gebruik voor een demo daarom Geoapify of de lokale gegevens.
- Bij Overpass hebben veel speeltuinen in OpenStreetMap geen naam of adres; ze heten dan *Speeltuin*.
- Bewaarde plekken zijn weg als de app wordt verwijderd of als je een nieuwe telefoon neemt (geen account; bewuste keuze).
- Geoapify en Overpass hebben niet bij elke plek een omschrijving; dan staat er *Geen omschrijving beschikbaar*.
