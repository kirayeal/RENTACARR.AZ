// Pick the dates, see days × daily price. It books nothing: the dates go into the WhatsApp message.
import { CalendarDays } from "lucide-react";
import { daysBetween, isoDay, manat } from "../../lib/format";
import { useT } from "../../i18n/i18n";
import { TextField } from "../ui/Field";
import styles from "./RentalCalculator.module.css";

export interface Dates {
  from: string;
  to: string;
}

export function defaultDates(): Dates {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  const end = new Date(start);
  end.setDate(start.getDate() + 3);
  return { from: isoDay(start), to: isoDay(end) };
}

export function RentalCalculator({ price, dates, onChange }: { price: number; dates: Dates; onChange: (dates: Dates) => void }) {
  const t = useT();
  const today = isoDay(new Date());
  const days = daysBetween(dates.from, dates.to);
  const valid = dates.from >= today && days > 0;

  const setFrom = (from: string) => {
    if (dates.to > from) return onChange({ from, to: dates.to });
    const next = new Date(from + "T12:00:00");
    next.setDate(next.getDate() + 1);
    onChange({ from, to: isoDay(next) });
  };

  return (
    <section className={styles.box} aria-labelledby="calc-title">
      <h2 className={styles.title} id="calc-title">
        <CalendarDays size={18} aria-hidden="true" />
        {t("Kirayə müddətini hesabla")}
      </h2>
      <div className={styles.dates}>
        <TextField type="date" label={t("Götürmə tarixi")} min={today} value={dates.from} onChange={(e) => setFrom(e.target.value)} />
        <TextField type="date" label={t("Qaytarma tarixi")} min={dates.from} value={dates.to} onChange={(e) => onChange({ ...dates, to: e.target.value })} />
      </div>
      {valid ? (
        <p className={styles.total}>
          <span className={styles.formula}>
            {t("{n} gün", { n: days })} × {manat(price)}
          </span>
          <strong className={styles.sum}>{manat(days * price)}</strong>
        </p>
      ) : (
        <p className={styles.warning} role="status">
          {t("Qaytarma tarixi götürmə tarixindən sonra olmalıdır.")}
        </p>
      )}
      <p className={styles.note}>
        {t("Təxmini məbləğdir: depozit və əlavə xidmətlər daxil deyil. Yekun qiyməti sahibi ilə dəqiqləşdirin.")}
      </p>
    </section>
  );
}
