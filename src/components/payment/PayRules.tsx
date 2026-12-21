// The line under every pay button: paying means agreeing to the paid-services rules.
import { Link } from "../../lib/router";
import { useT } from "../../i18n/i18n";
import styles from "./PayRules.module.css";

export function PayRules() {
  const t = useT();
  return (
    <p className={styles.rules}>
      {t("Ödəniş etməklə")}{" "}
      <Link to="/xidmetler" className={styles.link}>
        {t("ödənişli xidmətlərin qaydalarını")}
      </Link>{" "}
      {t("qəbul edirsiniz.")}
    </p>
  );
}
