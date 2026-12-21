// One section of the listing form: a framed box with an 18px title and, on the right, a short note
// such as the characters left.
import type { ReactNode } from "react";
import styles from "./FormBox.module.css";

interface Props {
  id: string;
  /** Without a title the box is named for screen readers only (the first box of the form). */
  title?: string;
  label?: string;
  required?: boolean;
  aside?: ReactNode;
  children: ReactNode;
}

export function FormBox({ id, title, label, required, aside, children }: Props) {
  return (
    <section className={styles.box} aria-labelledby={title ? id : undefined} aria-label={title ? undefined : label}>
      {title && (
        <div className={styles.head}>
          <h2 className={styles.title} id={id}>
            {title}
            {required && <span className={styles.star} aria-hidden="true">*</span>}
          </h2>
          {aside && <span className={styles.aside}>{aside}</span>}
        </div>
      )}
      <div className={styles.body}>{children}</div>
    </section>
  );
}
