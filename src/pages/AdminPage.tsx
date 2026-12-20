// /admin/…: overview and backup, review queue, every listing, owners. Only for the admin account.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Building2, Check, ClipboardCheck, Download, Eye, LayoutDashboard, ListChecks, Pause, Pencil, Play, Plus, ShieldAlert, Trash2, Users, X } from "lucide-react";
import { api } from "../lib/api";
import { fullDate, manat } from "../lib/format";
import { Link, navigate, type AdminSection } from "../lib/router";
import type { Listing, Owner, Promotion, Workspace } from "../lib/types";
import { foldText } from "../../shared/search.js";
import { useT } from "../i18n/i18n";
import { useCatalog } from "../state/catalog";
import { useSession } from "../state/session";
import { useToast } from "../state/toast";
import { Container } from "../components/layout/Container";
import { SideNav } from "../components/layout/SideNav";
import { OwnerForm } from "../components/account/OwnerForm";
import { Badge } from "../components/ui/Badge";
import { Button, ButtonLink } from "../components/ui/Button";
import { Confirm } from "../components/ui/Confirm";
import { Dialog } from "../components/ui/Dialog";
import { Empty } from "../components/ui/Empty";
import { SelectField, TextField } from "../components/ui/Field";
import styles from "./AdminPage.module.css";
import { usePageMeta } from "../lib/meta";

export function AdminPage({ section }: { section: AdminSection }) {
  const t = useT();
  const toast = useToast();
  const { user, ready } = useSession();
  const { reload } = useCatalog();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [deleting, setDeleting] = useState<Listing | null>(null);

  usePageMeta({ title: t("İdarəetmə paneli"), noindex: true });

  useEffect(() => {
    if (ready && !user) navigate(`/giris?next=${encodeURIComponent(`/admin/${section}`)}`, { replace: true });
  }, [ready, user, section]);

  const load = useCallback(async () => {
    try {
      setWorkspace(await api.workspace());
      setError("");
    } catch (failure) {
      setError((failure as Error).message);
    }
  }, []);

  useEffect(() => {
    if (user?.isAdmin) void load();
  }, [user, load]);

  const run = async (id: string, work: () => Promise<unknown>, done: string) => {
    setBusy(id);
    try {
      await work();
      await Promise.all([load(), reload()]);
      toast(done);
      return true;
    } catch (failure) {
      toast((failure as Error).message, "error");
      return false;
    } finally {
      setBusy("");
    }
  };

  const actions: Actions = {
    busy,
    approve: (listing) => run(listing.id, () => api.updateListing({ id: listing.id, status: "active" }), t("Elan təsdiqləndi")),
    setStatus: (listing, status) =>
      run(listing.id, () => api.updateListing({ id: listing.id, status }), status === "paused" ? t("Elan dayandırıldı") : t("Elan aktivləşdirildi")),
    setPromotion: (listing, promotion) => run(listing.id, () => api.updateListing({ id: listing.id, promotion }), t("Təqdimat dəyişdirildi")),
    remove: (listing) => setDeleting(listing),
  };

  if (!ready || !user) return <Container className={styles.page}><p className={styles.muted}>{t("Yüklənir…")}</p></Container>;
  if (!user.isAdmin)
    return (
      <Container className={styles.page}>
        <Empty icon={<ShieldAlert size={26} aria-hidden="true" />} title={t("Bu bölmə yalnız admin üçündür")} action={<ButtonLink to="/kabinet" variant="primary">{t("Kabinetə keç")}</ButtonLink>} />
      </Container>
    );

  const pending = workspace?.pending.length ?? 0;
  const nav = [
    { section: "icmal" as const, label: t("İcmal"), icon: <LayoutDashboard aria-hidden="true" /> },
    { section: "yoxlanis" as const, label: t("Yoxlanış"), icon: <ClipboardCheck aria-hidden="true" />, count: pending },
    { section: "elanlar" as const, label: t("Bütün elanlar"), icon: <ListChecks aria-hidden="true" /> },
    { section: "sahibler" as const, label: t("Sahiblər"), icon: <Users aria-hidden="true" /> },
  ];

  return (
    <Container className={styles.page}>
      <div className={styles.head}>
        <h1 className={styles.title}>{t("İdarəetmə paneli")}</h1>
        <ButtonLink to="/yeni-elan" variant="primary" size="sm" icon={<Plus size={16} aria-hidden="true" />}>
          {t("Elan əlavə et")}
        </ButtonLink>
      </div>
      <div className={styles.layout}>
        <SideNav label={t("Panel bölmələri")} items={nav.map((item) => ({ to: `/admin/${item.section}`, label: item.label, icon: item.icon, count: item.count, active: item.section === section }))} layout="column" />
        <section className={styles.content}>
          {error ? (
            <Empty title={t("Məlumatı yükləmək olmadı")} text={error} action={<Button onClick={load}>{t("Yenidən yoxla")}</Button>} />
          ) : !workspace ? (
            <p className={styles.muted}>{t("Yüklənir…")}</p>
          ) : (
            <>
              {section === "icmal" && <Overview workspace={workspace} />}
              {section === "yoxlanis" && <Review workspace={workspace} actions={actions} />}
              {section === "elanlar" && <AllListings workspace={workspace} actions={actions} />}
              {section === "sahibler" && <Owners workspace={workspace} onSaved={() => Promise.all([load(), reload()]).then(() => toast(t("Yadda saxlanıldı")))} />}
            </>
          )}
        </section>
      </div>
      {deleting && (
        <Confirm
          title={deleting.status === "pending" ? t("Elan rədd edilsin?") : t("Elan silinsin?")}
          text={t("{name} elanı birdəfəlik silinəcək. Bunu geri qaytarmaq olmur.", { name: deleting.name })}
          confirmLabel={deleting.status === "pending" ? t("Rədd et və sil") : t("Sil")}
          cancelLabel={t("Ləğv et")}
          closeLabel={t("Bağla")}
          busy={busy === deleting.id}
          onConfirm={async () => {
            if (await run(deleting.id, () => api.deleteListing(deleting.id), t("Elan silindi"))) setDeleting(null);
          }}
          onClose={() => setDeleting(null)}
        />
      )}
    </Container>
  );
}

