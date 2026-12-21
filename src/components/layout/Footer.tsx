// Footer in Turbo.az's two layouts.
// Computer: a contact bar, every brand with its listing count (7 columns), a row of links and the red legal strip.
// Phone and tablet: link groups, the contact address and the legal line, each block split by a thin line.
import { useMemo } from "react";
import { Link } from "../../lib/router";
import { useT } from "../../i18n/i18n";
import { useCatalog } from "../../state/catalog";
import { MailIcon } from "../ui/MailIcon";
import { Container } from "./Container";
import styles from "./Footer.module.css";
import { CONTACT_EMAIL, SITE_NAME } from "../../../shared/site.js";
import { BRANDS } from "../../../shared/catalog.js";
import { filtersToQuery } from "../../../shared/search.js";

const AD_MAIL = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Reklam")}`;

export function Footer() {
  const t = useT();
  const { listings, demo } = useCatalog();

  // Listing count per brand; sample listings are not counted.
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    if (!demo) for (const listing of listings) map.set(listing.brand, (map.get(listing.brand) ?? 0) + 1);
    return map;
  }, [listings, demo]);

  const info = [
    { to: "/qaydalar", label: t("Kirayə qaydaları") },
    { to: "/mexfilik", label: t("Məxfilik siyasəti") },
    { to: "/haqqinda", label: t("Necə işləyir?") },
    { to: "/xidmetler", label: t("Ödənişli xidmətlər") },
    { to: "/sirketler", label: t("Rentakar şirkətləri") },
  ];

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
    { title: t("Məlumat"), links: info.slice(0, 4) },
  ];

  const disclaimer = t("Saytın administrasiyası elanların məzmununa və kirayə şərtlərinə görə məsuliyyət daşımır.");
  const copyright = `© ${new Date().getFullYear()} ${SITE_NAME}`;

  return (
    <footer className={styles.footer}>
      {/* Computer */}
      <div className={styles.bar}>
        <Container className={styles.barInner}>
          <a className={styles.barLink} href={AD_MAIL}>
            {t("Reklam yerləşdirin")}
          </a>
          <a className={styles.barLink} href={`mailto:${CONTACT_EMAIL}`}>
            <MailIcon className={styles.mailIcon} />
            {CONTACT_EMAIL}
          </a>
        </Container>
      </div>
      <Container className={styles.brands}>
        <nav aria-label={t("Markalar")}>
          <ul className={styles.brandList}>
            {BRANDS.filter((brand) => brand !== "Digər").map((brand) => (
              <li key={brand} className={styles.brandItem}>
                <Link to={`/?${filtersToQuery({ brand })}`} className={styles.brand}>
                  <span className={styles.brandName}>{brand}</span>
                  {counts.has(brand) && <span className={styles.brandCount}>({counts.get(brand)})</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
      <div className={styles.row}>
        <Container>
          <nav aria-label={t("Məlumat")}>
            <ul className={styles.rowLinks}>
              {info.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={styles.rowLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </div>
      <div className={styles.strip}>
        <Container className={styles.stripInner}>
          <p className={styles.disclaimer}>{disclaimer}</p>
          <p>{copyright}</p>
        </Container>
      </div>

      {/* Phone and tablet */}
      <Container className={styles.phone}>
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
            {CONTACT_EMAIL}
          </a>
        </div>
        <div className={styles.legal}>
          <p>{copyright}</p>
          <p>{disclaimer}</p>
        </div>
      </Container>
    </footer>
  );
}
