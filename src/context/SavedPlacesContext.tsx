import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { Place } from '@/types/place';

/**
 * Bewaarde plekken (F8, F9).
 *
 * De plekken worden alleen op de telefoon zelf opgeslagen met AsyncStorage.
 * Er is geen account en geen online database nodig, en er gaan geen
 * persoonsgegevens naar internet (NF6). De lijst blijft staan na het
 * afsluiten en opnieuw openen van de app.
 */

const STORAGE_KEY = 'buitenwijzer:saved-places';

interface SavedPlacesValue {
  savedPlaces: Place[];
  isLoaded: boolean;
  isSaved: (id: string) => boolean;
  toggleSaved: (place: Place) => void;
  removePlace: (id: string) => void;
  getSavedPlace: (id: string) => Place | undefined;
}

const SavedPlacesContext = createContext<SavedPlacesValue | null>(null);

export function SavedPlacesProvider({ children }: { children: ReactNode }) {
  const [savedPlaces, setSavedPlaces] = useState<Place[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Bij het starten: bewaarde plekken inlezen.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((json) => {
        if (json) setSavedPlaces(JSON.parse(json) as Place[]);
      })
      .catch(() => {
        // Kapotte of onleesbare opslag: begin met een lege lijst.
        setSavedPlaces([]);
      })
      .finally(() => setIsLoaded(true));
  }, []);

  /** Nieuwe lijst opslaan in de state én op de telefoon. */
  const persist = useCallback((next: Place[]) => {
    setSavedPlaces(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {
      // Opslaan mislukt: de lijst blijft in deze sessie wel zichtbaar.
    });
  }, []);

  const isSaved = useCallback((id: string) => savedPlaces.some((p) => p.id === id), [savedPlaces]);

  const removePlace = useCallback(
    (id: string) => persist(savedPlaces.filter((p) => p.id !== id)),
    [persist, savedPlaces],
  );

  const toggleSaved = useCallback(
    (place: Place) => {
      if (isSaved(place.id)) {
        removePlace(place.id);
      } else {
        // Afstand niet bewaren: die klopt later niet meer.
        const { distance: _distance, ...rest } = place;
        persist([rest, ...savedPlaces]);
      }
    },
    [isSaved, persist, removePlace, savedPlaces],
  );

  const getSavedPlace = useCallback(
    (id: string) => savedPlaces.find((p) => p.id === id),
    [savedPlaces],
  );

  const value = useMemo(
    () => ({ savedPlaces, isLoaded, isSaved, toggleSaved, removePlace, getSavedPlace }),
    [savedPlaces, isLoaded, isSaved, toggleSaved, removePlace, getSavedPlace],
  );

  return <SavedPlacesContext.Provider value={value}>{children}</SavedPlacesContext.Provider>;
}

export function useSavedPlaces(): SavedPlacesValue {
  const context = useContext(SavedPlacesContext);
  if (!context) {
    throw new Error('useSavedPlaces moet binnen <SavedPlacesProvider> gebruikt worden');
  }
  return context;
}
