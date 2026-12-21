// The header of the new and edit listing pages, measured from Turbo.az's new-listing page: a white bar with a
// menu button, the red name, the main sections, then favourites and the account button at the right. The menu
// button opens the same MobileMenu drawer as the phone header; below 1024px the sections are left to it.
import { useState } from "react";
import { Heart, Menu } from "lucide-react";
import { Link } from "../../lib/router";
import { useT } from "../../i18n/i18n";
import { useSession } from "../../state/session";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { useMainNav } from "./useMainNav";
import styles from "./FormHeader.module.css";

export function FormHeader() {
  const t = useT();
  const { user } = useSession();
  const nav = useMainNav();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <button type="button" className={styles.burger} aria-label={t("Menyu")} aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
          <Menu aria-hidden="true" />
        </button>
        <Logo tone="compact" />
        <nav className={styles.nav} aria-label={t("Əsas bölmələr")}>
          {nav.map((item) => (
            <Link key={item.to} to={item.to} className={styles.link} aria-current={item.active ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link to="/kabinet/secilmisler" className={styles.favorites} aria-label={t("Seçilmişlər")}>
          <Heart className={styles.heart} strokeWidth={1.8} aria-hidden="true" />
        </Link>
        <Link to={user ? "/kabinet" : "/giris"} className={styles.account}>
          {user ? t("Kabinet") : t("Giriş")}
        </Link>
      </div>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
