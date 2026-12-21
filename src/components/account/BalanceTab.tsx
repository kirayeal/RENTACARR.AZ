// /kabinet/balans: the balance (always 0 AZN while no payment provider is connected), the top-up button
// and the history of payment attempts, laid out like Turbo.az's cabinet balance page.
import { useState } from "react";
import { Wallet } from "lucide-react";
import { fullDate } from "../../lib/format";
import { useT } from "../../i18n/i18n";
import { useSession } from "../../state/session";
import { usePaymentHistory } from "../../state/payments";
import { useServiceText } from "../payment/serviceText";
import { TopUpDialog } from "../payment/TopUpDialog";
import { Button } from "../ui/Button";
import { Empty } from "../ui/Empty";
import styles from "./BalanceTab.module.css";

export function BalanceTab() {
  const t = useT();
  const text = useServiceText();
  const { user } = useSession();
  const history = usePaymentHistory(user?.id);
  const [toppingUp, setToppingUp] = useState(false);

  return (
    <div className={styles.balance}>
      <h2 className={styles.title}>{t("Balans")}</h2>
      <div className={styles.tiles}>
        <div className={styles.tile}>
          <p className={styles.label}>{t("Əsas balans")}</p>
          <p className={styles.value}>0 AZN</p>
          <div className={styles.topUp}>
            <Button variant="topUp" wide onClick={() => setToppingUp(true)}>
              {t("Balansı artır")}
            </Button>
          </div>
        </div>
        <div className={styles.tile}>
          <p className={styles.label}>{t("Bonus balans")}</p>
          <p className={styles.value}>0 AZN</p>
          <p className={styles.hint}>{t("Bonuslar ödənişli xidmətlərə xərclənir.")}</p>
        </div>
      </div>

      <h3 className={styles.subtitle}>{t("Əməliyyatlar")}</h3>
      {history.length === 0 ? (
        <Empty icon={<Wallet size={26} aria-hidden="true" />} title={t("Əməliyyat yoxdur")} text={t("Balans artırdıqda və xidmət aldıqda burada görünəcək.")} />
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>{t("Tarix")}</th>
                <th className={styles.th}>{t("Əməliyyat")}</th>
                <th className={styles.th}>{t("Məbləğ")}</th>
                <th className={styles.th}>{t("Status")}</th>
              </tr>
            </thead>
            <tbody>
              {history.map((row) => (
                <tr key={row.id} className={styles.tr}>
                  <td className={styles.td}>{fullDate(row.at)}</td>
                  <td className={styles.td}>
                    {row.kind === "topUp" ? t("Balansın artırılması") : `${text.name(row.serviceId ?? "bump")}${row.listingName ? ` · ${row.listingName}` : ""}`}
                  </td>
                  <td className={styles.td}>{row.amount} AZN</td>
                  <td className={[styles.td, styles.failed].join(" ")}>{t("uğursuz")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {toppingUp && <TopUpDialog onClose={() => setToppingUp(false)} />}
    </div>
  );
}
