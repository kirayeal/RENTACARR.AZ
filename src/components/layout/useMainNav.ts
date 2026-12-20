// The main sections of the site, shared by the desktop header and the phone menu so both list the same places.
import { useRoute } from "../../lib/router";
import { useT } from "../../i18n/i18n";

export interface NavItem {
  to: string;
  label: string;
  active: boolean;
}

export function useMainNav(): NavItem[] {
  const t = useT();
  const route = useRoute();
  return [
    { to: "/", label: t("Bütün elanlar"), active: route.page === "home" },
    { to: "/sirketler", label: t("Rentakar şirkətləri"), active: route.page === "companies" || route.page === "company" },
    { to: "/xidmetler", label: t("Ödənişli xidmətlər"), active: route.page === "services" },
    { to: "/qaydalar", label: t("Kirayə qaydaları"), active: route.page === "info" && route.topic === "qaydalar" },
  ];
}
