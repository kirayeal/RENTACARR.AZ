import type { ReactNode } from "react";
import styles from "./Badge.module.css";

export type BadgeTone = "premium" | "vip" | "company" | "neutral" | "success" | "warning" | "danger" | "dark";

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={[styles.badge, styles[tone]].join(" ")}>{children}</span>;
}
