// RENTACARR.AZ's own VIP and Premium marks (drawn here, 15 × 13 like the marks on Turbo.az cards).
// VIP: a rounded gem with a white V. Premium: a solid crown. Colours come from --rc-vip and --rc-gold.
// An empty label makes the mark decorative (next to a text that already says VIP or Premium).
import styles from "./PromoIcons.module.css";

const a11y = (label: string) => (label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const });

export function VipIcon({ label = "VIP" }: { label?: string }) {
  return (
    <svg className={styles.vip} viewBox="0 0 15 13" {...a11y(label)}>
      <path className={styles.shape} d="M3.7 1h7.6l2.8 3.7-6.6 7.4L.9 4.7Z" />
      <path className={styles.letter} d="m5.4 3.7 2.1 4.6 2.1-4.6" />
    </svg>
  );
}

export function PremiumIcon({ label = "Premium" }: { label?: string }) {
  return (
    <svg className={styles.premium} viewBox="0 0 15 13" {...a11y(label)}>
      <path className={styles.shape} d="m1.4 3.6 3.4 3L7.5 1.2l2.7 5.4 3.4-3-1.4 8.4H2.8Z" />
    </svg>
  );
}
