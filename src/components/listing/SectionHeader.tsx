import type { ReactNode } from "react";
import styles from "./SectionHeader.module.css";

/** A list's title on the left ("Premium elanlar · 8"), its tools on the right. */
export function SectionHeader({ title, count, children, id, as: Heading = "h2" }: { title: string; count?: number; children?: ReactNode; id?: string; as?: "h1" | "h2" }) {
  return (
    <div className={styles.head}>
      <Heading className={styles.title} id={id}>
        {title}
        {count !== undefined && <span className={styles.count}>{count}</span>}
      </Heading>
      {children && <div className={styles.tools}>{children}</div>}
    </div>
  );
}
