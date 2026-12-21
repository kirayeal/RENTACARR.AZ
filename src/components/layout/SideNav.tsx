// The section menu of the cabinet and the admin panel, measured on Turbo.az's cabinet.
// Phone and tablet: a scrolling row of round icons with a caption under each.
// Computer: "bar" is Turbo's white menu bar above the content (cabinet); "column" is a menu beside it (admin).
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

export function SideNav({ label, items, layout }: { label: string; items: SideNavItem[]; layout: "bar" | "column" }) {
  return (
    <nav className={layout === "bar" ? styles.bar : styles.column} aria-label={label}>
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
    </nav>
  );
}
