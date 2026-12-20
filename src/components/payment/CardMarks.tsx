// Small marks for the bank cards the payment window accepts. Drawn as plain lettering, not the card brands' logos.
import styles from "./CardMarks.module.css";

const CARDS = ["VISA", "Mastercard", "Maestro"];

export function CardMarks() {
  return (
    <span className={styles.marks}>
      {CARDS.map((name) => (
        <span key={name} className={styles.mark}>
          {name}
        </span>
      ))}
    </span>
  );
}
