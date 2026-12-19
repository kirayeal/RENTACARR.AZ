// The owner's card next to the photos: name, company or private, "show number" and WhatsApp.
import { useState } from "react";
import { Building2, MessageCircle, Phone, UserRound } from "lucide-react";
import { formatPhone } from "../../../shared/phone.js";
import { Link } from "../../lib/router";
import type { Listing } from "../../lib/types";
import { useT } from "../../i18n/i18n";
import { Button, ButtonLink } from "../ui/Button";
import styles from "./ContactCard.module.css";

export function ContactCard({ listing, message, otherCount }: { listing: Listing; message: string; otherCount: number }) {
  const t = useT();
  const [shown, setShown] = useState(false);
  const phone = formatPhone(listing.phone);
  const digits = listing.phone.replace(/\D/g, "");
  const hidden = phone.replace(/\d{2} \d{2}$/, "•• ••");

  return (
    <section className={styles.card} aria-labelledby="contact-title">
      <div className={styles.owner}>
        <span className={styles.avatar} aria-hidden="true">
          {listing.company ? <Building2 size={20} /> : <UserRound size={20} />}
        </span>
        <div className={styles.who}>
          <h2 className={styles.name} id="contact-title">
            {listing.owner}
          </h2>
          <p className={styles.kind}>{listing.company ? t("Rentakar şirkəti") : t("Şəxsi sahib")}</p>
        </div>
      </div>
      {otherCount > 0 && !listing.demo && (
        <Link to={`/sirket/${encodeURIComponent(listing.ownerId)}`} className={styles.more}>
          {t("Bu sahibin bütün elanları")} ({otherCount + 1})
        </Link>
      )}
      {listing.demo || !digits ? (
        <p className={styles.note}>{t("Nümunə elanda əlaqə nömrəsi yoxdur.")}</p>
      ) : (
        <div className={styles.actions}>
          {shown ? (
            <ButtonLink to={`tel:+${digits}`} external variant="call" wide icon={<Phone aria-hidden="true" />}>
              {phone}
            </ButtonLink>
          ) : (
            <Button variant="call" wide icon={<Phone aria-hidden="true" />} onClick={() => setShown(true)}>
              <span className={styles.phoneHint}>{hidden}</span>
              <span>{t("Nömrəni göstər")}</span>
            </Button>
          )}
          <ButtonLink
            to={`https://wa.me/${digits}?text=${encodeURIComponent(message)}`}
            external
            target="_blank"
            rel="noopener noreferrer"
            variant="message"
            wide
            icon={<MessageCircle aria-hidden="true" />}
          >
            {t("WhatsApp-da yaz")}
          </ButtonLink>
        </div>
      )}
      <p className={styles.safety}>{t("Ödənişdən əvvəl avtomobili və sənədləri yerində yoxlayın. Qabaqcadan pul köçürməyin.")}</p>
    </section>
  );
}
