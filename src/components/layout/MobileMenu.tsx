// Phones and tablets: the menu that slides in from the left when the header's menu button is pressed.
// It holds what the desktop header and the thin top bar show: sections, account links and the language.
import { useEffect, useRef } from "react";
import { Heart, LayoutGrid, Plus, Scale, Shield, User, Wallet, X } from "lucide-react";
import { Link, useLocation } from "../../lib/router";
import { useModal } from "../../lib/useModal";
import { setLanguage, useLanguage, useT } from "../../i18n/i18n";
import { LANGS } from "../../i18n/dictionary";
import { useSession } from "../../state/session";
import { usePrefs } from "../../state/prefs";
import { Logo } from "./Logo";
import { useMainNav } from "./useMainNav";
import styles from "./MobileMenu.module.css";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pathname } = useLocation();
  // Close after moving to another page.
  useEffect(() => onClose(), [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return open ? <MenuPanel onClose={onClose} /> : null;
}

function MenuPanel({ onClose }: { onClose: () => void }) {
  const t = useT();
  const lang = useLanguage();
  const { user } = useSession();
  const { favorites, compare } = usePrefs();
  const nav = useMainNav();
  const panel = useRef<HTMLDivElement>(null);
  useModal(panel, onClose);

  return (
    <div className={styles.layer}>
      <button type="button" className={styles.shade} aria-label={t("Bağla")} onClick={onClose} />
      <div className={styles.panel} role="dialog" aria-modal="true" aria-label={t("Menyu")} ref={panel}>
        <div className={styles.head}>
          <Logo tone="compact" />
          <button type="button" className={styles.close} aria-label={t("Bağla")} onClick={onClose}>
            <X aria-hidden="true" />
          </button>
        </div>
        <Link to="/yeni-elan" className={styles.primary}>
          <Plus aria-hidden="true" />
          {t("Yeni elan")}
        </Link>
        <nav aria-label={t("Əsas bölmələr")}>
          <ul className={styles.list}>
            {nav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={item.active ? styles.itemActive : styles.item} aria-current={item.active ? "page" : undefined}>
                  <LayoutGrid aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className={styles.list}>
          <li>
            <Link to={user ? "/kabinet" : "/giris"} className={styles.item}>
              <User aria-hidden="true" />
              {user ? t("Kabinet") : t("Giriş")}
            </Link>
          </li>
          {user && (
            <li>
              <Link to="/kabinet/balans" className={styles.item}>
                <Wallet aria-hidden="true" />
                {t("Balans")}
              </Link>
            </li>
          )}
          <li>
            <Link to="/kabinet/secilmisler" className={styles.item}>
              <Heart aria-hidden="true" />
              {t("Seçilmişlər")}
              {favorites.length > 0 && <span className={styles.count}>{favorites.length}</span>}
            </Link>
          </li>
          {compare.length > 0 && (
            <li>
              <Link to="/muqayise" className={styles.item}>
                <Scale aria-hidden="true" />
                {t("Müqayisə")}
                <span className={styles.count}>{compare.length}</span>
              </Link>
            </li>
          )}
          {user?.isAdmin && (
            <li>
              <Link to="/admin" className={styles.item}>
                <Shield aria-hidden="true" />
                {t("İdarəetmə")}
              </Link>
            </li>
          )}
        </ul>
        <div className={styles.langs} role="group" aria-label={t("Dil")}>
          {LANGS.map((code) => (
            <button key={code} type="button" className={code === lang ? styles.langActive : styles.lang} aria-pressed={code === lang} onClick={() => setLanguage(code)}>
              {code.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
