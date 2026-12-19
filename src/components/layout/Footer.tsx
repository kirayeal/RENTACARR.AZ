// Footer: popular brands with how many cars each has, site sections, rules and contact.
import { useMemo } from "react";
import { Link } from "../../lib/router";
import { useT } from "../../i18n/i18n";
import { useCatalog } from "../../state/catalog";
import { filtersToQuery } from "../../../shared/search.js";
import { Container } from "./Container";
import { Logo } from "./Logo";
import styles from "./Footer.module.css";

export const CONTACT_EMAIL = "rentacarr.az@gmail.com";

export function Footer() {
  const t = useT();
  const { listings } = useCatalog();
  const brands = useMemo(() => {
    const counts = new Map<string, number>();
    for (const listing of listings) if (!listing.paused) counts.set(listing.brand, (counts.get(listing.brand) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 12);
  }, [listings]);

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
        {brands.length > 0 && (
          <section className={styles.brands} aria-labelledby="footer-brands">
            <h2 className={styles.heading} id="footer-brands">
              {t("Markalar")}
            </h2>
            <ul className={styles.brandList}>
              {brands.map(([brand, count]) => (
                <li key={brand}>
                  <Link to={`/?${filtersToQuery({ brand })}`} className={styles.brand}>
                    <span>{brand}</span>
                    <span className={styles.brandCount}>{count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className={styles.grid}>
          <div className={styles.about}>
            <Logo />
            <p className={styles.text}>
              {t("Rentakar şirkətləri və şəxsi sahiblərdən günlük, həftəlik və aylıq avtomobil kirayəsi.")}
            </p>
            <a className={styles.mail} href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </div>
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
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
        </div>
        <p className={styles.legal}>
          © {new Date().getFullYear()} RENTACARR.AZ · {t("Elanların məzmununa və kirayə şərtlərinə elan sahibləri cavabdehdir.")}
        </p>
      </Container>
    </footer>
  );
}
