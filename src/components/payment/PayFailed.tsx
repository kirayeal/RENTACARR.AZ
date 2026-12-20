// What a payment window shows after an attempt: with no provider connected, always "Ödəniş alınmadı".
import { CircleX } from "lucide-react";
import { useT } from "../../i18n/i18n";
import styles from "./PayFailed.module.css";

export function PayFailed({ message }: { message: string }) {
  const t = useT();
  return (
    <div className={styles.box} role="alert">
      <CircleX className={styles.icon} aria-hidden="true" />
      <p className={styles.title}>{t("Ödəniş alınmadı")}</p>
      <p className={styles.text}>{message}</p>
      <p className={styles.note}>{t("Onlayn ödəniş hələ qoşulmayıb. Heç bir məbləğ tutulmayıb, balansınız dəyişməyib.")}</p>
    </div>
  );
}
