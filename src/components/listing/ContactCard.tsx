// The listing sidebar card, laid out like Turbo.az's: the price with a link on the right, a line, the owner's
// name and city with a 51px round avatar on the right, the green "show number" button that turns into the
// number and the blue message button (WhatsApp). Rental companies get Turbo's blue frame (Turbo gives it to dealers)
// and a link to their other cars. On phones the price stands alone and the owner part is its own grey box;
// calls go through the bottom bar.
import { useState } from "react";
import { Building2, UserRound } from "lucide-react";
import { Link } from "../../lib/router";
import type { Listing } from "../../lib/types";
import { useT } from "../../i18n/i18n";
import { ChatIcon } from "../ui/ChatIcon";
import { PhoneIcon } from "../ui/PhoneIcon";
import { useContact } from "./useContact";
import styles from "./ContactCard.module.css";

interface Props {
  listing: Listing;
  message: string;
  otherCount: number;
  /** "75 ₼" */
  price: string;
  /** "gün", "ay" */
  per: string;
  /** Id of the rental terms block the link beside the price jumps to. */
  termsId: string;
}

export function ContactCard({ listing, message, otherCount, price, per, termsId }: Props) {
  const t = useT();
  const [shown, setShown] = useState(false);
  const contact = useContact(listing, message);

  return (
    <section className={[styles.card, listing.company && styles.company].filter(Boolean).join(" ")} aria-labelledby="contact-title">
      <div className={styles.priceRow}>
        <p className={styles.price}>
          {price}
          <span className={styles.per}> / {per}</span>
        </p>
        <a className={styles.terms} href={`#${termsId}`}>
          {t("Kirayə şərtləri")}
        </a>
      </div>
      <div className={styles.body}>
        <div className={styles.owner}>
          <div className={styles.who}>
            <h2 className={styles.name} id="contact-title">
              {listing.owner}
            </h2>
            <p className={styles.city}>{t(listing.city)}</p>
            {otherCount > 0 && !listing.demo && (
              <Link to={`/sirket/${encodeURIComponent(listing.ownerId)}`} className={styles.more}>
                {t("{n} elan", { n: otherCount + 1 })}
              </Link>
            )}
          </div>
          <span className={styles.avatar} aria-hidden="true">
            {listing.company ? <Building2 className={styles.avatarIcon} /> : <UserRound className={styles.avatarIcon} />}
          </span>
        </div>
        {!contact.available ? (
          <p className={styles.note}>{t("Nümunə elanda əlaqə nömrəsi yoxdur.")}</p>
        ) : (
          <div className={styles.actions}>
            {shown ? (
              <a className={styles.number} href={contact.tel ?? undefined}>
                <PhoneIcon className={styles.numberIcon} />
                {contact.phone}
              </a>
            ) : (
              <button type="button" className={styles.show} onClick={() => setShown(true)}>
                <span className={styles.showTitle}>{t("Nömrəni göstər")}</span>
                <span className={styles.showNumber}>
                  <PhoneIcon className={styles.icon} />
                  {contact.masked}
                </span>
              </button>
            )}
            <a className={styles.write} href={contact.whatsapp ?? undefined} target="_blank" rel="noopener noreferrer">
              <ChatIcon className={styles.icon} />
              <span className={styles.writeText}>{t("Mesaj yaz")}</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
