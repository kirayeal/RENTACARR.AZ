import { useT } from "../../i18n/i18n";
import { SORTS } from "../../../shared/search.js";
import { ChevronIcon } from "../ui/ChevronIcon";
import styles from "./SortSelect.module.css";

const LABELS: Record<string, string> = {
  promoted: "Əvvəlcə VIP",
  newest: "Tarixə görə",
  priceAsc: "Əvvəlcə ucuz",
  priceDesc: "Əvvəlcə bahalı",
  yearDesc: "Buraxılış ili",
};

/** Turbo.az's sort box: the chosen order in a rounded box with a thin blue chevron, no caption beside it. */
export function SortSelect({ value, onChange }: { value: string; onChange: (sort: string) => void }) {
  const t = useT();
  return (
    <span className={styles.sort}>
      <select className={styles.select} aria-label={t("Sırala")} value={value} onChange={(e) => onChange(e.target.value)}>
        {SORTS.map((sort) => (
          <option key={sort} value={sort}>
            {t(LABELS[sort])}
          </option>
        ))}
      </select>
      <ChevronIcon className={styles.arrow} />
    </span>
  );
}