interface Actions {
  busy: string;
  approve: (listing: Listing) => Promise<boolean>;
  setStatus: (listing: Listing, status: "active" | "paused") => Promise<boolean>;
  setPromotion: (listing: Listing, promotion: Promotion) => Promise<boolean>;
  remove: (listing: Listing) => void;
}

function Overview({ workspace }: { workspace: Workspace }) {
  const t = useT();
  const active = workspace.cars.filter((car) => car.status === "active").length;
  const paused = workspace.cars.length - active;
  const companies = workspace.owners.filter((owner) => owner.kind === "company").length;
  const promoted = workspace.cars.filter((car) => car.promotion !== "standard").length;
  const stats = [
    { label: t("Aktiv elan"), value: active, to: "/admin/elanlar" },
    { label: t("Yoxlanışda"), value: workspace.pending.length, to: "/admin/yoxlanis" },
    { label: t("Dayandırılıb"), value: paused, to: "/admin/elanlar" },
    { label: t("VIP və Premium"), value: promoted, to: "/admin/elanlar" },
    { label: t("Sahiblər"), value: workspace.owners.length, to: "/admin/sahibler" },
    { label: t("Şirkətlər"), value: companies, to: "/admin/sahibler" },
  ];

  const backup = () => {
    const data = { version: 2, createdAt: new Date().toISOString(), cars: workspace.cars, pending: workspace.pending, owners: workspace.owners };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `rentacarr-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <h2 className={styles.sectionTitle}>{t("İcmal")}</h2>
      <ul className={styles.stats}>
        {stats.map((stat) => (
          <li key={stat.label}>
            <Link to={stat.to} className={styles.stat}>
              <span className={styles.statValue}>{stat.value}</span>
              <span className={styles.statLabel}>{stat.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>{t("Ehtiyat nüsxə")}</h3>
        <p className={styles.muted}>{t("Bütün elanları və sahibləri JSON faylı kimi kompüterinizə endirin.")}</p>
        <div>
          <Button icon={<Download size={18} aria-hidden="true" />} onClick={backup}>
            {t("Ehtiyat nüsxəni endir")}
          </Button>
        </div>
      </div>
    </>
  );
}

function Summary({ listing }: { listing: Listing }) {
  const t = useT();
  return (
    <div className={styles.summary}>
      <img className={styles.thumb} src={listing.image} alt="" loading="lazy" width={160} height={120} />
      <div className={styles.summaryText}>
        <p className={styles.name}>
          {listing.name}, {listing.year}
        </p>
        <p className={styles.price}>
          {manat(listing.price)} <span className={styles.muted}>/ {t("gün")}</span>
        </p>
        <p className={styles.muted}>
          {[t(listing.city), t(listing.type), t(listing.transmission), t(listing.fuel)].join(" · ")}
        </p>
        <p className={styles.muted}>
          {listing.owner} · {listing.phone} · {fullDate(listing.createdAt)}
        </p>
      </div>
    </div>
  );
}

function Review({ workspace, actions }: { workspace: Workspace; actions: Actions }) {
  const t = useT();
  return (
    <>
      <h2 className={styles.sectionTitle}>{t("Yoxlanış")}</h2>
      {workspace.pending.length === 0 ? (
        <Empty icon={<Check size={26} aria-hidden="true" />} title={t("Yoxlanışı gözləyən elan yoxdur")} />
      ) : (
        <div className={styles.rows}>
          {workspace.pending.map((listing) => (
            <article key={listing.id} className={styles.row}>
              <Summary listing={listing} />
              {listing.description && <p className={styles.description}>{listing.description}</p>}
              <div className={styles.actions}>
                <Button variant="primary" size="sm" icon={<Check size={16} aria-hidden="true" />} disabled={actions.busy === listing.id} onClick={() => actions.approve(listing)}>
                  {t("Təsdiqlə")}
                </Button>
                <ButtonLink to={`/elan/${listing.id}/redakte`} size="sm" icon={<Pencil size={16} aria-hidden="true" />}>
                  {t("Redaktə et")}
                </ButtonLink>
                <ButtonLink to={`/elan/${listing.id}`} size="sm" icon={<Eye size={16} aria-hidden="true" />}>
                  {t("Bax")}
                </ButtonLink>
                <Button variant="ghost" size="sm" icon={<X size={16} aria-hidden="true" />} disabled={actions.busy === listing.id} onClick={() => actions.remove(listing)}>
                  {t("Rədd et")}
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

function AllListings({ workspace, actions }: { workspace: Workspace; actions: Actions }) {
  const t = useT();
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "paused">("all");
  const rows = useMemo(() => {
    const needle = foldText(text);
    return workspace.cars.filter(
      (car) =>
        (status === "all" || car.status === status) &&
        (!needle || foldText(`${car.name} ${car.owner} ${car.phone} ${car.city} ${car.id}`).includes(needle)),
    );
  }, [workspace, text, status]);

  return (
    <>
      <h2 className={styles.sectionTitle}>{t("Bütün elanlar")}</h2>
      <div className={styles.filters}>
        <TextField aria-label={t("Axtar")} placeholder={t("Marka, sahib, telefon və ya ID")} value={text} onChange={(e) => setText(e.target.value)} />
        <SelectField aria-label={t("Status")} value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
          <option value="all">{t("Hamısı")} ({workspace.cars.length})</option>
          <option value="active">{t("Aktiv")}</option>
          <option value="paused">{t("Dayandırılıb")}</option>
        </SelectField>
      </div>
      {rows.length === 0 ? (
        <Empty title={t("Heç nə tapılmadı")} />
      ) : (
        <div className={styles.rows}>
          {rows.map((listing) => (
            <article key={listing.id} className={styles.row}>
              <div className={styles.rowTop}>
                <Summary listing={listing} />
                <div className={styles.badges}>
                  <Badge tone={listing.status === "active" ? "success" : "neutral"}>{listing.status === "active" ? t("Aktiv") : t("Dayandırılıb")}</Badge>
                </div>
              </div>
              <div className={styles.actions}>
                <div className={styles.promotion}>
                  <SelectField
                    aria-label={t("Təqdimat")}
                    value={listing.promotion}
                    disabled={actions.busy === listing.id}
                    onChange={(e) => actions.setPromotion(listing, e.target.value as Promotion)}
                  >
                    <option value="standard">{t("Adi")}</option>
                    <option value="vip">VIP</option>
                    <option value="premium">Premium</option>
                  </SelectField>
                </div>
                {listing.status === "active" ? (
                  <Button size="sm" icon={<Pause size={16} aria-hidden="true" />} disabled={actions.busy === listing.id} onClick={() => actions.setStatus(listing, "paused")}>
                    {t("Dayandır")}
                  </Button>
                ) : (
                  <Button size="sm" icon={<Play size={16} aria-hidden="true" />} disabled={actions.busy === listing.id} onClick={() => actions.setStatus(listing, "active")}>
                    {t("Aktivləşdir")}
                  </Button>
                )}
                <ButtonLink to={`/elan/${listing.id}/redakte`} size="sm" icon={<Pencil size={16} aria-hidden="true" />}>
                  {t("Redaktə et")}
                </ButtonLink>
                <Button variant="ghost" size="sm" icon={<Trash2 size={16} aria-hidden="true" />} disabled={actions.busy === listing.id} onClick={() => actions.remove(listing)}>
                  {t("Sil")}
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

function Owners({ workspace, onSaved }: { workspace: Workspace; onSaved: () => Promise<unknown> }) {
  const t = useT();
  const [text, setText] = useState("");
  const [editing, setEditing] = useState<Owner | null>(null);
  const all = [...workspace.cars, ...workspace.pending];
  const needle = foldText(text);
  const owners = workspace.owners.filter((owner) => !needle || foldText(`${owner.name} ${owner.phone} ${owner.expectedEmail ?? ""}`).includes(needle));

  return (
    <>
      <h2 className={styles.sectionTitle}>{t("Sahiblər")}</h2>
      <div className={styles.filters}>
        <TextField aria-label={t("Axtar")} placeholder={t("Ad, telefon və ya e-poçt")} value={text} onChange={(e) => setText(e.target.value)} />
      </div>
      {owners.length === 0 ? (
        <Empty title={t("Heç nə tapılmadı")} />
      ) : (
        <ul className={styles.owners}>
          {owners.map((owner) => {
            const count = all.filter((car) => car.ownerId === owner.id).length;
            return (
              <li key={owner.id} className={styles.owner}>
                <span className={styles.ownerIcon}>{owner.kind === "company" ? <Building2 size={20} aria-hidden="true" /> : <Users size={20} aria-hidden="true" />}</span>
                <div className={styles.summaryText}>
                  <p className={styles.name}>{owner.name}</p>
                  <p className={styles.muted}>
                    {owner.phone} · {owner.kind === "company" ? t("Rentakar şirkəti") : t("Şəxsi sahib")} · {t("{n} elan", { n: count })}
                  </p>
                  <p className={styles.muted}>{owner.accountId ? t("Hesaba bağlıdır") : owner.expectedEmail ? t("Qeydiyyatı gözlənilir: {email}", { email: owner.expectedEmail }) : t("Hesaba bağlı deyil")}</p>
                </div>
                <Button size="sm" icon={<Pencil size={16} aria-hidden="true" />} onClick={() => setEditing(owner)}>
                  {t("Redaktə et")}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      {editing && (
        <Dialog title={t("Sahibi redaktə et")} onClose={() => setEditing(null)} closeLabel={t("Bağla")}>
          <OwnerForm
            owner={editing}
            isAdmin
            onSaved={async () => {
              await onSaved();
              setEditing(null);
            }}
          />
        </Dialog>
      )}
    </>
  );
}
