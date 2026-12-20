// /xidmetler: the paid services (İrəli çək, VIP, Premium) with their price lists and how to buy them.
// Prices come from shared/services.js; buying happens from the cabinet or the listing page.
import { type ReactNode } from "react";
import { ArrowUp } from "lucide-react";
import { SERVICES, type ServiceId } from "../../shared/services.js";
import { useT } from "../i18n/i18n";
import { Container } from "../components/layout/Container";
import { useServiceText } from "../components/payment/serviceText";
import { ButtonLink } from "../components/ui/Button";
import { PremiumIcon, VipIcon } from "../components/ui/PromoIcons";
import styles from "./ServicesPage.module.css";
import { usePageMeta } from "../lib/meta";
import { PAGES } from "../../shared/seo.js";

const ICONS: Record<ServiceId, ReactNode> = {
  bump: <ArrowUp size={18} aria-hidden="true" />,
  vip: <VipIcon label="" />,
  premium: <PremiumIcon label="" />,
};

export function ServicesPage() {
  const t = useT();
  const text = useServiceText();

  usePageMeta({ title: t("Ödənişli xidmətlər"), description: PAGES["/xidmetler"].description });

  return (
    <Container className={styles.page}>
      <h1 className={styles.title}>{t("Ödənişli xidmətlər")}</h1>
      <p className={styles.lead}>{t("Elanınızı daha çox adam görsün: axtarışda yuxarı qaldırın, VIP və ya Premium bölməsinə çıxarın.")}</p>
      <div className={styles.services}>
        {SERVICES.map((service) => (
          <section key={service.id} className={styles.service} aria-labelledby={`service-${service.id}`}>
            <h2 id={`service-${service.id}`} className={styles.name}>
              <span className={styles.icon}>{ICONS[service.id]}</span>
              {text.name(service.id)}
            </h2>
            <p className={styles.about}>{text.about(service.id)}</p>
            <table className={styles.prices}>
              <tbody>
                {service.options.map((option, index) => (
                  <tr key={index} className={styles.priceRow}>
                    <td className={styles.term}>{text.term(option)}</td>
                    <td className={styles.price}>{text.price(option.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>
      <section className={styles.how}>
        <h2 className={styles.howTitle}>{t("Necə almaq olar?")}</h2>
        <ol className={styles.steps}>
          <li>{t("Kabinetdə «Elanlarım» bölməsini açın.")}</li>
          <li>{t("Aktiv elanın altında «İrəli çək», «VIP et» və ya «Premium et» düyməsini seçin.")}</li>
          <li>{t("Müddəti və ödəniş üsulunu seçib ödənişi təsdiqləyin.")}</li>
        </ol>
        <p className={styles.note}>{t("Onlayn ödəniş hələ qoşulmayıb. Heç bir məbləğ tutulmayıb, balansınız dəyişməyib.")}</p>
        <ButtonLink to="/kabinet/elanlar" variant="pay">
          {t("Elanlarıma keç")}
        </ButtonLink>
      </section>
    </Container>
  );
}
