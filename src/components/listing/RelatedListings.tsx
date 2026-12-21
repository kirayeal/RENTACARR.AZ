// A list of cars under a listing, as Turbo.az shows "the dealer's other listings": a 16px capitals title,
// an underlined "show all" link on the right, then the usual card grid.
import type { Listing } from "../../lib/types";
import { Link } from "../../lib/router";
import { useT } from "../../i18n/i18n";
import { ListingGrid } from "./ListingGrid";
import styles from "./RelatedListings.module.css";

export function RelatedListings({ id, title, listings, all }: { id: string; title: string; listings: Listing[]; all?: string }) {
  const t = useT();
  return (
    <section className={styles.related} aria-labelledby={id}>
      <div className={styles.head}>
        <h2 className={styles.title} id={id}>{title}</h2>
        {all && <Link to={all} className={styles.all}>{t("Hamısını göstər")}</Link>}
      </div>
      <ListingGrid listings={listings} />
    </section>
  );
}
