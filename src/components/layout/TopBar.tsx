// The thin light strip above the header: language, favourites and the account link.
import { Link } from "../../lib/router";
import { setLanguage, useLanguage, useT } from "../../i18n/i18n";
import { LANGS } from "../../i18n/dictionary";
import { useSession } from "../../state/session";
import { usePrefs } from "../../state/prefs";
import { HeartIcon } from "../ui/HeartIcon";
import { UserIcon } from "../ui/UserIcon";
import { Container } from "./Container";
import styles from "./TopBar.module.css";

export function TopBar() {
  const t = useT();
  const lang = useLanguage();
  const { user } = useSession();
  const { favorites } = usePrefs();
  return (
    <div className={styles.bar}>
      <Container className={styles.inner}>
        <p className={styles.tagline}>{t("Azərbaycanda avtomobil kirayəsi")}</p>
        <nav className={styles.links} aria-label={t("Hesab")}>
          <div className={styles.langs} role="group" aria-label={t("Dil")}>
            {LANGS.map((code) => (
              <button
                key={code}
                type="button"
                className={[styles.lang, code === lang && styles.langActive].filter(Boolean).join(" ")}
                aria-pressed={code === lang}
                onClick={() => setLanguage(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
          <Link to="/kabinet/secilmisler" className={styles.link}>
            <HeartIcon className={styles.heart} />
            <span>{t("Seçilmişlər")}</span>
            {favorites.length > 0 && <span className={styles.count}>{favorites.length}</span>}
          </Link>
          <Link to={user ? "/kabinet" : "/giris"} className={styles.link}>
            <UserIcon className={styles.user} />
            <span>{user ? t("Kabinet") : t("Giriş")}</span>
          </Link>
          {user?.isAdmin && (
            <Link to="/admin" className={styles.link}>
              {t("İdarəetmə")}
            </Link>
          )}
        </nav>
      </Container>
    </div>
  );
}
