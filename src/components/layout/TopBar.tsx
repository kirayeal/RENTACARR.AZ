// The thin light strip above the red header, laid out like Turbo.az's: grey links on the left;
// on the right the support contact, "Yardım", the other languages, favourites and the account link.
import { Link } from "../../lib/router";
import { setLanguage, useLanguage, useT } from "../../i18n/i18n";
import { LANGS } from "../../i18n/dictionary";
import { useSession } from "../../state/session";
import { usePrefs } from "../../state/prefs";
import { CONTACT_EMAIL } from "../../../shared/site.js";
import { HeartIcon } from "../ui/HeartIcon";
import { UserIcon } from "../ui/UserIcon";
import { Container } from "./Container";
import styles from "./TopBar.module.css";

export function TopBar() {
  const t = useT();
  const lang = useLanguage();
  const { user } = useSession();
  const { favorites } = usePrefs();
  const side = [
    { to: "/qaydalar", label: t("Kirayə qaydaları") },
    { to: "/mexfilik", label: t("Məxfilik siyasəti") },
  ];
  return (
    <div className={styles.bar}>
      <Container className={styles.inner}>
        <nav className={styles.side} aria-label={t("Məlumat")}>
          {side.map((item) => (
            <Link key={item.to} to={item.to} className={styles.sideLink}>
              {item.label}
            </Link>
          ))}
        </nav>
        <nav className={styles.links} aria-label={t("Hesab")}>
          <p className={styles.support}>
            {t("Dəstək:")}{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className={styles.supportLink}>
              {CONTACT_EMAIL}
            </a>
          </p>
          <Link to="/haqqinda" className={styles.link}>
            {t("Yardım")}
          </Link>
          {LANGS.filter((code) => code !== lang).map((code) => (
            <button key={code} type="button" className={styles.link} onClick={() => setLanguage(code)}>
              {code.toUpperCase()}
            </button>
          ))}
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
