// The site header, measured from Turbo.az.
// Computers (>= 1024px): red bar with the logo, sections and the green "Yeni elan" button.
// Phones and tablets (< 1024px): white bar with a menu button, the red logo and a search shortcut;
// the menu opens the MobileMenu drawer. Both bars are in the page and CSS shows the right one.
import { useState } from "react";
import { CirclePlus, Menu, Scale, Search } from "lucide-react";
import { Link, useRoute } from "../../lib/router";
import { useT } from "../../i18n/i18n";
import { usePrefs } from "../../state/prefs";
import { Container } from "./Container";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { useMainNav } from "./useMainNav";
import styles from "./Header.module.css";

export function Header() {
  const t = useT();
  const route = useRoute();
  const { compare } = usePrefs();
  const nav = useMainNav();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className={styles.header}>
      <div className={styles.desktop}>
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
                <span>{t("Müqayisə")}</span>
                <span className={styles.count}>{compare.length}</span>
              </Link>
            )}
            <Link to="/yeni-elan" className={styles.newListing}>
              <CirclePlus aria-hidden="true" />
              <span>{t("Yeni elan")}</span>
            </Link>
          </div>
        </Container>
      </div>

      <div className={styles.mobile}>
        <button type="button" className={styles.burger} aria-label={t("Menyu")} aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
          <Menu aria-hidden="true" />
        </button>
        <Logo tone="compact" />
        <Link to={route.page === "home" ? "/#axtaris" : "/"} className={styles.iconButton} aria-label={t("Axtarış")}>
          <Search aria-hidden="true" />
        </Link>
      </div>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
