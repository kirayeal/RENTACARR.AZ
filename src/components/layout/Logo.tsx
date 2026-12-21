// RENTACARR.AZ's own marks. The header shows the name as a bold wordmark, as Turbo.az shows its name;
// the rounded square with the "R" monogram is the site icon (favicon) and the mark of the pinned title bar.
import { Link } from "../../lib/router";
import { SITE_NAME } from "../../../shared/site.js";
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
 * The wordmark linking home.
 * tone "onRed": the red desktop header (18px white).
 * tone "compact": the white phone header and menu (17px red).
 * no tone: the sign-in window (24px red).
 */
export function Logo({ tone }: { tone?: "onRed" | "compact" }) {
  return (
    <Link to="/" className={[styles.logo, tone && styles[tone]].filter(Boolean).join(" ")}>
      {SITE_NAME}
    </Link>
  );
}
