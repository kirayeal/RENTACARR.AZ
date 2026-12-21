// Body colour picker of the listing form: 48px circles, the chosen one ringed in blue (Turbo.az "Rəng").
// Each circle's colour is a token in base.css (--rc-car-<id>), so no colour is written here.
import { useId, type CSSProperties } from "react";
import { COLORS } from "../../../../shared/catalog.js";
import { useT } from "../../../i18n/i18n";
import { FormGroup } from "./FormGroup";
import styles from "./Swatches.module.css";

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function Swatches({ label, value, onChange }: Props) {
  const t = useT();
  const name = useId();
  return (
    <FormGroup label={label}>
      <div className={styles.list}>
        {COLORS.map((color) => (
          <label key={color.id} className={styles.swatch} title={t(color.name)} style={{ "--swatch": `var(--rc-car-${color.id})` } as CSSProperties}>
            <input
              className={styles.input}
              type="radio"
              name={name}
              value={color.name}
              checked={value === color.name}
              onChange={() => onChange(color.name)}
              onClick={() => value === color.name && onChange("")}
              aria-label={t(color.name)}
            />
          </label>
        ))}
      </div>
    </FormGroup>
  );
}
