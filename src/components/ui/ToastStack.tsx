import type { ToastItem } from "../../state/toast";
import styles from "./ToastStack.module.css";

export function ToastStack({ items }: { items: ToastItem[] }) {
  return (
    <div className={styles.stack} role="status" aria-live="polite">
      {items.map((item) => (
        <p key={item.id} className={[styles.toast, item.tone === "error" && styles.error].filter(Boolean).join(" ")}>
          {item.text}
        </p>
      ))}
    </div>
  );
}
