// The white card of the new and edit listing pages (Turbo.az form card): a centred title with a small line
// under it and an action on the right ("Sıfırla"). On a computer the title bar pins to the top of the window
// once the card's head has scrolled away.
import { useRef, type ReactNode } from "react";
import { usePinned } from "../../../lib/usePinned";
import styles from "./FormCard.module.css";

interface Props {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}

export function FormCard({ title, subtitle, action, children }: Props) {
  const headRef = useRef<HTMLDivElement>(null);
  const pin = usePinned(headRef);
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.place} ref={headRef}>
          <div className={pin.pinned ? `${styles.head} ${styles.pinned}` : styles.head}>
            <div className={styles.headInner}>
              <div className={styles.titles}>
                <h1 className={styles.title}>{title}</h1>
                {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
              </div>
              {action && <div className={styles.action}>{action}</div>}
            </div>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
