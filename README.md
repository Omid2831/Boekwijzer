# BuitenWijzer

Mobiele app voor **Stichting BuitenSamen**. Met BuitenWijzer vinden buurtbewoners makkelijk een park, speeltuin of natuurgebied, zien ze welke activiteiten de stichting organiseert en bewaren ze leuke plekken voor later, zonder account.

Gemaakt door **Omid Mehrabi** (studentnummer 340306, klas A) voor de examenoefening *Mobile Application Development*, stap 2: ontwikkeling van de applicatie. De app is gebouwd volgens het plan en ontwerp uit stap 1 (inventarisatie en ontwerp).

| Zoeken | Resultaten | Detail | Activiteiten | Bewaard |
|---|---|---|---|---|
| ![Zoeken](docs/screenshots/01-zoeken.png) | ![Resultaten](docs/screenshots/03-resultaten.png) | ![Detail](docs/screenshots/04-detail.png) | ![Activiteiten](docs/screenshots/06-activiteiten.png) | ![Bewaard](docs/screenshots/07-bewaard.png) |

> De schermafbeeldingen zijn gemaakt van de app in demo-modus.

---

## Inhoud

1. [Functies](#functies)
2. [Gebruikte techniek](#gebruikte-techniek)
3. [Installeren en starten](#installeren-en-starten)
4. [API-sleutel (Geoapify)](#api-sleutel-geoapify)
5. [Projectstructuur](#projectstructuur)
6. [Hoe werkt het?](#hoe-werkt-het)
7. [Privacy en toestemmingen](#privacy-en-toestemmingen)
8. [Testen](#testen)
9. [Wat zit (nog) niet in versie 1](#wat-zit-nog-niet-in-versie-1)
10. [Commit-afspraken](#commit-afspraken)

---

## Functies

De ID's verwijzen naar de eisen uit het document *Stap 1 – Inventarisatie en ontwerp*.

| ID | Eis | Waar in de app |
|---|---|---|
| F1 | Zoeken op plaatsnaam | Tab **Zoeken** → zoekveld + knop *Zoeken* |
| F2 | Filteren op park, speeltuin of natuurgebied | Filterknoppen op **Zoeken** |
| F3 | Naam, type, ligging en korte omschrijving van een plek | **Resultaten** en **Detail** |
| F4 | Plekken in de buurt via de locatie van de telefoon | Knop *Zoek in mijn buurt* |
| F5 | App blijft bruikbaar zonder locatietoestemming | Melding *Geen locatie? Geen probleem.* |
| F6 | Gegevens ophalen via een REST/JSON-API | `src/services/places.ts` (Geoapify) |
| F7 | Komende activiteiten: wat, waar en wanneer | Tab **Activiteiten** |
| F8 | Plekken bewaren zonder account, ook na herstart | Knop *Bewaar deze plek* (AsyncStorage) |
| F9 | Bewaarde plekken bekijken en verwijderen | Tab **Bewaard** + detailscherm |
| F10 | Plek openen in een kaarten-app (*Could*) | Knop *Open in kaarten-app* |
| NF1 | Werkt op recente Android-telefoons | Expo SDK 58 / React Native 0.88 |
| NF2 | Later ook op iPhone | Eén codebase met React Native |
| NF3 | Overzichtelijk, leesbare tekst, herkenbare knoppen | Tekst ≥ 16, knoppen ≥ 48 dp met icoon + tekst |
| NF4 | Duidelijke melding als ophalen mislukt | Foutmelding + *Opnieuw proberen* |
| NF5 | Bruikbaar als de telefoon gedraaid wordt | Liggende weergave op het detailscherm |
| NF6 | Alleen nodige toestemmingen, privacy | Alleen locatie *bij benadering*, eerst uitleg |
| NF7 | Laadindicator tijdens ophalen | Spinner met tekst |

**Toestanden:** elk scherm dat gegevens ophaalt heeft een laad-, fout- en leegtoestand.

| Laden | Fout | Liggend |
|---|---|---|
| ![Laden](docs/screenshots/02-laden.png) | ![Fout](docs/screenshots/05-fout.png) | ![Liggend](docs/screenshots/08-liggend.png) |

---

## Gebruikte techniek

| Onderdeel | Keuze | Waarom |
|---|---|---|
| Type app | Cross-platform met **React Native** + **Expo** (SDK 58) | Eén codebase voor Android nu en iPhone later (NF1, NF2) |
| Taal | **TypeScript** | Fouten in API-gegevens zie je al tijdens het typen |
| Navigatie | **Expo Router** (gebouwd op React Navigation) | Schermen zijn gewoon bestanden in `src/app/` |
| Locatie | **expo-location** | Locatie bij benadering opvragen (F4) |
| Opslag | **AsyncStorage** | Bewaren op de telefoon, geen account nodig (F8) |
| API | **Geoapify Places + Geocoding API** via `fetch` | Openbare REST/JSON-API met parken, speeltuinen en natuur (F6) |
| Iconen | **@expo/vector-icons** (Ionicons) | Herkenbare iconen bij elke knop (NF3) |
| Kwaliteit | **ESLint**, **TypeScript**, **Jest** | `npm run lint`, `npm run typecheck`, `npm test` |

---

## Installeren en starten

**Nodig:** [Node.js](https://nodejs.org) **24 LTS** (Expo SDK 58 ondersteunt Node 22.13+, 24.3+ en 26+; oneven versies zoals Node 25 niet) en de app **Expo Go** op je Android-telefoon (Play Store). Voor de emulator: Android Studio.

```bash
# 1. Afhankelijkheden installeren
npm install

# 2. (Optioneel) API-sleutel instellen, zie hieronder
copy .env.example .env      # Windows
# cp .env.example .env      # macOS / Linux

# 3. App starten
npx expo start
```

Scan daarna de QR-code met **Expo Go** op je telefoon, of druk op `a` om de Android-emulator te openen.

> Telefoon en computer moeten op hetzelfde wifi-netwerk zitten. Lukt dat niet, gebruik dan `npx expo start --tunnel`.

---

## API-sleutel (Geoapify)

De app haalt echte locaties op bij [Geoapify](https://www.geoapify.com/). Daarvoor is een gratis API-sleutel nodig.

1. Maak een gratis account op <https://myprojects.geoapify.com> en maak een project aan.
2. Kopieer de API-sleutel.
3. Zet hem in `.env`:
   ```
   EXPO_PUBLIC_GEOAPIFY_KEY=jouw-sleutel
   ```
4. Start de app opnieuw met `npx expo start --clear`.

**Zonder sleutel draait de app in demo-modus.** Je ziet dan een melding bovenaan het zoekscherm en de app gebruikt testgegevens uit `src/data/places.json` (plekken in Utrecht). Zo kan de app altijd getest worden, ook zonder account of internet.

> `.env` staat in `.gitignore`, dus de sleutel komt nooit op GitHub. Let op: een sleutel in een mobiele app is niet echt geheim. Stel bij Geoapify daarom een limiet in.

### Activiteiten

De stichting heeft nog geen digitaal systeem voor activiteiten. Daarom staan er testgegevens in `src/data/activities.json`. Wil je ze via een mock-API ophalen, zet dan een URL naar een JSON-bestand in `.env`:

```
EXPO_PUBLIC_ACTIVITIES_URL=https://raw.githubusercontent.com/<gebruiker>/<repo>/main/src/data/activities.json
```

---

## Projectstructuur

```
src/
├── app/                      # Schermen (Expo Router: elk bestand is een scherm)
│   ├── _layout.tsx           # Hoofd-stack + SavedPlacesProvider
│   ├── (tabs)/
│   │   ├── _layout.tsx       # Menubalk onderin: Zoeken | Activiteiten | Bewaard
│   │   ├── index.tsx         # Zoekscherm (F1, F2, F4, F5)
│   │   ├── activiteiten.tsx  # Activiteiten (F7)
│   │   └── bewaard.tsx       # Bewaarde plekken (F8, F9)
│   ├── resultaten.tsx        # Resultatenlijst met laden/fout/leeg (NF4, NF7)
│   └── locatie/[id].tsx      # Detail van een plek (F3, F8, F10, NF5)
├── components/               # Herbruikbare onderdelen (knop, kaart, filter, meldingen)
├── constants/theme.ts        # Kleuren, lettergroottes en maten
├── context/                  # SavedPlacesContext (AsyncStorage)
├── data/                     # JSON-testgegevens (activiteiten, demo-plekken)
├── services/                 # API-aanroepen en foutafhandeling
├── types/                    # TypeScript-types (Place, Activity)
├── utils/                    # Hulpfuncties (afstand, datum)
└── __tests__/                # Unit tests (Jest)
docs/
├── screenshots/              # Schermafbeeldingen voor deze README
└── testrapport.md            # Handmatige tests per eis
```

---

## Hoe werkt het?

```
Zoekscherm ──(plaatsnaam)──► Geocoding API ──► coördinaten ─┐
     │                                                      ├─► Places API ──► Resultaten ──► Detail
     └──(Zoek in mijn buurt)──► expo-location ──────────────┘                                │
                                                                                Bewaar ──► AsyncStorage ──► Bewaard
```

1. **Zoeken op plaats:** de plaatsnaam wordt met de Geocoding API omgezet naar coördinaten. Daarna haalt de Places API alle plekken binnen **5 km** op.
2. **In mijn buurt:** de app legt eerst uit waarom locatie nodig is. Pas daarna vraagt Android om toestemming. Met toestemming wordt de locatie bij benadering opgevraagd en direct gebruikt. Zonder toestemming verschijnt een melding en kan de gebruiker gewoon een plaatsnaam typen.
3. **API-gegevens verwerken:** het GeoJSON-antwoord wordt in `toPlace()` omgezet naar een eigen `Place`-object. Speeltuinen zonder naam krijgen een naam op basis van de straat. Heeft een plek geen omschrijving, dan toont de app *Geen omschrijving beschikbaar*.
4. **Fouten:** elke request stopt na 10 seconden. Fouten worden vertaald naar vier soorten (`offline`, `timeout`, `not-found`, `server`), elk met een eigen begrijpelijke melding en een knop *Opnieuw proberen*.
5. **Bewaren:** bewaarde plekken worden als JSON in AsyncStorage gezet. Ze blijven staan na het afsluiten van de app en werken ook zonder internet.

---

## Privacy en toestemmingen

| Toestemming | Waarom | Hoe |
|---|---|---|
| Locatie (bij benadering) | *Zoek in mijn buurt* | Alleen gevraagd na een tik op de knop, met uitleg. Wordt niet opgeslagen of gedeeld. `ACCESS_FINE_LOCATION` is geblokkeerd in `app.json`. |
| Internet | Locaties ophalen | Geen pop-up voor de gebruiker. |
| ~~Camera~~ | Niet in versie 1 | Zie het advies in stap 1 (§ 3.2). |

- Geen account, geen inlog, geen online database.
- Bewaarde plekken staan alleen op de telefoon zelf.

---

## Testen

```bash
npm run typecheck   # TypeScript-controle
npm run lint        # ESLint
npm test            # 16 unit tests (Jest)
```

De unit tests controleren onder andere:
- het omzetten van API-JSON naar `Place`, ook zonder naam of omschrijving
- het bepalen van het type (park / speeltuin / natuurgebied)
- filteren en sorteren op afstand
- alleen komende activiteiten tonen
- de juiste foutmelding bij geen internet of een te trage verbinding

De handmatige tests per eis staan in [docs/testrapport.md](docs/testrapport.md).

---

## Wat zit (nog) niet in versie 1

| Niet in versie 1 | Reden |
|---|---|
| Foto's maken (camera) | Advies uit stap 1: uitstellen vanwege privacy, extra toestemmingen en de korte ontwikkeltijd |
| iPhone-versie uitbrengen | Code is er klaar voor; eerst Android goed laten werken |
| Accounts / online opslag | Geen budget en niet nodig |
| Eigen navigatie of route | Opdrachtgever wil geen navigatiesysteem; de kaarten-app wordt gebruikt |
| Plekken publiceren / sociaal netwerk | Buiten scope volgens de opdrachtgever |
| Echte koppeling met activiteitenbeheer | Er is nog geen systeem; JSON-testdata wordt gebruikt |

---

## Commit-afspraken

Commits zijn per onderdeel gemaakt en volgen [Conventional Commits](https://www.conventionalcommits.org/):

| Prefix | Betekenis |
|---|---|
| `feat(...)` | Nieuwe functie, met het onderdeel tussen haakjes (bv. `feat(zoeken)`) |
| `fix(...)` | Foutoplossing |
| `refactor` | Code verbeterd zonder dat de werking verandert |
| `test` | Tests toegevoegd of aangepast |
| `docs` | Documentatie |
| `chore` | Projectinstellingen, afhankelijkheden en tooling |

---

*BuitenWijzer – Stichting BuitenSamen · Omid Mehrabi · 2026*
