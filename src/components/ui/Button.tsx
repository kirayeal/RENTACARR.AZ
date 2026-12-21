import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "../../lib/router";
import styles from "./Button.module.css";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "pay" | "topUp" | "session" | "auth" | "authAlt" | "form";
type Size = "md" | "sm";

interface Common {
  variant?: Variant;
  size?: Size;
  wide?: boolean;
  icon?: ReactNode;
  children?: ReactNode;
}

const classes = ({ variant = "secondary", size = "md", wide }: Common, iconOnly: boolean) =>
  [styles.button, styles[variant], size === "sm" && styles.small, wide && styles.wide, iconOnly && styles.iconOnly]
    .filter(Boolean)
    .join(" ");

/** The one button style on the site. Icon-only buttons must have an aria-label. */
export function Button({ variant, size, wide, icon, children, type = "button", ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={classes({ variant, size, wide }, !children)} {...rest}>
      {icon}
      {children}
    </button>
  );
}

/** A link that looks like a button. Internal paths go through the router; full URLs open normally. */
export function ButtonLink({
  to, variant, size, wide, icon, children, external, ...rest
}: Common & { to: string; external?: boolean; "aria-label"?: string; target?: string; rel?: string }) {
  const className = classes({ variant, size, wide }, !children);
  if (external)
    return (
      <a href={to} className={className} {...rest}>
        {icon}
        {children}
      </a>
    );
  return (
    <Link to={to} className={className} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
