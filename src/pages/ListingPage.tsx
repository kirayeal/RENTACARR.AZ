// One car, laid out like a Turbo.az listing: brand · model breadcrumbs, the bold title ("Kia Rio, 2021 il") with
// compare / save / report beside it, photos (475px, full-screen viewer), then the number and date, the properties
// in two columns, the description (folded after six lines), the equipment pills and the rental terms; a 307px
// sidebar with the price-and-owner card and the paid-service tiles. On computers the title bar pins to the top once
// scrolled past and the sidebar follows the page; the owner's other cars and similar ones follow on a grey band.
// On phones a call / message bar sits at the bottom.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Pencil, Scale } from "lucide-react";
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
import { useHeight } from "../lib/useHeight";
import { usePinned } from "../lib/usePinned";
import { Container } from "../components/layout/Container";
import { LogoMark } from "../components/layout/Logo";
import { Gallery } from "../components/listing/Gallery";
import { ContactCard } from "../components/listing/ContactCard";
import { SpecTable } from "../components/listing/SpecTable";
import { ListingActionBar } from "../components/listing/ListingActionBar";
import { Banner } from "../components/layout/Banner";
import { PromoRows } from "../components/listing/PromoRows";
import { RelatedListings } from "../components/listing/RelatedListings";
import { useContact } from "../components/listing/useContact";
import { useListingText } from "../components/listing/useListingText";
import { FlagIcon } from "../components/ui/FlagIcon";
import { HeartIcon } from "../components/ui/HeartIcon";
import { NotFoundPage } from "./NotFoundPage";
import styles from "./ListingPage.module.css";
import { usePageMeta } from "../lib/meta";
import { listingSeo } from "../../shared/seo.js";

