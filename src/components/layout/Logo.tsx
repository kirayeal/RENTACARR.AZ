// RENTACARR.AZ's own mark: a red tile with a car seen from the front, and the name.
import { Link } from "../../lib/router";
import styles from "./Logo.module.css";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={[styles.mark, className].filter(Boolean).join(" ")} viewBox="0 0 32 32" aria-hidden="true">
      <rect className={styles.tile} width="32" height="32" rx="7" />
      <path className={styles.car} d="M10.4 8.5h11.2c.8 0 1.5.5 1.8 1.2l1.9 4.8H6.7l1.9-4.8c.3-.7 1-1.2 1.8-1.2Z" />
      <rect className={styles.car} x="5" y="14" width="22" height="8" rx="2.4" />
      <rect className={styles.car} x="7" y="21" width="4" height="3.5" rx="1.2" />
      <rect className={styles.car} x="21" y="21" width="4" height="3.5" rx="1.2" />
      <circle className={styles.lamp} cx="9.4" cy="18" r="1.6" />
      <circle className={styles.lamp} cx="22.6" cy="18" r="1.6" />
      <rect className={styles.lamp} x="13" y="17.2" width="6" height="1.6" rx=".8" />
    </svg>
  );
}

/** tone "onRed" is for the red header: white tile and white word. */
export function Logo({ tone }: { tone?: "onRed" }) {
  return (
    <Link to="/" className={[styles.logo, tone === "onRed" && styles.onRed].filter(Boolean).join(" ")} aria-label="RENTACARR.AZ">
      <LogoMark />
      <span className={styles.word}>
        RENTACARR<span className={styles.tld}>.AZ</span>
      </span>
    </Link>
  );
}
