import { useT } from "../../i18n/i18n";
import { SORTS } from "../../../shared/search.js";
import styles from "./SortSelect.module.css";

const LABELS: Record<string, string> = {
  promoted: "Əvvəlcə Premium və VIP",
  newest: "Əvvəlcə yenilər",
  priceAsc: "Əvvəlcə ucuz",
  priceDesc: "Əvvəlcə bahalı",
  yearDesc: "Buraxılış ili: yenilər",
};

export function SortSelect({ value, onChange }: { value: string; onChange: (sort: string) => void }) {
  const t = useT();
  return (
    <label className={styles.sort}>
      <span className={styles.label}>{t("Sırala")}:</span>
      <select className={styles.select} value={value} onChange={(e) => onChange(e.target.value)}>
        {SORTS.map((sort) => (
          <option key={sort} value={sort}>
            {t(LABELS[sort])}
          </option>
        ))}
      </select>
    </label>
  );
}
