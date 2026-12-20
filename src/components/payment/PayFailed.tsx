// What a payment window shows after an attempt: with no provider connected, always "Ödəniş alınmadı".
import { CircleX } from "lucide-react";
import { ApiError } from "../../lib/api";
import { useT } from "../../i18n/i18n";
import styles from "./PayFailed.module.css";

/** A refused attempt: `unavailable` when no provider is connected (402), otherwise the server's reason. */
export type Failure = { unavailable: true } | { unavailable: false; reason: string };

export function toFailure(error: unknown): Failure {
  return error instanceof ApiError && error.status === 402
    ? { unavailable: true }
    : { unavailable: false, reason: (error as Error).message };
}

export function PayFailed({ failure }: { failure: Failure }) {
  const t = useT();
  return (
    <div className={styles.box} role="alert">
      <CircleX className={styles.icon} aria-hidden="true" />
      <p className={styles.title}>{t("Ödəniş alınmadı")}</p>
      {!failure.unavailable && <p className={styles.text}>{failure.reason}</p>}
      <p className={styles.note}>{t("Onlayn ödəniş hələ qoşulmayıb. Heç bir məbləğ tutulmayıb, balansınız dəyişməyib.")}</p>
    </div>
  );
}
