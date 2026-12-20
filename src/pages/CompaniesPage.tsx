// Rental companies on the site: how many cars each has, from what price, in which cities.
import { useMemo } from "react";
import { Building2, ChevronRight } from "lucide-react";
import { manat } from "../lib/format";
import { Link } from "../lib/router";
import type { Listing } from "../lib/types";
import { useCatalog } from "../state/catalog";
import { useT } from "../i18n/i18n";
import { Container } from "../components/layout/Container";
import { Empty } from "../components/ui/Empty";
import { Skeleton } from "../components/ui/Skeleton";
import styles from "./CompaniesPage.module.css";
import { usePageMeta } from "../lib/meta";
import { PAGES } from "../../shared/seo.js";

export interface OwnerSummary {
  id: string;
  name: string;
  company: boolean;
  cars: Listing[];
  from: number;
  cities: string[];
}

/** Active listings grouped by owner, the biggest fleets first. */
export function summarizeOwners(listings: Listing[]): OwnerSummary[] {
  const owners = new Map<string, OwnerSummary>();
  for (const car of listings) {
    if (car.paused || car.status !== "active") continue;
    const owner = owners.get(car.ownerId) ?? { id: car.ownerId, name: car.owner, company: car.company, cars: [], from: car.price, cities: [] };
    owner.cars.push(car);
    owner.from = Math.min(owner.from, car.price);
    if (!owner.cities.includes(car.city)) owner.cities.push(car.city);
    owners.set(car.ownerId, owner);
  }
  return [...owners.values()].sort((a, b) => b.cars.length - a.cars.length || a.name.localeCompare(b.name));
}

export function CompaniesPage() {
  const t = useT();
  const { listings, loading } = useCatalog();
  const companies = useMemo(() => summarizeOwners(listings).filter((owner) => owner.company), [listings]);

  usePageMeta({ title: t("Rentakar şirkətləri"), description: PAGES["/sirketler"].description });

  return (
    <div className={styles.page}>
      <div className={styles.band}>
        <Container>
          <h1 className={styles.title}>{t("Rentakar şirkətləri")}</h1>
          {!loading && <span className={styles.count}>{t("{n} şirkət", { n: companies.length })}</span>}
        </Container>
      </div>
      <Container className={styles.list}>
        {loading ? (
          <Skeleton cards={4} />
        ) : companies.length === 0 ? (
          <Empty icon={<Building2 size={26} aria-hidden="true" />} title={t("Hələ şirkət elanı yoxdur.")} />
        ) : (
          <ul className={styles.grid}>
            {companies.map((company) => (
              <li key={company.id}>
                <Link to={`/sirket/${encodeURIComponent(company.id)}`} className={styles.card}>
                  <span className={styles.avatar} aria-hidden="true">
                    <Building2 size={22} />
                  </span>
                  <span className={styles.body}>
                    <span className={styles.name}>{company.name}</span>
                    <span className={styles.meta}>
                      {t("{n} avtomobil", { n: company.cars.length })} · {t("{price}-dan", { price: manat(company.from) })}
                    </span>
                    <span className={styles.cities}>{company.cities.map((city) => t(city)).join(", ")}</span>
                  </span>
                  <ChevronRight size={18} aria-hidden="true" className={styles.arrow} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </div>
  );
}
