import type { ReactNode } from "react";
import styles from "./SpecTable.module.css";

/** Label and value rows (Şəhər — Bakı, Buraxılış ili — 2021 …), two columns on wide screens. */
export function SpecTable({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className={styles.table}>
      {rows.map(([label, value]) => (
        <div key={label} className={styles.row}>
          <dt className={styles.label}>{label}</dt>
          <dd className={styles.value}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
