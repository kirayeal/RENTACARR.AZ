// One car: photos, price, the owner's contact, every property, description, rental terms and a calculator.
import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Heart, Pencil, Scale, Share2 } from "lucide-react";
import { api } from "../lib/api";
import { fullDate, manat, number } from "../lib/format";
import { Link } from "../lib/router";
import type { Listing } from "../lib/types";
import { filtersToQuery } from "../../shared/search.js";
import { useCatalog } from "../state/catalog";
import { usePrefs } from "../state/prefs";
import { useSession } from "../state/session";
import { useToast } from "../state/toast";
import { Container } from "../components/layout/Container";
import { Gallery } from "../components/listing/Gallery";
import { ContactCard } from "../components/listing/ContactCard";
import { SpecTable } from "../components/listing/SpecTable";
import { RentalCalculator, defaultDates } from "../components/listing/RentalCalculator";
import { ListingGrid } from "../components/listing/ListingGrid";
import { SectionHeader } from "../components/listing/SectionHeader";
import { useListingText } from "../components/listing/useListingText";
import { Badge } from "../components/ui/Badge";
import { Button, ButtonLink } from "../components/ui/Button";
import { Empty } from "../components/ui/Empty";
import { NotFoundPage } from "./NotFoundPage";
import styles from "./ListingPage.module.css";

export function ListingPage({ id }: { id: string }) {
  const { find, listings, loading } = useCatalog();
  const [fetched, setFetched] = useState<Listing | null | undefined>(undefined);
  const fromCatalog = find(id);

  useEffect(() => {
    if (loading || fromCatalog) return;
    let alive = true;
    api
      .listing(id)
      .then(({ listing }) => alive && setFetched(listing))
      .catch(() => alive && setFetched(null));
    return () => {
      alive = false;
    };
  }, [id, loading, fromCatalog]);

  const listing = fromCatalog ?? fetched;
  if (loading || listing === undefined) return <div className={styles.page} />;
  if (!listing) return <NotFoundPage what="listing" />;
  return <ListingView listing={listing} all={listings} />;
}

