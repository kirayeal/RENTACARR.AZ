// The catalogue, laid out like Turbo.az's home: grey search band, then "PREMİUM ELANLAR",
// then the newest cars (or the search results), each list under its own light title band.
// A search adds Turbo's results layout: a heading with the count in the search band, then under
// "ELANLAR" a line with the count, "Axtarışı saxla" and the sort box.
import { useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { BookmarkPlus, CarFront, Info } from "lucide-react";
import { applyFilters, activeFilterCount, filtersToQuery, parseFilters, type Filters } from "../../shared/search.js";
import { manat } from "../lib/format";
import { navigate, useLocation } from "../lib/router";
import { useT } from "../i18n/i18n";
import { useCatalog } from "../state/catalog";
import { usePrefs } from "../state/prefs";
import { useToast } from "../state/toast";
import { Container } from "../components/layout/Container";
import { SearchPanel } from "../components/search/SearchPanel";
import { SortSelect } from "../components/search/SortSelect";
import { Banner } from "../components/layout/Banner";
import { ListingGrid } from "../components/listing/ListingGrid";
import { SectionHeader } from "../components/listing/SectionHeader";
import { Button, ButtonLink } from "../components/ui/Button";
import { Empty } from "../components/ui/Empty";
import { Skeleton } from "../components/ui/Skeleton";
import styles from "./HomePage.module.css";
import { usePageMeta } from "../lib/meta";

const PAGE = 24;

export function HomePage() {
  const t = useT();
  usePageMeta({});
  const { search } = useLocation();
  const { listings, demo, loading, error } = useCatalog();
  const prefs = usePrefs();
  const toast = useToast();
  const results = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(PAGE);

  const filters = useMemo(() => parseFilters(search), [search]);
  const searching = activeFilterCount(filters) > 0;
  const found = useMemo(() => applyFilters(listings, filters), [listings, filters]);
  const promoted = useMemo(() => found.filter((item) => item.promotion !== "standard").slice(0, 8), [found]);
  const recent = useMemo(
    () => prefs.recent.map((id) => listings.find((item) => item.id === id)).filter((item) => item !== undefined).slice(0, 4),
    [prefs.recent, listings],
  );
  const today = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return listings.filter((item) => item.createdAt && Date.parse(item.createdAt) >= start.getTime()).length;
  }, [listings]);

  const apply = (next: Filters) => {
    const query = filtersToQuery(next);
    navigate(query ? `/?${query}` : "/", { keepScroll: true });
    setShown(PAGE);
    window.requestAnimationFrame(() => results.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const describe = (f: Filters) =>
    [
      f.brand, f.model, f.city && t(f.city), f.category && t(f.category),
      f.priceMin && `${t("min.")} ${manat(Number(f.priceMin))}`,
      f.priceMax && `${t("maks.")} ${manat(Number(f.priceMax))}`,
      f.yearMin && `${f.yearMin}+`, f.transmission && t(f.transmission), f.fuel && t(f.fuel),
      f.noDeposit && t("Depozitsiz"),
    ].filter(Boolean).join(" · ") || t("Bütün elanlar");

  const save = () => {
    const result = prefs.saveSearch(describe(filters), filtersToQuery({ ...filters, sort: "promoted" }));
    toast(
      result === "saved" ? t("Axtarış saxlanıldı.") : result === "exists" ? t("Bu axtarış artıq saxlanılıb.") : t("Ən çox 5 axtarış saxlamaq olar."),
      result === "saved" ? "info" : "error",
    );
  };

  /** One list: a light band with the capitalised title, an optional line of tools, then the cards on the page colour. */
  const band = (id: string, title: string, body: ReactNode, extra: { ref?: Ref<HTMLElement>; link?: { to: string; label: string }; bar?: ReactNode } = {}) => (
    <section className={styles.section} ref={extra.ref} aria-labelledby={id}>
      <div className={styles.band}>
        <Container>
          <SectionHeader id={id} title={title} link={extra.link} />
        </Container>
      </div>
      {extra.bar && <Container className={styles.bar}>{extra.bar}</Container>}
      <Container className={styles.list}>{body}</Container>
    </section>
  );

  return (
    <>
      {!searching && <h1 className={styles.hidden}>{t("RENTACARR.AZ: Azərbaycanda avtomobil kirayəsi")}</h1>}
      <div className={styles.search}>
        <Container>
          <SearchPanel filters={filters} today={demo ? 0 : today} onApply={apply} />
          {searching && !loading && (
            <div className={styles.found}>
              <h1 className={styles.foundTitle}>{t("Avtomobil kirayəsi")}</h1>
              <span className={styles.foundCount}>{t("{n} elan", { n: found.length })}</span>
            </div>
          )}
        </Container>
      </div>

      {(demo && !loading) || (error && !demo) ? (
        <Container>
          {demo && !loading && (
            <div className={styles.notice} role="note">
              <Info size={18} aria-hidden="true" />
              <p>{t("Saytda hələ real elan yoxdur. Aşağıdakı avtomobillər nümunədir: qiymət və şərtlər real təklif deyil.")}</p>
              <ButtonLink to="/yeni-elan" size="sm" variant="secondary">
                {t("İlk elanı yerləşdir")}
              </ButtonLink>
            </div>
          )}
          {error && !demo && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </Container>
      ) : null}

      {loading ? (
        band("results-title", t("Elanlar"), <Skeleton cards={8} />)
      ) : (
        <>
          {!searching && promoted.length > 0 &&
            band("promoted-title", t("Premium elanlar"), <ListingGrid listings={promoted} eager={4} />)}
          {!searching && <Banner place="homeTop" />}

          {band(
            "results-title",
            searching ? t("Elanlar") : t("Son elanlar"),
            found.length === 0 ? (
              <Empty
                icon={<CarFront size={26} aria-hidden="true" />}
                title={t("Bu axtarışa uyğun avtomobil tapılmadı.")}
                text={t("Filtrlərin bir hissəsini silin və ya başqa şəhər seçin.")}
                action={<Button onClick={() => apply({ ...parseFilters(""), sort: filters.sort })}>{t("Filtrləri sıfırla")}</Button>}
              />
            ) : (
              <>
                <ListingGrid listings={found.slice(0, shown)} eager={searching || promoted.length === 0 ? 4 : 0} />
                {found.length > shown && (
                  <div className={styles.more}>
                    <Button onClick={() => setShown((n) => n + PAGE)}>
                      {t("Daha çox göstər")} ({found.length - shown})
                    </Button>
                  </div>
                )}
              </>
            ),
            {
              ref: results,
              bar: (
                <>
                  <p className={styles.total}>{t("{n} elan", { n: found.length })}</p>
                  <div className={styles.tools}>
                    {searching && (
                      <button type="button" className={styles.save} onClick={save}>
                        <BookmarkPlus className={styles.saveIcon} aria-hidden="true" />
                        {t("Axtarışı saxla")}
                      </button>
                    )}
                    <SortSelect value={filters.sort} onChange={(sort) => apply({ ...filters, sort })} />
                  </div>
                </>
              ),
            },
          )}
          <Banner place="homeBottom" />

          {!searching && recent.length > 0 &&
            band("recent-title", t("Son baxdıqlarınız"), <ListingGrid listings={recent} />, {
              link: { to: "/kabinet/baxilanlar", label: t("Hamısını göstər") },
            })}
        </>
      )}
    </>
  );
}
