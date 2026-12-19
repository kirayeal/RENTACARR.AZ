// The red header bar: logo, main sections and the lime "New listing" button (Turbo.az layout).
import { CirclePlus, Scale } from "lucide-react";
import { Link, useRoute } from "../../lib/router";
import { useT } from "../../i18n/i18n";
import { usePrefs } from "../../state/prefs";
import { Container } from "./Container";
import { Logo } from "./Logo";
import styles from "./Header.module.css";

export function Header() {
  const t = useT();
  const route = useRoute();
  const { compare } = usePrefs();
  const nav = [
    { to: "/", label: t("Bütün elanlar"), active: route.page === "home" },
    { to: "/sirketler", label: t("Rentakar şirkətləri"), active: route.page === "companies" || route.page === "company" },
    { to: "/qaydalar", label: t("Kirayə qaydaları"), active: route.page === "info" && route.topic === "qaydalar" },
  ];
  return (
    <header className={styles.header}>
      <Container className={styles.inner}>
        <Logo tone="onRed" />
        <nav className={styles.nav} aria-label={t("Əsas bölmələr")}>
          {nav.map((item) => (
            <Link key={item.to} to={item.to} className={[styles.link, item.active && styles.active].filter(Boolean).join(" ")} aria-current={item.active ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className={styles.actions}>
          {compare.length > 0 && (
            <Link to="/muqayise" className={styles.compare}>
              <Scale size={18} aria-hidden="true" />
              <span className={styles.compareText}>{t("Müqayisə")}</span>
              <span className={styles.count}>{compare.length}</span>
            </Link>
          )}
          <Link to="/yeni-elan" className={styles.newListing}>
            <CirclePlus aria-hidden="true" />
            <span>{t("Yeni elan")}</span>
          </Link>
        </div>
      </Container>
    </header>
  );
}
