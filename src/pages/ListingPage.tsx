// One car, laid out like a Turbo.az listing: photos (480px, full-screen viewer), a 310px sidebar with the price,
// the owner and their number, a rental calculator, the paid-service rows and the share / report actions,
// then every property, the description and rental terms. On phones a call / message bar sits at the bottom.
import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Flag, Heart, Pencil, Scale, Share2 } from "lucide-react";
import { api } from "../lib/api";
import { fullDate, manat, number } from "../lib/format";
import { Link } from "../lib/router";
import type { Listing } from "../lib/types";
import { filtersToQuery } from "../../shared/search.js";
import { CONTACT_EMAIL } from "../../shared/site.js";
import { useCatalog } from "../state/catalog";
import { usePrefs } from "../state/prefs";
import { useSession } from "../state/session";
import { useToast } from "../state/toast";
import { Container } from "../components/layout/Container";
import { Gallery } from "../components/listing/Gallery";
import { ContactCard } from "../components/listing/ContactCard";
import { SpecTable } from "../components/listing/SpecTable";
import { RentalCalculator, defaultDates } from "../components/listing/RentalCalculator";
import { ListingActionBar } from "../components/listing/ListingActionBar";
import { ListingGrid } from "../components/listing/ListingGrid";
import { Banner } from "../components/layout/Banner";
import { PromoRows } from "../components/listing/PromoRows";
import { SectionHeader } from "../components/listing/SectionHeader";
import { useContact } from "../components/listing/useContact";
import { useListingText } from "../components/listing/useListingText";
import { Empty } from "../components/ui/Empty";
import { PremiumIcon, VipIcon } from "../components/ui/PromoIcons";
import { NotFoundPage } from "./NotFoundPage";
import styles from "./ListingPage.module.css";
import { usePageMeta } from "../lib/meta";
import { listingSeo } from "../../shared/seo.js";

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
  const { t, specs, price } = useListingText();
  const prefs = usePrefs();
  const toast = useToast();
  const { user } = useSession();
  const [dates, setDates] = useState(defaultDates);
  const shown = price(listing);
  const priceText = `${manat(shown.amount)} / ${shown.per}`;
  const seo = listingSeo(listing);
  // Same title as the server writes (shared/seo.js), with the price in the visitor's language. Sample listings are never indexed.
  usePageMeta({ title: `${listing.name}, ${listing.year} — ${priceText}`, description: seo.description, image: seo.image, noindex: listing.demo });

  useEffect(() => {
    prefs.remember(listing.id);
  }, [listing.id]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const message = `${t("Salam! RENTACARR.AZ-dakı elanınızla maraqlanıram")}: ${listing.name}, ${listing.year}.` + (shown.monthly ? "" : ` ${t("Tarixlər")}: ${dates.from} — ${dates.to}.`);
  const contact = useContact(listing, message);
  const favorite = prefs.isFavorite(listing.id);
  const compared = prefs.inCompare(listing.id);
  // Owners edit from their cabinet; the admin can edit any listing from here.
  const canEdit = Boolean(user?.isAdmin && !listing.demo);
  const dash = "—";
  const km = (value: number | null) => (value ? `${number(value)} ${t("km")}` : t("Limitsiz"));
  const reportMail = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${t("Şikayət")}: № ${listing.id.slice(0, 8)}`)}`;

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
    <Container className={styles.inner}>
      <nav className={styles.crumbs} aria-label={t("Səhifənin yeri")}>
        <Link to="/" className={styles.crumb}>{t("Bütün elanlar")}</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link to={`/?${filtersToQuery({ brand: listing.brand })}`} className={styles.crumb}>{listing.brand}</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span className={styles.crumbCurrent}>{listing.model}</span>
      </nav>

      {(listing.status !== "active" || listing.demo) && (
        <p className={styles.state} role="status">
          {listing.demo
            ? t("Bu nümunə elandır: saytın necə göründüyünü göstərir, avtomobil kirayəyə verilmir.")
            : listing.status === "pending"
              ? t("Bu elan yoxlanışdadır və hələ kataloqda görünmür.")
              : t("Bu elan dayandırılıb və kataloqda görünmür.")}
        </p>
      )}

      <div className={styles.layout}>
        <h1 className={styles.title}>
          {listing.name}, {listing.year}
        </h1>

        <div className={styles.photos}>
          <Gallery
            images={listing.images?.length ? listing.images : [listing.image]}
            name={`${listing.name}, ${listing.year}`}
            info={{ name: `${listing.name}, ${listing.year}`, price: priceText, call: contact.tel }}
            marks={
              listing.promotion !== "standard" && (
                <>
                  {listing.promotion === "premium" && <PremiumIcon />}
                  <VipIcon />
                </>
              )
            }
          />
        </div>

        <aside className={styles.side}>
          <section className={styles.priceBox} aria-label={t("Qiymət")}>
            <p className={styles.price}>{manat(shown.amount)}</p>
            <p className={styles.per}>
              {shown.monthly ? t("ayda, ≈ {daily} gündə", { daily: manat(listing.price) }) : t("gündə")}
            </p>
            <p className={styles.specLine}>{specs(listing)}</p>
          </section>
          <ContactCard listing={listing} message={message} otherCount={sameOwner.length} />
          {!shown.monthly && <RentalCalculator price={listing.price} dates={dates} onChange={setDates} />}
          {listing.status === "active" && !listing.demo && <PromoRows listing={listing} />}
          {canEdit && (
            <div className={styles.ownerActions}>
              <Link to={`/elan/${encodeURIComponent(listing.id)}/redakte`} className={styles.edit}>
                <Pencil size={16} aria-hidden="true" />
                {t("Düzəliş et")}
              </Link>
            </div>
          )}
          <div className={styles.textActions}>
            <button type="button" className={styles.textAction} aria-pressed={favorite} onClick={() => toast(prefs.toggleFavorite(listing.id) ? t("Seçilmişlərə əlavə edildi.") : t("Seçilmişlərdən çıxarıldı."))}>
              <Heart className={favorite ? styles.saved : undefined} size={18} aria-hidden="true" />
              {favorite ? t("Seçilib") : t("Seçilmişlərə əlavə et")}
            </button>
            <button type="button" className={styles.textAction} aria-pressed={compared} onClick={compare}>
              <Scale size={18} aria-hidden="true" />
              {t("Müqayisə")}
            </button>
            <button type="button" className={styles.textAction} onClick={share}>
              <Share2 size={18} aria-hidden="true" />
              {t("Paylaş")}
            </button>
            <a className={styles.textAction} href={reportMail}>
              <Flag size={18} aria-hidden="true" />
              {t("Şikayət et")}
            </a>
            <span className={styles.number}>
              № {listing.id.slice(0, 8)}
              {listing.createdAt && <> · {t("Yerləşdirilib")}: {fullDate(listing.createdAt)}</>}
            </span>
          </div>
          <Banner place="listingSide" />
        </aside>

        <div className={styles.main}>
          <section className={styles.block} aria-labelledby="specs-title">
            <h2 className={styles.blockTitle} id="specs-title">{t("Xüsusiyyətlər")}</h2>
            <SpecTable
              rows={[
                [t("Şəhər"), t(listing.city)],
                [t("Marka"), <Link key="brand" to={`/?${filtersToQuery({ brand: listing.brand })}`} className={styles.specLink}>{listing.brand}</Link>],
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
      <ListingActionBar listing={listing} message={message} />
    </Container>
    </div>
  );
}
