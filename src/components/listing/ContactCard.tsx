// The listing sidebar card (Turbo.az layout): the price, a line, the owner with a 50px avatar, the green
// "show number" button that turns into the number, the blue WhatsApp button, a line, the safety note and a
// link to the owner's other listings. Rental companies get Turbo's blue frame (Turbo gives it to dealers).
// On phones the price stands alone and the owner part is its own grey box; calls go through the bottom bar.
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
  /** "gündə", "ayda, ≈ 60 ₼ gündə" */
  per: string;
}

export function ContactCard({ listing, message, otherCount, price, per }: Props) {
  const t = useT();
  const [shown, setShown] = useState(false);
  const contact = useContact(listing, message);

  return (
    <section className={[styles.card, listing.company && styles.company].filter(Boolean).join(" ")} aria-labelledby="contact-title">
      <div className={styles.priceBlock}>
        <p className={styles.price}>{price}</p>
        <p className={styles.per}>{per}</p>
      </div>
      <div className={styles.body}>
        <div className={styles.owner}>
          <span className={styles.avatar} aria-hidden="true">
            {listing.company ? <Building2 size={22} /> : <UserRound size={22} />}
          </span>
          <h2 className={styles.name} id="contact-title">
            {listing.owner}
          </h2>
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
              <span className={styles.writeText}>{t("WhatsApp-da yaz")}</span>
            </a>
          </div>
        )}
        <div className={styles.about}>
          <p className={styles.safety}>{t("Ödənişdən əvvəl avtomobili və sənədləri yerində yoxlayın. Qabaqcadan pul köçürməyin.")}</p>
          {otherCount > 0 && !listing.demo && (
            <Link to={`/sirket/${encodeURIComponent(listing.ownerId)}`} className={styles.more}>
              {t("{n} elan", { n: otherCount + 1 })}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
