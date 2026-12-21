// Rental companies on the site, laid out like Turbo.az's dealer list: a title, a filter row
// (city, name, sort) and three cards per row with the fleet size, prices, cities and the phone.
import { useMemo, useState } from "react";
import { ArrowDownUp, Building2, ChevronDown, Search } from "lucide-react";
import { manat } from "../lib/format";
import { Link } from "../lib/router";
import type { Listing } from "../lib/types";
import { useCatalog } from "../state/catalog";
import { useT } from "../i18n/i18n";
import { CITIES } from "../../shared/catalog.js";
import { foldText } from "../../shared/search.js";
import { Combobox } from "../components/ui/Combobox";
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
  /** Car classes in the fleet, e.g. Premium, Biznes. */
  classes: string[];
  /** At least one car is rented without a deposit. */
  noDeposit: boolean;
  /** The first phone number found on the owner's listings ("" for sample listings). */
  phone: string;
}

/** Active listings grouped by owner, the biggest fleets first. */
export function summarizeOwners(listings: Listing[]): OwnerSummary[] {
  const owners = new Map<string, OwnerSummary>();
  for (const car of listings) {
    if (car.paused || car.status !== "active") continue;
    const owner = owners.get(car.ownerId) ?? { id: car.ownerId, name: car.owner, company: car.company, cars: [], from: car.price, cities: [], classes: [], noDeposit: false, phone: "" };
    owner.cars.push(car);
    owner.from = Math.min(owner.from, car.price);
    if (!owner.cities.includes(car.city)) owner.cities.push(car.city);
    if (!owner.classes.includes(car.type)) owner.classes.push(car.type);
    owner.noDeposit ||= !car.deposit;
    owner.phone ||= car.phone;
    owners.set(car.ownerId, owner);
  }
  return [...owners.values()].sort((a, b) => b.cars.length - a.cars.length || a.name.localeCompare(b.name));
}

const SORTS = ["fleet", "name", "price"] as const;
type Sort = (typeof SORTS)[number];

/** The phone button of a card: shows the number on the first press, calls on the second. */
function PhoneButton({ owner }: { owner: OwnerSummary }) {
  const t = useT();
  const [shown, setShown] = useState(false);
  if (!owner.phone)
    return (
      <Link to={`/sirket/${encodeURIComponent(owner.id)}`} className={styles.button}>
        {t("Elanlara bax")}
      </Link>
    );
  return shown ? (
    <a href={`tel:${owner.phone.replace(/\s/g, "")}`} className={styles.button}>
      {owner.phone}
    </a>
  ) : (
    <button type="button" className={styles.button} onClick={() => setShown(true)}>
      {t("Nömrəni göstər")}
    </button>
  );
}

export function CompaniesPage() {
  const t = useT();
  const { listings, loading } = useCatalog();
  const [city, setCity] = useState("");
  const [name, setName] = useState("");
  const [sort, setSort] = useState<Sort>("fleet");
  const [noDeposit, setNoDeposit] = useState(false);

  const companies = useMemo(() => summarizeOwners(listings).filter((owner) => owner.company), [listings]);
  const shown = useMemo(() => {
    const query = foldText(name);
    const list = companies.filter((owner) => (!city || owner.cities.includes(city)) && (!noDeposit || owner.noDeposit) && (!query || foldText(owner.name).includes(query)));
    if (sort === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name, "az"));
    if (sort === "price") return [...list].sort((a, b) => a.from - b.from);
    return list;
  }, [companies, city, name, sort, noDeposit]);

  usePageMeta({ title: t("Rentakar şirkətləri"), description: PAGES["/sirketler"].description });

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{t("Şirkətlər")}</h1>
      <div className={styles.filters}>
        <div className={styles.city}>
          <Combobox hideLabel label={t("Şəhər")} placeholder={t("Şəhər")} value={city} options={CITIES} allLabel={t("Sıfırla")} onChange={setCity} noMatch={t("Heç nə tapılmadı")} display={t} />
        </div>
        <label className={styles.search}>
          <Search aria-hidden="true" className={styles.searchIcon} />
          <span className={styles.hidden}>{t("Şirkətin adı")}</span>
          <input className={styles.searchInput} placeholder={t("Şirkətin adı")} value={name} maxLength={60} onChange={(event) => setName(event.target.value)} />
        </label>
        <button type="button" className={[styles.chip, noDeposit && styles.chipOn].filter(Boolean).join(" ")} aria-pressed={noDeposit} onClick={() => setNoDeposit((on) => !on)}>
          {t("Depozitsiz")}
        </button>
        <label className={styles.sort}>
          <ArrowDownUp aria-hidden="true" className={styles.sortIcon} />
          <span className={styles.hidden}>{t("Sıralama")}</span>
          <select className={styles.sortSelect} value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
            <option value="fleet">{t("Adi sıralama")}</option>
            <option value="name">{t("Ada görə")}</option>
            <option value="price">{t("Ucuzdan bahaya")}</option>
          </select>
          <ChevronDown aria-hidden="true" className={styles.sortChevron} />
        </label>
      </div>

      {loading ? (
        <Skeleton cards={3} />
      ) : shown.length === 0 ? (
        <Empty icon={<Building2 size={26} aria-hidden="true" />} title={companies.length === 0 ? t("Hələ şirkət elanı yoxdur.") : t("Heç nə tapılmadı")} />
      ) : (
        <ul className={styles.grid}>
          {shown.map((company) => (
            <li key={company.id} className={styles.card}>
              <div className={styles.head}>
                <span className={styles.logo} aria-hidden="true">
                  {company.name.trim().charAt(0).toUpperCase()}
                </span>
                <div className={styles.who}>
                  <Link to={`/sirket/${encodeURIComponent(company.id)}`} className={styles.name}>
                    {company.name}
                  </Link>
                  <span className={styles.count}>{t("{n} elan", { n: company.cars.length })}</span>
                </div>
              </div>
              <p className={styles.about}>
                {t("{classes} sinif avtomobillərin kirayəsi. Qiymətlər gündə {price}-dan.", { classes: company.classes.map((item) => t(item)).join(", "), price: manat(company.from) })}
              </p>
              <p className={styles.place}>{company.cities.map((item) => t(item)).join(", ")}</p>
              <PhoneButton owner={company} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
