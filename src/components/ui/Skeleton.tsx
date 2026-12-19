import styles from "./Skeleton.module.css";

/** Grey placeholders in the shape of listing cards while the catalogue loads. */
export function Skeleton({ cards = 8 }: { cards?: number }) {
  return (
    <ul className={styles.grid} aria-hidden="true">
      {Array.from({ length: cards }, (_, i) => (
        <li key={i} className={styles.card}>
          <span className={styles.photo} />
          <span className={styles.line} />
          <span className={styles.lineShort} />
        </li>
      ))}
    </ul>
  );
}
