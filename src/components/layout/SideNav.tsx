// The section menu of the cabinet and the admin panel: a column on computers, a scrolling row on phones.
import type { ReactNode } from "react";
import { Link } from "../../lib/router";
import styles from "./SideNav.module.css";

export interface SideNavItem {
  to: string;
  label: string;
  icon: ReactNode;
  count?: number;
  active: boolean;
}

export function SideNav({ label, items, footer }: { label: string; items: SideNavItem[]; footer?: ReactNode }) {
  return (
    <nav className={styles.nav} aria-label={label}>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.to}>
            <Link to={item.to} className={item.active ? styles.itemActive : styles.item} aria-current={item.active ? "page" : undefined} keepScroll>
              <span className={styles.icon}>{item.icon}</span>
              <span className={styles.label}>{item.label}</span>
              {item.count !== undefined && item.count > 0 && <span className={styles.count}>{item.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
      {footer && <div className={styles.footer}>{footer}</div>}
    </nav>
  );
}
