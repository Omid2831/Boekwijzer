# BuitenWijzer

Mobiele app voor **Stichting BuitenSamen**. Met BuitenWijzer vinden buurtbewoners makkelijk een park, speeltuin of natuurgebied, zien ze welke activiteiten de stichting organiseert en bewaren ze leuke plekken voor later, zonder account.

Gemaakt door **Omid Mehrabi** (studentnummer 340306, klas A) voor de examenoefening *Mobile Application Development*, stap 2: ontwikkeling van de applicatie. De app is gebouwd volgens het plan en ontwerp uit stap 1 (inventarisatie en ontwerp).

| Zoeken | Resultaten | Detail | Activiteiten | Bewaard |
|---|---|---|---|---|
| ![Zoeken](docs/screenshots/01-zoeken.png) | ![Resultaten](docs/screenshots/03-resultaten.png) | ![Detail](docs/screenshots/04-detail.png) | ![Activiteiten](docs/screenshots/06-activiteiten.png) | ![Bewaard](docs/screenshots/07-bewaard.png) |

> De schermafbeeldingen zijn gemaakt met testgegevens, in de browserversie van de app.

---

## Inhoud

1. [Functies](#functies)
2. [Gebruikte techniek](#gebruikte-techniek)
3. [Installeren en starten](#installeren-en-starten)
4. [Databronnen](#databronnen)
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
| F6 | Gegevens ophalen via een REST/JSON-API | `src/services/bronnen/` (Geoapify, Overpass of locaties.json) |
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
| Databronnen | **Geoapify**, **Overpass API** en **locaties.json** via `fetch` | De drie bronnen uit de opdracht; kiezen via `.env` (F6) |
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

## Databronnen

De app kan de drie databronnen uit de opdracht *BuitenWijzer databronnen* gebruiken. Je kiest er één in `.env` met `EXPO_PUBLIC_DATA_SOURCE`:

| Waarde | Databron | Wat je krijgt | Aandachtspunt |
|---|---|---|---|
| `geoapify` | [Geoapify Places API](https://apidocs.geoapify.com/docs/places/) | Echte locaties | Gratis API-sleutel nodig |
| `overpass` | [Overpass API](https://wiki.openstreetmap.org/wiki/Overpass_API) (OpenStreetMap) | Echte locaties | Geen sleutel, maar de publieke server is soms overbelast |
| `lokaal` | `src/data/locaties.json` | Testgegevens (Utrecht, Amsterdam, Amstelveen) | Werkt ook zonder internet |

**Niets ingevuld?** Dan gebruikt de app Geoapify als er een sleutel is, en anders de lokale testgegevens. Bij testgegevens staat er een melding bovenaan het zoekscherm.

Onder de resultaten staat altijd de bron (verplicht voor OpenStreetMap-gegevens).

### Geoapify-sleutel instellen

1. Maak een gratis account op <https://myprojects.geoapify.com> en maak een project aan.
2. Kopieer de API-sleutel naar `.env`:
   ```
   EXPO_PUBLIC_DATA_SOURCE=geoapify
   EXPO_PUBLIC_GEOAPIFY_KEY=jouw-sleutel
   ```
3. Start de app opnieuw met `npx expo start --clear`.

> `.env` staat in `.gitignore`, dus de sleutel komt nooit op GitHub. Let op: een sleutel in een mobiele app is niet echt geheim. Stel bij Geoapify daarom een limiet in.

### Overpass API

Hiervoor is geen sleutel nodig: zet `EXPO_PUBLIC_DATA_SOURCE=overpass` in `.env`. De app bouwt zelf de query op in de Overpass-taal (`src/services/bronnen/overpass.ts`):

- **Zoeken op plaats:** eerst de plaats (stad, dorp) in Nederland zoeken, en dan in hetzelfde verzoek alle parken, speeltuinen en natuurgebieden binnen 5 km.
- **In de buurt:** alles binnen 5 km rond de locatie van de gebruiker.
- Privé-speeltuinen (`access=private`) worden overgeslagen. Speeltuinen zonder naam heten *Speeltuin*.
- **Gebruikslimieten:** bij drukte (HTTP 429/504) of een time-out probeert de app één reserveserver. Lukt dat ook niet, dan krijgt de gebruiker de melding *De gegevensbron is even druk*.

### Lokaal JSON-bestand

`src/data/locaties.json` en `src/data/activiteiten.json` gebruiken precies het formaat uit de opdracht. Je kunt er dus zelf locaties en activiteiten aan toevoegen.

```json
{ "id": 1, "naam": "Park Oog in Al", "categorie": "Park", "plaats": "Utrecht",
  "omschrijving": "...", "latitude": 52.0875, "longitude": 5.0872 }
```

### Activiteiten

De stichting heeft nog geen digitaal systeem voor activiteiten. Daarom staan ze in `src/data/activiteiten.json`. Wil je ze via een mock-API ophalen, zet dan in `.env` een URL naar een JSON-bestand in hetzelfde formaat:

```
EXPO_PUBLIC_ACTIVITIES_URL=https://raw.githubusercontent.com/<gebruiker>/<repo>/main/src/data/activiteiten.json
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
├── data/                     # locaties.json en activiteiten.json (formaat uit de opdracht)
├── services/
│   ├── bronnen/              # Geoapify, Overpass en lokaal (één bestand per databron)
│   ├── places.ts             # Kiest de databron en onthoudt resultaten
│   ├── activities.ts         # Activiteiten ophalen
│   └── errors.ts             # Foutsoorten en fetch met tijdslimiet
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
                                       ┌─► Geoapify  (sleutel)  ─┐
Zoekscherm ──(plaatsnaam / locatie)──► ├─► Overpass  (OSM)      ─┼─► Place[] ──► Resultaten ──► Detail
                                       └─► locaties.json        ─┘                                │
                                                                       Bewaar ──► AsyncStorage ──► Bewaard
```

1. **Databron kiezen:** `services/places.ts` kiest bij het starten één databron (zie [Databronnen](#databronnen)). Alle bronnen leveren hetzelfde `Place`-model op, dus de schermen werken met elke bron.
2. **Zoeken op plaats:** de bron zoekt de plaats op en haalt de plekken binnen **5 km** op (Geoapify: Geocoding + Places API; Overpass: één query; lokaal: filter op `plaats`).
3. **In mijn buurt:** de app legt eerst uit waarom locatie nodig is. Pas daarna vraagt Android om toestemming. Met toestemming wordt de locatie bij benadering opgevraagd en direct gebruikt. Zonder toestemming verschijnt een melding en kan de gebruiker gewoon een plaatsnaam typen.
4. **JSON verwerken:** elke bron heeft een eigen `toPlace()` die het antwoord omzet naar een `Place`. Speeltuinen zonder naam krijgen zelf een naam. Heeft een plek geen omschrijving, dan toont de app *Geen omschrijving beschikbaar*.
5. **Fouten:** elk verzoek heeft een tijdslimiet. Fouten worden vertaald naar vijf soorten (`offline`, `timeout`, `not-found`, `busy`, `server`), elk met een eigen begrijpelijke melding en een knop *Opnieuw proberen*.
6. **Bewaren:** bewaarde plekken worden als JSON in AsyncStorage gezet. Ze blijven staan na het afsluiten van de app en werken ook zonder internet.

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
npm test            # 28 unit tests (Jest)
```

De unit tests controleren onder andere:
- het kiezen van de databron uit `.env`
- het omzetten van Geoapify-, Overpass- en locaties.json-gegevens naar `Place`, ook zonder naam of omschrijving
- het opbouwen van de Overpass-queries (zoekstraal, geen privé-plekken, speciale tekens)
- het bepalen van het type (park / speeltuin / natuurgebied)
- filteren en sorteren op afstand
- alleen komende activiteiten tonen
- activiteiten.json omzetten
- de juiste foutmelding bij geen internet, een drukke server of een te trage verbinding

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
