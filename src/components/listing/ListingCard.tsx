// One car in a list, laid out like a Turbo.az card: photo with the heart top-right, small badges
// bottom-left (company, sample) and Premium/VIP marks bottom-right; then price, name, specs and place.
import { Crown, Gem, Heart } from "lucide-react";
import { Link } from "../../lib/router";
import { manat } from "../../lib/format";
import type { Listing } from "../../lib/types";
import { usePrefs } from "../../state/prefs";
import { useToast } from "../../state/toast";
import { Badge } from "../ui/Badge";
import { useListingText } from "./useListingText";
import styles from "./ListingCard.module.css";

export function ListingCard({ listing, priority = false }: { listing: Listing; priority?: boolean }) {
  const { t, specs, place } = useListingText();
  const prefs = usePrefs();
  const toast = useToast();
  const favorite = prefs.isFavorite(listing.id);

  return (
    <article className={styles.card}>
      <div className={styles.photo}>
        <img
          className={styles.image}
          src={listing.image}
          alt=""
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          width={400}
          height={300}
        />
        <div className={styles.flags}>
          {listing.company && <Badge tone="company">{t("Şirkət")}</Badge>}
          {!listing.deposit && <Badge tone="success">{t("Depozitsiz")}</Badge>}
          {listing.demo && <Badge tone="dark">{t("Nümunə")}</Badge>}
        </div>
        {listing.promotion !== "standard" && (
          <div className={styles.marks}>
            {listing.promotion === "premium" && (
              <span className={styles.crown} title="Premium">
                <Crown aria-label="Premium" />
              </span>
            )}
            <span className={styles.gem} title="VIP">
              <Gem aria-label="VIP" />
            </span>
          </div>
        )}
        <button
          type="button"
          className={[styles.favorite, favorite && styles.favoriteOn].filter(Boolean).join(" ")}
          aria-pressed={favorite}
          aria-label={favorite ? t("Seçilmişlərdən çıxar") : t("Seçilmişlərə əlavə et")}
          onClick={() => toast(prefs.toggleFavorite(listing.id) ? t("Seçilmişlərə əlavə edildi.") : t("Seçilmişlərdən çıxarıldı."))}
        >
          <Heart aria-hidden="true" />
        </button>
      </div>
      <div className={styles.body}>
        <p className={styles.price}>
          {manat(listing.price)}
          <span className={styles.per}> / {t("gün")}</span>
        </p>
        <h3 className={styles.title}>
          <Link to={`/elan/${encodeURIComponent(listing.id)}`} className={styles.link}>
            {listing.name}
          </Link>
        </h3>
        <p className={styles.specs}>{specs(listing)}</p>
        <p className={styles.place}>{place(listing)}</p>
      </div>
    </article>
  );
}
