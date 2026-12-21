// One owner's page: name, how many cars, cities, and every active listing they have.
import { useMemo } from "react";
import { Building2, UserRound } from "lucide-react";
import { manat } from "../lib/format";
import { useCatalog } from "../state/catalog";
import { useT } from "../i18n/i18n";
import { Container } from "../components/layout/Container";
import { ListingGrid } from "../components/listing/ListingGrid";
import { Skeleton } from "../components/ui/Skeleton";
import { summarizeOwners } from "./CompaniesPage";
import { NotFoundPage } from "./NotFoundPage";
import styles from "./CompanyPage.module.css";
import { usePageMeta } from "../lib/meta";

export function CompanyPage({ id }: { id: string }) {
  const t = useT();
  const { listings, loading } = useCatalog();
  const owner = useMemo(() => summarizeOwners(listings).find((item) => item.id === id), [listings, id]);

  usePageMeta({ title: owner ? `${owner.name} — ${t("avtomobil kirayəsi")}` : loading ? undefined : t("Səhifə tapılmadı"), noindex: !owner });

  if (loading)
    return (
      <Container className={styles.list}>
        <Skeleton cards={4} />
      </Container>
    );
  if (!owner) return <NotFoundPage />;

  return (
    <div className={styles.page}>
      <div className={styles.band}>
        <Container className={styles.head}>
          <span className={styles.avatar} aria-hidden="true">
            {owner.company ? <Building2 size={28} /> : <UserRound size={28} />}
          </span>
          <div className={styles.who}>
            <h1 className={styles.name}>{owner.name}</h1>
            <p className={styles.kind}>{owner.company ? t("Rentakar şirkəti") : t("Şəxsi sahib")}</p>
          </div>
          <dl className={styles.facts}>
            <div className={styles.fact}>
              <dt>{t("Avtomobil")}</dt>
              <dd>{owner.cars.length}</dd>
            </div>
            <div className={styles.fact}>
              <dt>{t("Qiymət")}</dt>
              <dd>{t("{price}-dan", { price: manat(owner.from) })}</dd>
            </div>
            <div className={styles.fact}>
              <dt>{t("Şəhər")}</dt>
              <dd>{owner.cities.map((city) => t(city)).join(", ")}</dd>
            </div>
          </dl>
        </Container>
      </div>
      <Container className={styles.list}>
        <ListingGrid listings={owner.cars} />
      </Container>
    </div>
  );
}
