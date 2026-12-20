// The owner's box in the listing sidebar (Turbo.az layout): avatar, name and kind, a link to their other
// listings, the green "show number" button that turns into the number, WhatsApp, and a safety note.
import { useState } from "react";
import { Building2, MessageCircle, Phone, UserRound } from "lucide-react";
import { Link } from "../../lib/router";
import type { Listing } from "../../lib/types";
import { useT } from "../../i18n/i18n";
import { useContact } from "./useContact";
import styles from "./ContactCard.module.css";

export function ContactCard({ listing, message, otherCount }: { listing: Listing; message: string; otherCount: number }) {
  const t = useT();
  const [shown, setShown] = useState(false);
  const contact = useContact(listing, message);

  return (
    <section className={styles.card} aria-labelledby="contact-title">
      <div className={styles.owner}>
        <span className={styles.avatar} aria-hidden="true">
          {listing.company ? <Building2 size={22} /> : <UserRound size={22} />}
        </span>
        <div className={styles.who}>
          <h2 className={styles.name} id="contact-title">
            {listing.owner}
          </h2>
          <p className={styles.kind}>
            {listing.company ? t("Rentakar şirkəti") : t("Şəxsi sahib")} · {t(listing.city)}
          </p>
        </div>
      </div>
      {otherCount > 0 && !listing.demo && (
        <Link to={`/sirket/${encodeURIComponent(listing.ownerId)}`} className={styles.more}>
          {t("Bu sahibin bütün elanları")} ({otherCount + 1})
        </Link>
      )}
      {!contact.available ? (
        <p className={styles.note}>{t("Nümunə elanda əlaqə nömrəsi yoxdur.")}</p>
      ) : (
        <div className={styles.actions}>
          {shown ? (
            <a className={styles.number} href={contact.tel ?? undefined}>
              <Phone className={styles.numberIcon} aria-hidden="true" />
              {contact.phone}
            </a>
          ) : (
            <button type="button" className={styles.show} onClick={() => setShown(true)}>
              <Phone className={styles.showIcon} aria-hidden="true" />
              <span className={styles.showText}>
                <span className={styles.showTitle}>{t("Nömrəni göstər")}</span>
                <span className={styles.showNumber}>{contact.masked}</span>
              </span>
            </button>
          )}
          <a className={styles.whatsapp} href={contact.whatsapp ?? undefined} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={20} aria-hidden="true" />
            {t("WhatsApp-da yaz")}
          </a>
        </div>
      )}
      <p className={styles.safety}>{t("Ödənişdən əvvəl avtomobili və sənədləri yerində yoxlayın. Qabaqcadan pul köçürməyin.")}</p>
    </section>
  );
}
