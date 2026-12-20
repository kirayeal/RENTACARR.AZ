// Phones and tablets: the bar fixed to the bottom of a listing page (Turbo.az: 85px) with "Zəng et" and
// "WhatsApp". While it is shown the tab bar is hidden and the footer leaves room for it.
import { useEffect } from "react";
import { MessageCircle, Phone } from "lucide-react";
import type { Listing } from "../../lib/types";
import { useT } from "../../i18n/i18n";
import { useContact } from "./useContact";
import styles from "./ListingActionBar.module.css";

export function ListingActionBar({ listing, message }: { listing: Listing; message: string }) {
  const t = useT();
  const contact = useContact(listing, message);

  useEffect(() => {
    document.body.dataset.bottomBar = "listing";
    return () => {
      delete document.body.dataset.bottomBar;
    };
  }, []);

  if (!contact.available) return null;
  return (
    <div className={styles.bar}>
      <a className={styles.call} href={contact.tel ?? undefined}>
        <Phone size={20} aria-hidden="true" />
        {t("Zəng et")}
      </a>
      <a className={styles.message} href={contact.whatsapp ?? undefined} target="_blank" rel="noopener noreferrer">
        <MessageCircle size={20} aria-hidden="true" />
        {t("WhatsApp")}
      </a>
    </div>
  );
}
