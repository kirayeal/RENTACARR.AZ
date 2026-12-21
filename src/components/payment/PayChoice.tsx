// The rows of a payment window: a caption, then white rows with a round radio (Turbo.az payment window).
import type { ReactNode } from "react";
import styles from "./PayChoice.module.css";

/** A captioned list of choices ("Müddət", "Ödəniş üsulu"). */
export function PayGroup({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.caption}>{caption}</legend>
      <div className={styles.rows}>{children}</div>
    </fieldset>
  );
}

/** One choice: radio, label and, on the right, a price or card marks. */
export function PayChoice({ name, checked, onChange, disabled, children, aside }: {
  name: string; checked: boolean; onChange: () => void; disabled?: boolean; children: ReactNode; aside?: ReactNode;
}) {
  return (
    <label className={styles.row}>
      <input type="radio" className={styles.radio} name={name} checked={checked} onChange={onChange} disabled={disabled} />
      <span className={styles.label}>{children}</span>
      {aside && <span className={styles.aside}>{aside}</span>}
    </label>
  );
}
