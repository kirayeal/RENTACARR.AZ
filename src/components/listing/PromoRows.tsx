// The paid-service rows in a listing's sidebar (Turbo.az): İrəli çək, VIP, Premium, each with a one-line
// promise, its lowest price in a blue pill and, for VIP and Premium, a coloured corner tag. A click opens the purchase window; visitors who are not signed in go to sign-in.
import { useState } from "react";
import { SERVICES, type ServiceId } from "../../../shared/services.js";
import { navigate } from "../../lib/router";
import type { Listing } from "../../lib/types";
import { useT } from "../../i18n/i18n";
import { useSession } from "../../state/session";
import { ServiceDialog } from "../payment/ServiceDialog";
import { useServiceText } from "../payment/serviceText";
import styles from "./PromoRows.module.css";

export function PromoRows({ listing }: { listing: Listing }) {
  const t = useT();
  const text = useServiceText();
  const { user } = useSession();
  const [buying, setBuying] = useState<ServiceId | null>(null);

  const open = (service: ServiceId) => {
    if (user) setBuying(service);
    else navigate(`/giris?next=${encodeURIComponent(`/elan/${listing.id}`)}`);
  };

  return (
    <section className={styles.rows} aria-label={t("Ödənişli xidmətlər")}>
      {SERVICES.map((service) => (
        <button key={service.id} type="button" className={styles.row} onClick={() => open(service.id)}>
          <span className={styles.words}>
            <span className={styles.title}>{text.title(service.id)}</span>
            <span className={styles.text}>{text.short(service.id)}</span>
          </span>
          <span className={styles.price}>{t("{price}-dən", { price: text.price(service.options[0].price) })}</span>
          {service.id !== "bump" && <span className={[styles.tag, styles[service.id]].join(" ")}>{text.name(service.id)}</span>}
        </button>
      ))}
      {buying && <ServiceDialog listing={listing} service={buying} onClose={() => setBuying(null)} />}
    </section>
  );
}
