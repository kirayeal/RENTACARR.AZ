// Footer, Turbo.az structure: the mark and one line about the site, link columns, then a thin legal line.
import { Mail } from "lucide-react";
import { Link } from "../../lib/router";
import { useT } from "../../i18n/i18n";
import { Container } from "./Container";
import { Logo } from "./Logo";
import styles from "./Footer.module.css";
import { CONTACT_EMAIL } from "../../../shared/site.js";


export function Footer() {
  const t = useT();

  const columns = [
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
        { to: "/qaydalar", label: t("Kirayə qaydaları") },
        { to: "/mexfilik", label: t("Məxfilik") },
      ],
    },
  ];

  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.grid}>
          <div className={styles.about}>
            <Logo />
            <p className={styles.text}>{t("Rentakar şirkətləri və şəxsi sahiblərdən günlük və aylıq avtomobil kirayəsi.")}</p>
          </div>
          {columns.map((column) => (
            <nav key={column.title} className={styles.column} aria-label={column.title}>
              <h2 className={styles.heading}>{column.title}</h2>
              <ul className={styles.links}>
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={styles.link}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className={styles.column}>
            <h2 className={styles.heading}>{t("Əlaqə")}</h2>
            <a className={styles.mail} href={`mailto:${CONTACT_EMAIL}`}>
              <Mail aria-hidden="true" />
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
        <div className={styles.bottom}>
          <p className={styles.legal}>© {new Date().getFullYear()} RENTACARR.AZ</p>
          <p className={styles.legal}>{t("Elanların məzmununa və kirayə şərtlərinə elan sahibləri cavabdehdir.")}</p>
        </div>
      </Container>
    </footer>
  );
}
