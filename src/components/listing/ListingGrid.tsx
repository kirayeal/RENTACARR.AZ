import type { Listing } from "../../lib/types";
import { ListingCard } from "./ListingCard";
import styles from "./ListingGrid.module.css";

/** Cars in columns: 2 on phones, 3 on tablets, 4 on computers. */
export function ListingGrid({ listings, eager = 0 }: { listings: Listing[]; eager?: number }) {
  return (
    <ul className={styles.grid}>
      {listings.map((listing, index) => (
        <li key={listing.id} className={styles.item}>
          <ListingCard listing={listing} priority={index < eager} />
        </li>
      ))}
    </ul>
  );
}
