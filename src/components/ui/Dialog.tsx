// A modal window: Escape or the × closes it, focus stays inside while it is open.
import { useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useModal } from "../../lib/useModal";
import styles from "./Dialog.module.css";

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  closeLabel: string;
  /** "payment": Turbo.az's payment window, full screen on phones, 455px wide on computers. */
  variant?: "default" | "payment";
}

export function Dialog({ title, onClose, children, footer, closeLabel, variant = "default" }: Props) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);

  useModal(panel, onClose);

  return (
    <div className={styles.backdrop} onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className={[styles.panel, variant === "payment" && styles.payment].filter(Boolean).join(" ")} role="dialog" aria-modal="true" aria-labelledby={id} ref={panel}>
        <header className={styles.head}>
          <h2 className={styles.title} id={id}>
            {title}
          </h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label={closeLabel}>
            <X size={20} />
          </button>
        </header>
        <div className={styles.body}>{children}</div>
        {footer && <footer className={styles.foot}>{footer}</footer>}
      </div>
    </div>
  );
}
