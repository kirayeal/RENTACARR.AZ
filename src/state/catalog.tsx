// All active listings, loaded once. While the site has no real listing yet, clearly marked samples are shown.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "../lib/api";
import type { Listing } from "../lib/types";
import { DEMO_LISTINGS } from "../../shared/demo.js";

interface CatalogValue {
  listings: Listing[];
  /** True when the listings are samples, not real offers. */
  demo: boolean;
  loading: boolean;
  error: string;
  reload: () => Promise<void>;
  find: (id: string) => Listing | undefined;
}

const CatalogContext = createContext<CatalogValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [real, setReal] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      const data = await api.listings();
      setReal(data.listings);
      setError("");
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const value = useMemo<CatalogValue>(() => {
    const demo = !loading && real.length === 0;
    const listings = demo ? (DEMO_LISTINGS as unknown as Listing[]) : real;
    return { listings, demo, loading, error, reload, find: (id) => listings.find((item) => item.id === id) };
  }, [real, loading, error, reload]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const value = useContext(CatalogContext);
  if (!value) throw new Error("useCatalog outside CatalogProvider");
  return value;
}
