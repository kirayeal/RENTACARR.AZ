// One of the user's own listings in the cabinet: photo, name, price, status and what they can do with it.
import { ArrowUp, Eye, Pause, Pencil, Send, Trash2 } from "lucide-react";
import { Link } from "../../lib/router";
import { manat } from "../../lib/format";
import type { ServiceId } from "../../../shared/services.js";
import type { Listing } from "../../lib/types";
import { useT } from "../../i18n/i18n";
import { useListingText } from "../listing/useListingText";
import { Badge, type BadgeTone } from "../ui/Badge";
import { PremiumIcon, VipIcon } from "../ui/PromoIcons";
import { Button, ButtonLink } from "../ui/Button";
import styles from "./MyListingRow.module.css";

interface Props {
  listing: Listing;
  busy: boolean;
  onPause: () => void;
  onResubmit: () => void;
  onDelete: () => void;
  /** Opens the purchase window for a paid service (active listings only). */
  onService: (service: ServiceId) => void;
}

export function MyListingRow({ listing, busy, onPause, onResubmit, onDelete, onService }: Props) {
  const t = useT();
  const { price } = useListingText();
  const shown = price(listing);
  const state: { tone: BadgeTone; label: string } =
    listing.status === "pending"
      ? { tone: "warning", label: t("Yoxlanışda") }
      : listing.paused || listing.status === "paused"
        ? { tone: "neutral", label: t("Dayandırılıb") }
        : { tone: "success", label: t("Aktiv") };

  return (
    <article className={styles.row}>
      <img className={styles.photo} src={listing.image} alt="" loading="lazy" width={160} height={120} />
      <div className={styles.info}>
        <div className={styles.top}>
          <Badge tone={state.tone}>{state.label}</Badge>
          <span className={styles.id}>№ {listing.id.slice(0, 8)}</span>
        </div>
        <h3 className={styles.name}>
          {listing.status === "active" ? <Link to={`/elan/${listing.id}`}>{listing.name}, {listing.year}</Link> : `${listing.name}, ${listing.year}`}
        </h3>
        <p className={styles.price}>
          {manat(shown.amount)} <span className={styles.per}>/ {shown.per}</span>
        </p>
        <p className={styles.place}>{t(listing.city)}</p>
      </div>
      <div className={styles.actions}>
        {listing.status === "active" && (
          <ButtonLink to={`/elan/${listing.id}`} size="sm" icon={<Eye size={16} aria-hidden="true" />}>
            {t("Bax")}
          </ButtonLink>
        )}
        <ButtonLink to={`/elan/${listing.id}/redakte`} size="sm" icon={<Pencil size={16} aria-hidden="true" />}>
          {t("Redaktə et")}
        </ButtonLink>
        {listing.status === "active" && (
          <Button size="sm" icon={<Pause size={16} aria-hidden="true" />} onClick={onPause} disabled={busy}>
            {t("Dayandır")}
          </Button>
        )}
        {listing.status === "paused" && (
          <Button size="sm" icon={<Send size={16} aria-hidden="true" />} onClick={onResubmit} disabled={busy}>
            {t("Yenidən yoxlanışa göndər")}
          </Button>
        )}
        {listing.status === "active" && !listing.paused && (
          <>
            <Button size="sm" icon={<ArrowUp size={16} aria-hidden="true" />} onClick={() => onService("bump")}>
              {t("İrəli çək")}
            </Button>
            <Button size="sm" icon={<VipIcon label="" />} onClick={() => onService("vip")}>
              {t("VIP et")}
            </Button>
            <Button size="sm" icon={<PremiumIcon label="" />} onClick={() => onService("premium")}>
              {t("Premium et")}
            </Button>
          </>
        )}
        <Button size="sm" variant="ghost" icon={<Trash2 size={16} aria-hidden="true" />} onClick={onDelete} disabled={busy}>
          {t("Sil")}
        </Button>
      </div>
    </article>
  );
}
