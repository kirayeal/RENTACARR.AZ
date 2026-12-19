// Words every listing view needs, in the visitor's language.
import { useLanguage, useT } from "../../i18n/i18n";
import { postedAt } from "../../lib/format";
import type { Listing } from "../../lib/types";

export function useListingText() {
  const t = useT();
  const lang = useLanguage();
  return {
    t,
    lang,
    /** "2021, Avtomat, Benzin" */
    specs: (listing: Listing) => [listing.year, t(listing.transmission), t(listing.fuel)].filter(Boolean).join(", "),
    /** "Bakı, bugün 21:40" */
    place: (listing: Listing) =>
      [t(listing.city), postedAt(listing.createdAt, lang, { today: t("bugün"), yesterday: t("dünən") })].filter(Boolean).join(", "),
    promotion: (listing: Listing) => (listing.promotion === "premium" ? "Premium" : listing.promotion === "vip" ? "VIP" : ""),
  };
}
