// Topping up the balance, laid out like Turbo.az's window: ready amounts as round chips, an own amount,
// card payment and the blue pay button. No payment provider is connected, so it ends with "Ödəniş alınmadı".
import { useState } from "react";
import { TOP_UP_AMOUNTS, TOP_UP_MAX, TOP_UP_MIN } from "../../../shared/services.js";
import { api } from "../../lib/api";
import { useT } from "../../i18n/i18n";
import { useSession } from "../../state/session";
import { recordPayment } from "../../state/payments";
import { Button } from "../ui/Button";
import { Dialog } from "../ui/Dialog";
import { CardMarks } from "./CardMarks";
import { PayChoice, PayGroup } from "./PayChoice";
import { PayFailed, toFailure, type Failure } from "./PayFailed";
import { PayRules } from "./PayRules";
import styles from "./TopUpDialog.module.css";

export function TopUpDialog({ onClose }: { onClose: () => void }) {
  const t = useT();
  const { user } = useSession();
  const [amount, setAmount] = useState(String(TOP_UP_AMOUNTS[1]));
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<Failure | null>(null);
  const value = Number(amount);
  const valid = Number.isInteger(value) && value >= TOP_UP_MIN && value <= TOP_UP_MAX;

  const pay = async () => {
    setBusy(true);
    try {
      await api.pay({ kind: "topUp", amount: value, method: "card" });
    } catch (error) {
      const failure = toFailure(error);
      // Only a real attempt (no provider) goes into the history; a form mistake does not.
      if (user && failure.unavailable) recordPayment(user.id, { kind: "topUp", amount: value, method: "card" });
      setFailed(failure);
    } finally {
      setBusy(false);
    }
  };

  const footer = failed ? (
    <Button variant="pay" wide onClick={onClose}>
      {t("Bağla")}
    </Button>
  ) : (
    <div className={styles.foot}>
      <Button variant="pay" wide disabled={busy || !valid} onClick={pay}>
        {busy ? t("Gözləyin…") : t("Ödə: {amount}", { amount: `${valid ? value : 0} AZN` })}
      </Button>
      <PayRules />
    </div>
  );

  return (
    <Dialog variant="payment" title={t("Balansı artır")} onClose={onClose} closeLabel={t("Bağla")} footer={footer}>
      {failed ? (
        <PayFailed failure={failed} />
      ) : (
        <div className={styles.body}>
          <fieldset className={styles.amounts}>
            <legend className={styles.caption}>{t("Məbləğ")}</legend>
            <div className={styles.chips}>
              {TOP_UP_AMOUNTS.map((item) => (
                <label key={item} className={styles.chip}>
                  <input type="radio" name="amount" className={styles.chipInput} checked={amount === String(item)} onChange={() => setAmount(String(item))} />
                  <span className={styles.chipText}>{item} AZN</span>
                </label>
              ))}
            </div>
            <label className={styles.own}>
              <span className={styles.ownLabel}>{t("Başqa məbləğ")}</span>
              <span className={styles.ownField}>
                <input
                  className={styles.ownInput}
                  inputMode="numeric"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value.replace(/\D/g, "").slice(0, 4))}
                  aria-invalid={!valid}
                />
                <span className={styles.ownUnit}>AZN</span>
              </span>
            </label>
            {!valid && <p className={styles.error}>{t("Məbləğ {min}–{max} AZN arasında olmalıdır.", { min: TOP_UP_MIN, max: TOP_UP_MAX })}</p>}
          </fieldset>
          <PayGroup caption={t("Ödəniş üsulu")}>
            <PayChoice name="method" checked onChange={() => undefined} aside={<CardMarks />}>
              {t("Bank kartı")}
            </PayChoice>
          </PayGroup>
        </div>
      )}
    </Dialog>
  );
}
