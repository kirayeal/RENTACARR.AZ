// RENTACARR.AZ's own mark: a rounded square with a geometric "R" monogram, and the name as a wordmark.
import { Link } from "../../lib/router";
import styles from "./Logo.module.css";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={[styles.mark, className].filter(Boolean).join(" ")} viewBox="0 0 32 32" aria-hidden="true">
      <rect className={styles.tile} width="32" height="32" rx="8" />
      <path
        className={styles.letter}
        fillRule="evenodd"
        d="M9 7h7.6a5.6 5.6 0 0 1 1.9 10.86L23.6 25h-4.7l-4.6-6.9H13V25H9Zm4 3.5v4.3h3.5a2.15 2.15 0 0 0 0-4.3Z"
      />
    </svg>
  );
}

/**
 * tone "onRed": the red desktop header (white tile, red letter, white word).
 * tone "compact": the white phone header (17px red word, smaller mark).
 */
export function Logo({ tone }: { tone?: "onRed" | "compact" }) {
  return (
    <Link to="/" className={[styles.logo, tone && styles[tone]].filter(Boolean).join(" ")} aria-label="RENTACARR.AZ">
      <LogoMark />
      <span className={styles.word}>
        RENTACARR<span className={styles.tld}>.AZ</span>
      </span>
    </Link>
  );
}
