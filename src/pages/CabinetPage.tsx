// /kabinet/…: the user's own listings, favourites, saved searches, recently viewed and profile.
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { BookmarkCheck, Car, Clock, Heart, LayoutDashboard, LogOut, Plus, Search, Trash2, UserRound, Wallet } from "lucide-react";
import { api } from "../lib/api";
import { fullDate } from "../lib/format";
import { Link, navigate, type CabinetTab } from "../lib/router";
import type { Listing, Workspace } from "../lib/types";
import type { ServiceId } from "../../shared/services.js";
import { useT } from "../i18n/i18n";
import { useCatalog } from "../state/catalog";
import { usePrefs } from "../state/prefs";
import { useSession } from "../state/session";
import { useToast } from "../state/toast";
import { Container } from "../components/layout/Container";
import { SideNav } from "../components/layout/SideNav";
import { MyListingRow } from "../components/account/MyListingRow";
import { OwnerForm } from "../components/account/OwnerForm";
import { ProfileForm } from "../components/account/ProfileForm";
import { BalanceTab } from "../components/account/BalanceTab";
import { ServiceDialog } from "../components/payment/ServiceDialog";
import { ListingGrid } from "../components/listing/ListingGrid";
import { Button, ButtonLink } from "../components/ui/Button";
import { Confirm } from "../components/ui/Confirm";
import { Empty } from "../components/ui/Empty";
import styles from "./CabinetPage.module.css";
import { usePageMeta } from "../lib/meta";

export function CabinetPage({ tab }: { tab: CabinetTab }) {
  const t = useT();
  const { user, ready, logout } = useSession();
  const prefs = usePrefs();

  usePageMeta({ title: t("Kabinet"), noindex: true });

  useEffect(() => {
    // Favourites, searches and recently viewed work without an account; listings and profile need one.
    if (ready && !user && (tab === "elanlar" || tab === "balans" || tab === "profil")) navigate(`/giris?next=${encodeURIComponent(`/kabinet/${tab}`)}`, { replace: true });
  }, [ready, user, tab]);

  const items = [
    { tab: "elanlar" as const, label: t("Elanlarım"), icon: <Car aria-hidden="true" /> },
    { tab: "secilmisler" as const, label: t("Seçilmişlər"), icon: <Heart aria-hidden="true" />, count: prefs.favorites.length },
    { tab: "axtarislar" as const, label: t("Yadda saxlanmış axtarışlar"), icon: <BookmarkCheck aria-hidden="true" />, count: prefs.searches.length },
    { tab: "baxilanlar" as const, label: t("Baxdıqlarım"), icon: <Clock aria-hidden="true" /> },
    { tab: "balans" as const, label: t("Balans"), icon: <Wallet aria-hidden="true" /> },
    { tab: "profil" as const, label: t("Profil"), icon: <UserRound aria-hidden="true" /> },
  ].filter((item) => user || (item.tab !== "elanlar" && item.tab !== "balans" && item.tab !== "profil"));

  return (
    <Container className={styles.page}>
      <div className={styles.head}>
        <span className={styles.avatar} aria-hidden="true">
          <UserRound />
        </span>
        <div className={styles.who}>
          <h1 className={styles.title}>{user?.name || t("Kabinet")}</h1>
          {user && <p className={styles.email}>{user.email}</p>}
        </div>
        {user && (
          <div className={styles.actions}>
            {user.isAdmin && (
              <ButtonLink to="/admin" variant="ghost" size="sm" aria-label={t("İdarəetmə paneli")} icon={<LayoutDashboard size={18} aria-hidden="true" />}>
                <span className={styles.actionText}>{t("İdarəetmə paneli")}</span>
              </ButtonLink>
            )}
            <Button
              variant="ghost"
              size="sm"
              aria-label={t("Çıxış")}
              icon={<LogOut size={18} aria-hidden="true" />}
              onClick={async () => {
                await logout();
                navigate("/");
              }}
            >
              <span className={styles.actionText}>{t("Çıxış")}</span>
            </Button>
          </div>
        )}
      </div>
      <div className={styles.layout}>
        <SideNav
          label={t("Kabinet bölmələri")}
          layout="bar"
          items={items.map((item) => ({ to: `/kabinet/${item.tab}`, label: item.label, icon: item.icon, count: item.count, active: item.tab === tab }))}
        />
        <section className={styles.content}>
          {tab === "elanlar" && user && <MyListings />}
          {tab === "secilmisler" && <Favorites />}
          {tab === "axtarislar" && <SavedSearches />}
          {tab === "baxilanlar" && <Recent />}
          {tab === "balans" && user && <BalanceTab />}
          {tab === "profil" && user && <ProfileTab />}
        </section>
      </div>
    </Container>
  );
}

