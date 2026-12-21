// Round choice buttons of the listing form (Turbo.az: Mühərrik, Sürətlər qutusu, Yerlərin sayı, Təchizat).
// One choice (radio) or several (checkbox); `round` draws 44px circles for short values such as seat counts.
import { useId } from "react";
import { FormGroup } from "./FormGroup";
import styles from "./Chips.module.css";

interface Option<T extends string> {
  value: T;
  label: string;
}

interface Common<T extends string> {
  label?: string;
  required?: boolean;
  error?: string;
  options: Option<T>[];
  round?: boolean;
}

function Group<T extends string>({ label, required, error, options, round, multiple, checked, onToggle }: Common<T> & { multiple: boolean; checked: (value: T) => boolean; onToggle: (value: T) => void }) {
  const name = useId();
  return (
    <FormGroup label={label} required={required} error={error}>
      <div className={styles.list}>
        {options.map((option) => (
          <label key={option.value} className={round ? `${styles.chip} ${styles.round}` : styles.chip}>
            <input
              className={styles.input}
              type={multiple ? "checkbox" : "radio"}
              name={name}
              value={option.value}
              checked={checked(option.value)}
              onChange={() => onToggle(option.value)}
            />
            <span className={styles.text}>{option.label}</span>
          </label>
        ))}
      </div>
    </FormGroup>
  );
}

export function Chips<T extends string>({ value, onChange, ...rest }: Common<T> & { value: T; onChange: (value: T) => void }) {
  return <Group {...rest} multiple={false} checked={(v) => v === value} onToggle={onChange} />;
}

export function MultiChips<T extends string>({ values, onChange, ...rest }: Common<T> & { values: T[]; onChange: (values: T[]) => void }) {
  return (
    <Group
      {...rest}
      multiple
      checked={(v) => values.includes(v)}
      onToggle={(v) => onChange(values.includes(v) ? values.filter((x) => x !== v) : [...values, v])}
    />
  );
}
