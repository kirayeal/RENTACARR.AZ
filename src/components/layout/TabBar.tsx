// Phones and tablets: the five main places at the bottom of the screen, within thumb reach.
import { Heart, Home, Plus, Search, User } from "lucide-react";
import { Link, useRoute } from "../../lib/router";
import { useT } from "../../i18n/i18n";
import { useSession } from "../../state/session";
import styles from "./TabBar.module.css";

export function TabBar() {
  const t = useT();
  const route = useRoute();
  const { user } = useSession();
  // A listing page shows its own call / message bar here instead (ListingActionBar).
  if (route.page === "listing") return null;
  const items = [
    { to: "/", icon: Home, label: t("Əsas"), active: route.page === "home" },
    { to: "/sirketler", icon: Search, label: t("Şirkətlər"), active: route.page === "companies" || route.page === "company" },
    { to: "/yeni-elan", icon: Plus, label: t("Elan ver"), active: route.page === "new", accent: true },
    { to: "/kabinet/secilmisler", icon: Heart, label: t("Seçilmişlər"), active: route.page === "cabinet" && route.tab === "secilmisler" },
    {
      to: user ? "/kabinet" : "/giris",
      icon: User,
      label: user ? t("Kabinet") : t("Giriş"),
      active: (route.page === "cabinet" && route.tab !== "secilmisler") || route.page === "login" || route.page === "admin",
    },
  ];
  return (
    <nav className={styles.bar} aria-label={t("Əsas bölmələr")}>
      {items.map(({ to, icon: Icon, label, active, accent }) => (
        <Link key={label} to={to} className={[styles.item, active && styles.active].filter(Boolean).join(" ")} aria-current={active ? "page" : undefined}>
          <span className={[styles.icon, accent && styles.accent].filter(Boolean).join(" ")}>
            <Icon size={20} aria-hidden="true" />
          </span>
          <span className={styles.label}>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