function SectionTitle({ children, action }: { children: string; action?: ReactNode }) {
  return (
    <div className={styles.sectionHead}>
      <h2 className={styles.sectionTitle}>{children}</h2>
      {action}
    </div>
  );
}

function useWorkspace() {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      setWorkspace(await api.workspace());
      setError("");
    } catch (failure) {
      setError((failure as Error).message);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  return { workspace, error, load };
}

function MyListings() {
  const t = useT();
  const toast = useToast();
  const { user } = useSession();
  const { reload } = useCatalog();
  const { workspace, error, load } = useWorkspace();
  const [busy, setBusy] = useState("");
  const [deleting, setDeleting] = useState<Listing | null>(null);
  const [buying, setBuying] = useState<{ listing: Listing; service: ServiceId } | null>(null);

  // An admin sees every listing in the admin panel; here only the ones tied to their own account.
  const mine = useMemo(() => {
    if (!workspace || !user) return [];
    const own = new Set(workspace.owners.filter((owner) => owner.accountId === user.id).map((owner) => owner.id));
    return [...workspace.pending, ...workspace.cars].filter((listing) => own.has(listing.ownerId));
  }, [workspace, user]);

  const change = async (listing: Listing, status: "paused" | "pending") => {
    setBusy(listing.id);
    try {
      await api.updateListing({ id: listing.id, status });
      await Promise.all([load(), reload()]);
      toast(status === "paused" ? t("Elan dayandırıldı") : t("Elan yenidən yoxlanışa göndərildi"));
    } catch (failure) {
      toast((failure as Error).message, "error");
    } finally {
      setBusy("");
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(deleting.id);
    try {
      await api.deleteListing(deleting.id);
      await Promise.all([load(), reload()]);
      toast(t("Elan silindi"));
      setDeleting(null);
    } catch (failure) {
      toast((failure as Error).message, "error");
    } finally {
      setBusy("");
    }
  };

  const add = (
    <ButtonLink to="/yeni-elan" variant="primary" size="sm" icon={<Plus size={16} aria-hidden="true" />}>
      {t("Yeni elan")}
    </ButtonLink>
  );

  if (error) return <Empty title={t("Məlumatı yükləmək olmadı")} text={error} />;
  if (!workspace) return <p className={styles.muted}>{t("Yüklənir…")}</p>;

  return (
    <>
      <SectionTitle action={mine.length > 0 ? add : undefined}>{t("Elanlarım")}</SectionTitle>
      {mine.length === 0 ? (
        <Empty icon={<Car size={26} aria-hidden="true" />} title={t("Hələ elanınız yoxdur")} text={t("Avtomobilinizi kirayəyə verin: elan pulsuzdur.")} action={add} />
      ) : (
        <div className={styles.rows}>
          {mine.map((listing) => (
            <MyListingRow
              key={listing.id}
              listing={listing}
              busy={busy === listing.id}
              onPause={() => change(listing, "paused")}
              onResubmit={() => change(listing, "pending")}
              onDelete={() => setDeleting(listing)}
              onService={(service) => setBuying({ listing, service })}
            />
          ))}
        </div>
      )}
      {buying && <ServiceDialog listing={buying.listing} service={buying.service} onClose={() => setBuying(null)} />}
      {deleting && (
        <Confirm
          title={t("Elan silinsin?")}
          text={t("{name} elanı birdəfəlik silinəcək. Bunu geri qaytarmaq olmur.", { name: deleting.name })}
          confirmLabel={t("Sil")}
          cancelLabel={t("Ləğv et")}
          closeLabel={t("Bağla")}
          busy={busy === deleting.id}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}

function Favorites() {
  const t = useT();
  const prefs = usePrefs();
  const { listings } = useCatalog();
  const found = prefs.favorites.map((id) => listings.find((listing) => listing.id === id)).filter((x): x is Listing => Boolean(x));
  return (
    <>
      <SectionTitle>{t("Seçilmişlər")}</SectionTitle>
      {found.length === 0 ? (
        <Empty icon={<Heart size={26} aria-hidden="true" />} title={t("Seçilmiş elan yoxdur")} text={t("Elanın şəklindəki ürəyə toxunun, burada görünəcək.")} action={<ButtonLink to="/" variant="primary">{t("Elanlara bax")}</ButtonLink>} />
      ) : (
        <ListingGrid listings={found} />
      )}
    </>
  );
}

function SavedSearches() {
  const t = useT();
  const prefs = usePrefs();
  return (
    <>
      <SectionTitle>{t("Yadda saxlanmış axtarışlar")}</SectionTitle>
      {prefs.searches.length === 0 ? (
        <Empty icon={<Search size={26} aria-hidden="true" />} title={t("Yadda saxlanmış axtarış yoxdur")} text={t("Axtarış nəticələrində «Axtarışı yadda saxla» düyməsini basın.")} />
      ) : (
        <ul className={styles.searches}>
          {prefs.searches.map((search) => (
            <li key={search.id} className={styles.search}>
              <Link to={search.query ? `/?${search.query}` : "/"} className={styles.searchLink}>
                <span className={styles.searchTitle}>{search.title}</span>
                <span className={styles.muted}>{fullDate(search.createdAt)}</span>
              </Link>
              <Button size="sm" variant="ghost" icon={<Trash2 size={16} aria-hidden="true" />} aria-label={t("Axtarışı sil")} onClick={() => prefs.removeSearch(search.id)} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Recent() {
  const t = useT();
  const prefs = usePrefs();
  const { listings } = useCatalog();
  const found = prefs.recent.map((id) => listings.find((listing) => listing.id === id)).filter((x): x is Listing => Boolean(x));
  return (
    <>
      <SectionTitle action={found.length > 0 ? <Button size="sm" variant="ghost" onClick={prefs.clearRecent}>{t("Təmizlə")}</Button> : undefined}>{t("Baxdıqlarım")}</SectionTitle>
      {found.length === 0 ? (
        <Empty icon={<Clock size={26} aria-hidden="true" />} title={t("Hələ heç bir elana baxmamısınız")} />
      ) : (
        <ListingGrid listings={found} />
      )}
    </>
  );
}

function ProfileTab() {
  const t = useT();
  const toast = useToast();
  const { user, profile } = useSession();
  const { reload } = useCatalog();
  const { workspace, load } = useWorkspace();
  const owners = workspace?.owners.filter((owner) => owner.accountId === user?.id) ?? [];
  return (
    <>
      <SectionTitle>{t("Profil")}</SectionTitle>
      <div className={styles.cards}>
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>{t("Hesab")}</h3>
          <dl className={styles.facts}>
            <dt>{t("E-poçt")}</dt>
            <dd>{user?.email}</dd>
            <dt>{t("Hesab növü")}</dt>
            <dd>{user?.isAdmin ? t("Admin") : profile?.kind === "company" ? t("Rentakar şirkəti") : t("Şəxsi sahib")}</dd>
          </dl>
        </div>
        {owners.length > 0 ? (
          owners.map((owner) => (
            <div className={styles.card} key={owner.id}>
              <h3 className={styles.cardTitle}>{t("Elanlarda görünən əlaqə")}</h3>
              <OwnerForm
                owner={owner}
                isAdmin={false}
                onSaved={async () => {
                  await Promise.all([load(), reload()]);
                  toast(t("Yadda saxlanıldı"));
                }}
              />
            </div>
          ))
        ) : (
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>{t("Əlaqə məlumatları")}</h3>
            <ProfileForm onSaved={() => toast(t("Yadda saxlanıldı"))} />
          </div>
        )}
      </div>
    </>
  );
}
