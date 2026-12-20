// One banner place (see src/content/banners.ts). Each place is shown only where Turbo.az has it:
// the listing sidebar on computers, the catalogue places on phones and tablets.
import { BANNERS, type BannerPlace } from "../../content/banners";
import { useT } from "../../i18n/i18n";
import { Link } from "../../lib/router";
import styles from "./Banner.module.css";

export function Banner({ place }: { place: BannerPlace }) {
  const t = useT();
  const banner = BANNERS[place];
  const Icon = banner.icon;
  return (
    <aside className={[styles.place, styles[place]].join(" ")} aria-label={t("Reklam")}>
      <Link to={banner.to} className={[styles.banner, styles[banner.tone]].join(" ")}>
        <span className={styles.icon}>
          <Icon size={22} aria-hidden="true" />
        </span>
        <span className={styles.words}>
          <span className={styles.title}>{t(banner.title)}</span>
          <span className={styles.text}>{t(banner.text)}</span>
        </span>
        <span className={styles.action}>{t(banner.action)}</span>
      </Link>
    </aside>
  );
}
