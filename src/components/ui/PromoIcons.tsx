// RENTACARR.AZ's own VIP and Premium marks (drawn here, 15 × 13 like the marks on Turbo.az cards).
// VIP: a cut diamond. Premium: a crown. Colours come from --rc-vip and --rc-gold.
// An empty label makes the mark decorative (next to a text that already says VIP or Premium).
import styles from "./PromoIcons.module.css";

const a11y = (label: string) => (label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const });

export function VipIcon({ label = "VIP" }: { label?: string }) {
  return (
    <svg className={styles.vip} viewBox="0 0 15 13" {...a11y(label)}>
      <path d="M3.4 0h8.2L15 4.2 7.5 13 0 4.2Z" />
      <path className={styles.facet} d="M0 4.2h15M5 4.2 7.5 13 10 4.2M3.4 0 5 4.2 7.5 0 10 4.2 11.6 0" />
    </svg>
  );
}

export function PremiumIcon({ label = "Premium" }: { label?: string }) {
  return (
    <svg className={styles.premium} viewBox="0 0 15 13" {...a11y(label)}>
      <path d="M0 2.5 4 6l3.5-6L11 6l4-3.5-1.6 8.3H1.6ZM1.6 11.8h11.8V13H1.6Z" />
    </svg>
  );
}
