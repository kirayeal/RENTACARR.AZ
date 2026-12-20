// Footer, measured on Turbo.az: link groups, the popular brands grid (computer only), contact and the legal line.
import { Mail } from "lucide-react";
import { Link } from "../../lib/router";
import { useT } from "../../i18n/i18n";
import { Container } from "./Container";
import { Logo } from "./Logo";
import styles from "./Footer.module.css";
import { CONTACT_EMAIL, SITE_NAME } from "../../../shared/site.js";
import { POPULAR_BRANDS } from "../../../shared/catalog.js";
import { filtersToQuery } from "../../../shared/search.js";

export function Footer() {
  const t = useT();

  const groups = [
    {
      title: t("Kataloq"),
      links: [
        { to: "/", label: t("Bütün elanlar") },
        { to: "/sirketler", label: t("Rentakar şirkətləri") },
        { to: "/muqayise", label: t("Müqayisə") },
        { to: "/yeni-elan", label: t("Yeni elan") },
      ],
    },
    {
      title: t("Hesab"),
      links: [
        { to: "/giris", label: t("Giriş və qeydiyyat") },
        { to: "/kabinet", label: t("Kabinet") },
        { to: "/kabinet/secilmisler", label: t("Seçilmişlər") },
        { to: "/kabinet/axtarislar", label: t("Saxlanmış axtarışlar") },
      ],
    },
    {
      title: t("Məlumat"),
      links: [
        { to: "/haqqinda", label: t("Necə işləyir?") },
        { to: "/xidmetler", label: t("Ödənişli xidmətlər") },
        { to: "/qaydalar", label: t("Kirayə qaydaları") },
        { to: "/mexfilik", label: t("Məxfilik") },
      ],
    },
  ];

  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.top}>
          <div className={styles.block}>
            <Logo />
            <p className={styles.about}>{t("Rentakar şirkətləri və şəxsi sahiblərdən günlük və aylıq avtomobil kirayəsi.")}</p>
          </div>
          {groups.map((group) => (
            <nav key={group.title} className={styles.block} aria-label={group.title}>
              <h2 className={styles.title}>{group.title}</h2>
              <ul className={styles.links}>
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={styles.link}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className={styles.block}>
            <h2 className={styles.title}>{t("Əlaqə")}</h2>
            <a className={styles.contact} href={`mailto:${CONTACT_EMAIL}`}>
              <Mail aria-hidden="true" />
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
        <nav className={styles.brands} aria-label={t("Populyar markalar")}>
          <h2 className={styles.title}>{t("Populyar markalar")}</h2>
          <ul className={styles.brandGrid}>
            {POPULAR_BRANDS.map((brand) => (
              <li key={brand}>
                <Link to={`/?${filtersToQuery({ brand })}`} className={styles.brand}>
                  {brand}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.bottom}>
          <p className={styles.legal}>© {new Date().getFullYear()} {SITE_NAME}</p>
          <p className={styles.legal}>{t("Elanların məzmununa və kirayə şərtlərinə elan sahibləri cavabdehdir.")}</p>
        </div>
      </Container>
    </footer>
  );
}
