// What a visitor keeps in this browser: favourites, recently viewed, saved searches and the compare list.
// Kept per account (or "guest"), under the same keys as RENTACARR.AZ v1 so nothing is lost.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useSession } from "./session";
import { parseFilters, filtersToQuery } from "../../shared/search.js";

export const LIMITS = { recent: 12, searches: 5, compare: 3 } as const;

export interface SavedSearch {
  id: string;
  title: string;
  query: string;
  createdAt: string;
}

function read<T>(key: string, clean: (value: unknown) => T[]): T[] {
  try {
    return clean(JSON.parse(localStorage.getItem(key) || "[]"));
  } catch {
    return [];
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or private mode */
  }
}

const ids = (value: unknown) =>
  Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === "string"))] : [];

/** v1 kept a search as { city, brand, max, model, category, criteria: {...} }; v2 keeps the URL query. */
function cleanSearches(value: unknown): SavedSearch[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => item && typeof item === "object" && typeof item.id === "string")
    .map((item) => {
      let query = typeof item.query === "string" ? item.query : "";
      if (!query && item.search && typeof item.search === "object") {
        const old = item.search;
        const keep = (text: unknown, all: string) => (typeof text === "string" && text !== all ? text : "");
        query = filtersToQuery(
          parseFilters({
            city: keep(old.city, "Bütün şəhərlər"),
            brand: keep(old.brand, "Bütün markalar"),
            model: keep(old.model, ""),
            category: keep(old.category, "Hamısı"),
            priceMax: keep(old.max, ""),
            owner: old.criteria?.owner === "all" ? "" : old.criteria?.owner,
            fuel: old.criteria?.fuel,
            transmission: old.criteria?.transmission,
            seats: old.criteria?.seats,
            noDeposit: old.criteria?.noDeposit ? "1" : "",
          }),
        );
      }
      return {
        id: String(item.id).slice(0, 100),
        title: typeof item.title === "string" ? item.title.slice(0, 100) : "",
        query,
        createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
      };
    })
    .slice(0, LIMITS.searches);
}

interface PrefsValue {
  favorites: string[];
  recent: string[];
  searches: SavedSearch[];
  compare: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => boolean;
  remember: (id: string) => void;
  clearRecent: () => void;
  saveSearch: (title: string, query: string) => "saved" | "exists" | "full";
  removeSearch: (id: string) => void;
  inCompare: (id: string) => boolean;
  toggleCompare: (id: string) => "added" | "removed" | "full";
  clearCompare: () => void;
}

const PrefsContext = createContext<PrefsValue | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const { user } = useSession();
  const owner = user?.id || "guest";
  const keys = useMemo(
    () => ({
      favorites: `rentacarr.favorites.${owner}`,
      recent: `rentacarr.recent.${owner}`,
      searches: `rentacarr.searches.${owner}`,
      compare: "rentacarr.compare",
    }),
    [owner],
  );

  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [compare, setCompare] = useState<string[]>(() => read(keys.compare, ids).slice(0, LIMITS.compare));

  useEffect(() => {
    setFavorites(read(keys.favorites, ids));
    setRecent(read(keys.recent, ids).slice(0, LIMITS.recent));
    setSearches(read(keys.searches, cleanSearches));
  }, [keys]);

  const update = useCallback(
    <T,>(key: string, setter: (fn: (old: T[]) => T[]) => void) =>
      (fn: (old: T[]) => T[]) =>
        setter((old) => {
          const next = fn(old);
          write(key, next);
          return next;
        }),
    [],
  );

  const value = useMemo<PrefsValue>(() => {
    const setFav = update<string>(keys.favorites, setFavorites);
    const setRec = update<string>(keys.recent, setRecent);
    const setSea = update<SavedSearch>(keys.searches, setSearches);
    const setCmp = update<string>(keys.compare, setCompare);
    return {
      favorites,
      recent,
      searches,
      compare,
      isFavorite: (id) => favorites.includes(id),
      toggleFavorite: (id) => {
        const adding = !favorites.includes(id);
        setFav((old) => (adding ? [id, ...old.filter((x) => x !== id)] : old.filter((x) => x !== id)));
        return adding;
      },
      remember: (id) => setRec((old) => [id, ...old.filter((x) => x !== id)].slice(0, LIMITS.recent)),
      clearRecent: () => setRec(() => []),
      saveSearch: (title, query) => {
        if (searches.some((item) => item.query === query)) return "exists";
        if (searches.length >= LIMITS.searches) return "full";
        const item = { id: crypto.randomUUID(), title, query, createdAt: new Date().toISOString() };
        setSea((old) => [item, ...old]);
        return "saved";
      },
      removeSearch: (id) => setSea((old) => old.filter((item) => item.id !== id)),
      inCompare: (id) => compare.includes(id),
      toggleCompare: (id) => {
        if (compare.includes(id)) {
          setCmp((old) => old.filter((x) => x !== id));
          return "removed";
        }
        if (compare.length >= LIMITS.compare) return "full";
        setCmp((old) => [...old, id]);
        return "added";
      },
      clearCompare: () => setCmp(() => []),
    };
  }, [favorites, recent, searches, compare, keys, update]);

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const value = useContext(PrefsContext);
  if (!value) throw new Error("usePrefs outside PrefsProvider");
  return value;
}
