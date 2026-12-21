// The main sections of the site, shared by the desktop header and the phone menu so both list the same places.
// Laid out like Turbo.az's red menu (all listings, dealers, then shortcuts): for a rental site the shortcuts are
// the most rented car classes (CATEGORIES in shared/catalog.js), each a filtered catalogue.
import { parseFilters } from "../../../shared/search.js";
import { useLocation, useRoute } from "../../lib/router";
import { useT } from "../../i18n/i18n";

export interface NavItem {
  to: string;
  label: string;
  active: boolean;
}

/** Car classes the menu links to, in this order. Each must be one of CATEGORIES. */
const MENU_CLASSES = ["Ekonom", "Biznes", "SUV", "Miniven"] as const;

export function useMainNav(): NavItem[] {
  const t = useT();
  const route = useRoute();
  const { search } = useLocation();
  const home = route.page === "home";
  const category = home ? parseFilters(search).category : "";
  return [
    { to: "/", label: t("Bütün elanlar"), active: home && !category },
    { to: "/sirketler", label: t("Şirkətlər"), active: route.page === "companies" || route.page === "company" },
    ...MENU_CLASSES.map((name) => ({ to: `/?category=${encodeURIComponent(name)}`, label: t(name), active: category === name })),
    { to: "/xidmetler", label: t("Ödənişli xidmətlər"), active: route.page === "services" },
  ];
}