function ListingView({ listing, all }: { listing: Listing; all: Listing[] }) {
  const { t, specs, place, promotion } = useListingText();
  const prefs = usePrefs();
  const toast = useToast();
  const { user } = useSession();
  const [dates, setDates] = useState(defaultDates);

  useEffect(() => {
    prefs.remember(listing.id);
    document.title = `${listing.name}, ${listing.year} — ${manat(listing.price)} / ${t("gün")} | RENTACARR.AZ`;
    return () => {
      document.title = "RENTACARR.AZ — Avtomobil kirayəsi";
    };
  }, [listing.id]);

  const sameOwner = useMemo(() => all.filter((item) => item.ownerId === listing.ownerId && item.id !== listing.id && !item.paused), [all, listing]);
  const similar = useMemo(
    () =>
      all
        .filter((item) => item.id !== listing.id && item.ownerId !== listing.ownerId && !item.paused)
        .map((item) => ({
          item,
          score: (item.type === listing.type ? 3 : 0) + (item.brand === listing.brand ? 2 : 0) + (item.city === listing.city ? 1 : 0) - Math.abs(item.price - listing.price) / 100,
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 4)
        .map(({ item }) => item),
    [all, listing],
  );

  const message = `${t("Salam! RENTACARR.AZ-dakı elanınızla maraqlanıram")}: ${listing.name}, ${listing.year}. ${t("Tarixlər")}: ${dates.from} — ${dates.to}.`;
  const favorite = prefs.isFavorite(listing.id);
  const compared = prefs.inCompare(listing.id);
  // Owners edit from their cabinet; the admin can edit any listing from here.
  const canEdit = Boolean(user?.isAdmin && !listing.demo);
  const label = promotion(listing);
  const dash = "—";
  const km = (value: number | null) => (value ? `${number(value)} ${t("km")}` : t("Limitsiz"));

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: listing.name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast(t("Keçid kopyalandı."));
      }
    } catch {
      /* the visitor closed the share sheet */
    }
  };

  const compare = () => {
    const result = prefs.toggleCompare(listing.id);
    toast(result === "added" ? t("Müqayisəyə əlavə edildi.") : result === "removed" ? t("Müqayisədən çıxarıldı.") : t("Ən çox 3 avtomobil müqayisə etmək olar."), result === "full" ? "error" : "info");
  };

  return (
    <div className={styles.page}>
    <Container>
      <nav className={styles.crumbs} aria-label={t("Səhifənin yeri")}>
        <Link to="/" className={styles.crumb}>{t("Bütün elanlar")}</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link to={`/?${filtersToQuery({ brand: listing.brand })}`} className={styles.crumb}>{listing.brand}</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span className={styles.crumbCurrent}>{listing.model}</span>
      </nav>

      {listing.status !== "active" && (
        <p className={styles.state} role="status">
          {listing.status === "pending" ? t("Bu elan yoxlanışdadır və hələ kataloqda görünmür.") : t("Bu elan dayandırılıb və kataloqda görünmür.")}
        </p>
      )}

      <div className={styles.layout}>
        <header className={styles.head}>
          <h1 className={styles.title}>
            {listing.name}, {listing.year}
          </h1>
          <p className={styles.sub}>
            {place(listing)} · № {listing.id.slice(0, 8)}
            {listing.createdAt && <> · {t("Yerləşdirilib")}: {fullDate(listing.createdAt)}</>}
          </p>
        </header>

        <div className={styles.photos}>
          <Gallery images={listing.images?.length ? listing.images : [listing.image]} name={listing.name}>
            {label && <Badge tone={listing.promotion === "premium" ? "premium" : "vip"}>{label}</Badge>}
            {listing.demo && <Badge tone="dark">{t("Nümunə")}</Badge>}
          </Gallery>
        </div>

        <div className={styles.main}>
          <section className={styles.block} aria-labelledby="specs-title">
            <h2 className={styles.blockTitle} id="specs-title">{t("Xüsusiyyətlər")}</h2>
            <SpecTable
              rows={[
                [t("Şəhər"), t(listing.city)],
                [t("Marka"), listing.brand],
                [t("Model"), listing.model],
                [t("Buraxılış ili"), listing.year],
                [t("Kateqoriya"), t(listing.type)],
                [t("Sürətlər qutusu"), t(listing.transmission)],
                [t("Yanacaq növü"), t(listing.fuel)],
                [t("Oturacaq sayı"), listing.seats],
                [t("Depozit"), listing.deposit ? manat(listing.deposit) : t("Depozitsiz")],
                [t("Günlük yürüş limiti"), km(listing.mileage)],
                [t("Minimum yaş"), listing.minAge ?? dash],
                [t("Sürücülük stajı"), listing.experience ? t("{n} il", { n: listing.experience }) : t("Tələb olunmur")],
              ]}
            />
          </section>

          {listing.description && (
            <section className={styles.block} aria-labelledby="about-title">
              <h2 className={styles.blockTitle} id="about-title">{t("Təsvir")}</h2>
              <p className={styles.text}>{listing.description}</p>
            </section>
          )}

          <section className={styles.block} aria-labelledby="terms-title">
            <h2 className={styles.blockTitle} id="terms-title">{t("Kirayə şərtləri")}</h2>
            <p className={styles.text}>{listing.terms || t("Sahib əlavə şərt yazmayıb. Sığorta, təhvil yeri və ödəniş qaydasını sahibi ilə dəqiqləşdirin.")}</p>
          </section>

        </div>

        <aside className={styles.side}>
          <section className={styles.priceCard} aria-label={t("Qiymət")}>
            <p className={styles.price}>
              {manat(listing.price)} <span className={styles.per}>/ {t("gün")}</span>
            </p>
            <dl className={styles.rates}>
              <div className={styles.rate}>
                <dt>{t("Həftəlik")}</dt>
                <dd>{listing.weeklyPrice ? manat(listing.weeklyPrice) : t("Razılaşma ilə")}</dd>
              </div>
              <div className={styles.rate}>
                <dt>{t("Aylıq")}</dt>
                <dd>{listing.monthlyPrice ? manat(listing.monthlyPrice) : t("Razılaşma ilə")}</dd>
              </div>
            </dl>
            <p className={styles.specLine}>{specs(listing)}</p>
            <div className={styles.tools}>
              <Button size="sm" variant={favorite ? "primary" : "secondary"} aria-pressed={favorite} icon={<Heart aria-hidden="true" />} onClick={() => toast(prefs.toggleFavorite(listing.id) ? t("Seçilmişlərə əlavə edildi.") : t("Seçilmişlərdən çıxarıldı."))}>
                {favorite ? t("Seçilib") : t("Seç")}
              </Button>
              <Button size="sm" variant={compared ? "dark" : "secondary"} aria-pressed={compared} icon={<Scale aria-hidden="true" />} onClick={compare}>
                {t("Müqayisə")}
              </Button>
              <Button size="sm" variant="secondary" icon={<Share2 aria-hidden="true" />} onClick={share} aria-label={t("Paylaş")} />
            </div>
          </section>

          <ContactCard listing={listing} message={message} otherCount={sameOwner.length} />
          <RentalCalculator price={listing.price} dates={dates} onChange={setDates} />
          {canEdit && (
            <ButtonLink to={`/elan/${encodeURIComponent(listing.id)}/redakte`} variant="secondary" wide icon={<Pencil aria-hidden="true" />}>
              {t("Elanı redaktə et")}
            </ButtonLink>
          )}
        </aside>
      </div>

      {sameOwner.length > 0 && (
        <section className={styles.related} aria-labelledby="owner-title">
          <SectionHeader id="owner-title" title={t("Bu sahibin digər avtomobilləri")} count={sameOwner.length} />
          <ListingGrid listings={sameOwner.slice(0, 4)} />
        </section>
      )}
      <section className={styles.related} aria-labelledby="similar-title">
        <SectionHeader id="similar-title" title={t("Oxşar elanlar")} />
        {similar.length ? <ListingGrid listings={similar} /> : <Empty title={t("Hələ oxşar elan yoxdur.")} />}
      </section>
    </Container>
    </div>
  );
}
