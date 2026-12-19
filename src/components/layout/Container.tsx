import type { ReactNode } from "react";
import styles from "./Container.module.css";

/** The centred page column (1200px wide on computers, full width with side padding on phones). */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={[styles.container, className].filter(Boolean).join(" ")}>{children}</div>;
}
