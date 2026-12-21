// The paid services under the listing sidebar card (Turbo.az). Computers: three 100px tiles in a row, each
// with the service name, its icon and the lowest price in blue ("3.00-dən"). Phones and tablets: full-width
// rows with the title, a one-line promise, the price in a blue pill and, for VIP and Premium, a corner tag.
// A click opens the purchase window; visitors who are not signed in go to sign-in.
import { useState, type ReactNode } from "react";
import { SERVICES, type ServiceId } from "../../../shared/services.js";
import { navigate } from "../../lib/router";
import type { Listing } from "../../lib/types";
import { useT } from "../../i18n/i18n";
import { useSession } from "../../state/session";
import { ArrowUpIcon } from "../ui/ArrowUpIcon";
import { PremiumIcon, VipIcon } from "../ui/PromoIcons";
import { ServiceDialog } from "../payment/ServiceDialog";
import { useServiceText } from "../payment/serviceText";
import styles from "./PromoRows.module.css";

const ICONS: Record<ServiceId, ReactNode> = {
  bump: <ArrowUpIcon className={styles.bump} />,
  vip: <VipIcon />,
  premium: <PremiumIcon />,
};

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
      {SERVICES.map((service) => {
        const lowest = service.options[0].price;
        return (
          <button key={service.id} type="button" className={styles.row} onClick={() => open(service.id)}>
            <span className={styles.name}>
              {text.name(service.id)}
              <span className={styles.icon}>{ICONS[service.id]}</span>
            </span>
            <span className={styles.from}>{t("{price}-dən", { price: lowest.toFixed(2) })}</span>
            <span className={styles.words}>
              <span className={styles.title}>{text.title(service.id)}</span>
              <span className={styles.text}>{text.short(service.id)}</span>
            </span>
            <span className={styles.price}>{t("{price}-dən", { price: text.price(lowest) })}</span>
            {service.id !== "bump" && <span className={[styles.tag, styles[service.id]].join(" ")}>{text.name(service.id)}</span>}
          </button>
        );
      })}
      {buying && <ServiceDialog listing={listing} service={buying} onClose={() => setBuying(null)} />}
    </section>
  );
}
