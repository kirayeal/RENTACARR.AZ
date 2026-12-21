// A titled group of choices in the listing form (chips, colour circles): 16px title 14px above them,
// an error line under them.
import type { ReactNode } from "react";
import styles from "./FormGroup.module.css";

interface Props {
  label?: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}

export function FormGroup({ label, required, error, children }: Props) {
  return (
    <fieldset className={styles.group}>
      {label && (
        <legend className={styles.legend}>
          {label}
          {required && <span className={styles.star} aria-hidden="true">*</span>}
        </legend>
      )}
      {children}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