const FOLD_LINES = 6;
const FOLD_CHARS = 420;
/** Turbo.az shows three rows of four similar listings. */
const SIMILAR = 12;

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
  const { t, price } = useListingText();
  const prefs = usePrefs();
  const toast = useToast();
  const { user } = useSession();
  const [unfolded, setUnfolded] = useState(false);
  const headRef = useRef<HTMLDivElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const pin = usePinned(headRef);
  const sideHeight = useHeight(sideRef);
  const shown = price(listing);
  const priceText = `${manat(shown.amount)} / ${shown.per}`;
  const title = `${listing.name}, ${t("{year} il", { year: listing.year })}`;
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
        .slice(0, SIMILAR)
        .map(({ item }) => item),
    [all, listing],
  );

  const message = `${t("Salam! RENTACARR.AZ-dakı elanınızla maraqlanıram")}: ${listing.name}, ${listing.year}.`;
  const contact = useContact(listing, message);
  const favorite = prefs.isFavorite(listing.id);
  // Turbo.az folds a long description after six lines behind "Davamını oxu".
  const long = listing.description.split("\n").length > FOLD_LINES || listing.description.length > FOLD_CHARS;
  const compared = prefs.inCompare(listing.id);
  // Owners edit from their cabinet; the admin can edit any listing from here.
  const canEdit = Boolean(user?.isAdmin && !listing.demo);
  const dash = "—";
  const km = (value: number | null) => (value ? `${number(value)} ${t("km")}` : t("Limitsiz"));
  const reportMail = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${t("Şikayət")}: № ${listing.id.slice(0, 8)}`)}`;

  const compare = () => {
    const result = prefs.toggleCompare(listing.id);
    toast(result === "added" ? t("Müqayisəyə əlavə edildi.") : result === "removed" ? t("Müqayisədən çıxarıldı.") : t("Ən çox 3 avtomobil müqayisə etmək olar."), result === "full" ? "error" : "info");
  };

  return (
    <div className={styles.page}>
      <Container className={styles.inner}>
        <nav className={styles.crumbs} aria-label={t("Səhifənin yeri")}>
          <Link to={`/?${filtersToQuery({ brand: listing.brand })}`} className={styles.crumb}>{listing.brand}</Link>
          <Link to={`/?${filtersToQuery({ brand: listing.brand, model: listing.model })}`} className={styles.crumb}>{listing.model}</Link>
        </nav>

        {listing.status !== "active" && (
          <p className={styles.state} role="status">
            {listing.status === "pending" ? t("Bu elan yoxlanışdadır və hələ kataloqda görünmür.") : t("Bu elan dayandırılıb və kataloqda görünmür.")}
          </p>
        )}

        <div className={styles.layout}>
          <div className={styles.head} ref={headRef} style={pin.pinned ? { minHeight: pin.height } : undefined}>
            <div className={pin.pinned ? `${styles.bar} ${styles.pinned}` : styles.bar}>
              <div className={styles.name}>
                {pin.pinned && (
                  <Link to="/" className={styles.mark} aria-label="RENTACARR.AZ">
                    <LogoMark className={styles.markIcon} />
                  </Link>
                )}
                <h1 className={styles.title}>{title}</h1>
              </div>
              <div className={styles.actions}>
                <button type="button" className={styles.action} aria-pressed={compared} onClick={compare}>
                  <Scale className={styles.actionIcon} aria-hidden="true" />
                  {t("Müqayisə")}
                </button>
                <button type="button" className={styles.action} aria-pressed={favorite} onClick={() => toast(prefs.toggleFavorite(listing.id) ? t("Seçilmişlərə əlavə edildi.") : t("Seçilmişlərdən çıxarıldı."))}>
                  <HeartIcon className={[styles.heart, favorite && styles.saved].filter(Boolean).join(" ")} />
                  {favorite ? t("Seçilib") : t("Seçilmişlərdə saxla")}
                </button>
                <a className={`${styles.action} ${styles.report}`} href={reportMail}>
                  <FlagIcon className={styles.actionIcon} />
                  {t("Şikayət et")}
                </a>
              </div>
            </div>
          </div>

          <div className={styles.photos}>
            <Gallery
              images={listing.images?.length ? listing.images : [listing.image]}
              name={title}
              info={{ name: title, price: priceText, call: contact.tel }}
            />
          </div>

          <aside className={styles.side} ref={sideRef} style={{ "--side-height": `${sideHeight}px` } as CSSProperties}>
            <ContactCard
              listing={listing}
              message={message}
              otherCount={sameOwner.length}
              price={manat(shown.amount)}
              per={shown.per}
              termsId="terms-title"
            />
            {listing.status === "active" && <PromoRows listing={listing} />}
            {canEdit && (
              <div className={styles.ownerActions}>
                <Link to={`/elan/${encodeURIComponent(listing.id)}/redakte`} className={styles.edit}>
                  <Pencil size={16} aria-hidden="true" />
                  {t("Düzəliş et")}
                </Link>
              </div>
            )}
            <Banner place="listingSide" />
          </aside>

          <div className={styles.main}>
            <p className={styles.meta}>
              <span>№ {listing.id.slice(0, 8)}</span>
              {listing.createdAt && <span>{t("Yerləşdirilib")}: {fullDate(listing.createdAt)}</span>}
            </p>

            <section className={styles.block} aria-label={t("Xüsusiyyətlər")}>
              <SpecTable
                rows={[
                  [t("Şəhər"), t(listing.city)],
                  [t("Marka"), <Link key="brand" to={`/?${filtersToQuery({ brand: listing.brand })}`} className={styles.specLink}>{listing.brand}</Link>],
                  [t("Model"), <Link key="model" to={`/?${filtersToQuery({ brand: listing.brand, model: listing.model })}`} className={styles.specLink}>{listing.model}</Link>],
                  [t("Buraxılış ili"), listing.year],
                  [t("Kateqoriya"), t(listing.type)],
                  [t("Sürətlər qutusu"), t(listing.transmission)],
                  [t("Yanacaq növü"), t(listing.fuel)],
                  [t("Oturacaq sayı"), listing.seats],
                  ...(listing.color ? [[t("Rəng"), t(listing.color)] as [string, string]] : []),
                  [t("Depozit"), listing.deposit ? manat(listing.deposit) : t("Depozitsiz")],
                  [t("Günlük yürüş limiti"), km(listing.mileage)],
                  [t("Minimum yaş"), listing.minAge ?? dash],
                  [t("Sürücülük stajı"), listing.experience ? t("{n} il", { n: listing.experience }) : t("Tələb olunmur")],
                ]}
              />
            </section>

            {listing.description && (
              <section className={styles.block} aria-label={t("Təsvir")}>
                <p className={unfolded || !long ? styles.text : `${styles.text} ${styles.folded}`}>{listing.description}</p>
                {long && !unfolded && (
                  <button type="button" className={styles.unfold} onClick={() => setUnfolded(true)}>
                    {t("Davamını oxu")}
                  </button>
                )}
              </section>
            )}

            {listing.equipment && listing.equipment.length > 0 && (
              <section className={styles.block} aria-label={t("Avtomobilin təchizatı")}>
                <ul className={styles.extras}>
                  {listing.equipment.map((item) => <li key={item} className={styles.extra}>{t(item)}</li>)}
                </ul>
              </section>
            )}

            <section className={styles.block} aria-labelledby="terms-title">
              <h2 className={styles.blockTitle} id="terms-title">{t("Kirayə şərtləri")}</h2>
              <p className={styles.text}>{listing.terms || t("Sahib əlavə şərt yazmayıb. Sığorta, təhvil yeri və ödəniş qaydasını sahibi ilə dəqiqləşdirin.")}</p>
            </section>
          </div>
        </div>

      </Container>
      {(sameOwner.length > 0 || similar.length > 0) && (
        <div className={styles.lists}>
          <Container>
            {sameOwner.length > 0 && (
              <RelatedListings
                id="owner-title"
                title={t("Bu sahibin digər avtomobilləri")}
                listings={sameOwner.slice(0, 4)}
                all={listing.demo ? undefined : `/sirket/${encodeURIComponent(listing.ownerId)}`}
              />
            )}
            {similar.length > 0 && <RelatedListings id="similar-title" title={t("Bənzər elanlar")} listings={similar} all={`/?${filtersToQuery({ brand: listing.brand })}`} />}
          </Container>
        </div>
      )}
      <ListingActionBar listing={listing} message={message} />
    </div>
  );
}
