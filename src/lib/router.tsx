// A small path router on the History API. Pages read the current route with useRoute().
import { createContext, useContext, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from "react";

export type Route =
  | { page: "home" }
  | { page: "listing"; id: string }
  | { page: "edit"; id: string }
  | { page: "new" }
  | { page: "login" }
  | { page: "cabinet"; tab: CabinetTab }
  | { page: "compare" }
  | { page: "companies" }
  | { page: "services" }
  | { page: "company"; id: string }
  | { page: "admin"; section: AdminSection }
  | { page: "info"; topic: InfoTopic }
  | { page: "notFound" };

export const CABINET_TABS = ["elanlar", "secilmisler", "axtarislar", "baxilanlar", "balans", "profil"] as const;
export type CabinetTab = (typeof CABINET_TABS)[number];
export const ADMIN_SECTIONS = ["icmal", "yoxlanis", "elanlar", "sahibler"] as const;
export type AdminSection = (typeof ADMIN_SECTIONS)[number];
export const INFO_TOPICS = ["qaydalar", "mexfilik", "haqqinda"] as const;
export type InfoTopic = (typeof INFO_TOPICS)[number];

const oneOf = <T extends string>(list: readonly T[], value: string | undefined, fallback: T): T | null =>
  value === undefined || value === "" ? fallback : (list as readonly string[]).includes(value) ? (value as T) : null;

export function matchRoute(pathname: string): Route {
  const parts = pathname.split("/").filter(Boolean).map(decodeURIComponent);
  const [first, second, third] = parts;
  if (!first) return { page: "home" };
  if (first === "elan" && second && !third) return { page: "listing", id: second };
  if (first === "elan" && second && third === "redakte") return { page: "edit", id: second };
  if (first === "yeni-elan" && !second) return { page: "new" };
  if (first === "giris" && !second) return { page: "login" };
  if (first === "kabinet") {
    const tab = oneOf(CABINET_TABS, second, "elanlar");
    return tab && !third ? { page: "cabinet", tab } : { page: "notFound" };
  }
  if (first === "admin") {
    const section = oneOf(ADMIN_SECTIONS, second, "icmal");
    return section && !third ? { page: "admin", section } : { page: "notFound" };
  }
  if (first === "muqayise" && !second) return { page: "compare" };
  if (first === "sirketler" && !second) return { page: "companies" };
  if (first === "xidmetler" && !second) return { page: "services" };
  if (first === "sirket" && second && !third) return { page: "company", id: second };
  const topic = oneOf(INFO_TOPICS, first, "qaydalar");
  if (topic && !second) return { page: "info", topic };
  return { page: "notFound" };
}

/** Links from RENTACARR.AZ v1 (?elan=ID, ?panel=admin) still open the right page. */
function upgradeLegacyUrl() {
  const params = new URLSearchParams(window.location.search);
  if (window.location.pathname !== "/") return;
  const id = params.get("elan");
  if (id) window.history.replaceState(null, "", `/elan/${encodeURIComponent(id)}`);
  else if (params.get("panel") === "admin") window.history.replaceState(null, "", "/admin");
}

interface Location {
  pathname: string;
  search: string;
}

const LocationContext = createContext<Location>({ pathname: "/", search: "" });
const listeners = new Set<() => void>();

export function navigate(to: string, { replace = false, keepScroll = false } = {}) {
  const current = window.location.pathname + window.location.search;
  if (to !== current) window.history[replace ? "replaceState" : "pushState"](null, "", to);
  listeners.forEach((listener) => listener());
  if (!keepScroll) window.scrollTo({ top: 0 });
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const read = (): Location => ({ pathname: window.location.pathname, search: window.location.search });
  const [location, setLocation] = useState<Location>(() => {
    upgradeLegacyUrl();
    return read();
  });
  useEffect(() => {
    const update = () => setLocation(read());
    listeners.add(update);
    window.addEventListener("popstate", update);
    return () => {
      listeners.delete(update);
      window.removeEventListener("popstate", update);
    };
  }, []);
  return <LocationContext.Provider value={location}>{children}</LocationContext.Provider>;
}

export const useLocation = () => useContext(LocationContext);
export const useRoute = () => matchRoute(useLocation().pathname);
export const useSearchParams = () => new URLSearchParams(useLocation().search);

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; replace?: boolean; keepScroll?: boolean };

/** An ordinary link (opens in a new tab with Ctrl/⌘) that changes page without reloading. */
export function Link({ to, replace, keepScroll, onClick, ...rest }: LinkProps) {
  const handle = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to, { replace, keepScroll });
  };
  return <a href={to} onClick={handle} {...rest} />;
}
