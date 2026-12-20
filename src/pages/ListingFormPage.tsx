// /yeni-elan and /elan/:id/redakte. Checks who may post, then shows the listing form.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { CheckCircle2, LogIn, Lock } from "lucide-react";
import { api } from "../lib/api";
import { navigate } from "../lib/router";
import type { Listing, Workspace } from "../lib/types";
import { useT } from "../i18n/i18n";
import { useCatalog } from "../state/catalog";
import { useSession } from "../state/session";
import { useToast } from "../state/toast";
import { Container } from "../components/layout/Container";
import { CONTACT_EMAIL } from "../../shared/site.js";
import { ProfileForm } from "../components/account/ProfileForm";
import { ListingForm, initialValues, type ListingFormValues } from "../components/listing/ListingForm";
import { ButtonLink } from "../components/ui/Button";
import { Empty } from "../components/ui/Empty";
import { NotFoundPage } from "./NotFoundPage";
import styles from "./ListingFormPage.module.css";
import { usePageMeta } from "../lib/meta";

const NUMBER_KEYS = ["year", "seats", "deposit", "mileage", "minAge", "experience"] as const;

function details(values: ListingFormValues) {
  const out: Record<string, unknown> = {
    brand: values.brand,
    model: values.model.trim(),
    city: values.city,
    type: values.type,
    fuel: values.fuel,
    transmission: values.transmission,
    terms: values.terms,
    description: values.description,
    images: values.images,
    period: values.period,
    ...(values.period === "month" ? { monthlyPrice: Number(values.amount) } : { price: Number(values.amount) }),
  };
  for (const key of NUMBER_KEYS) out[key] = values[key] === "" ? null : Number(values[key]);
  return out;
}

export function ListingFormPage({ id }: { id?: string }) {
  const t = useT();
  const toast = useToast();
  const { user, profile, ready } = useSession();
  const { reload } = useCatalog();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [listing, setListing] = useState<Listing | null | undefined>(id ? undefined : null);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<null | "pending" | "active">(null);
  const editing = Boolean(id);

  usePageMeta({ title: editing ? t("Elanı redaktə et") : t("Yeni elan"), noindex: true });

  useEffect(() => {
    if (!user) return;
    let alive = true;
    api
      .workspace()
      .then((data) => alive && setWorkspace(data))
      .catch((failure) => alive && setLoadError((failure as Error).message));
    if (id)
      api
        .listing(id)
        .then(({ listing }) => alive && setListing(listing))
        .catch(() => alive && setListing(null));
    return () => {
      alive = false;
    };
  }, [user, id]);

  const initial = useMemo(
    () => (workspace && listing !== undefined ? initialValues(listing, profile, workspace.owners, Boolean(user?.isAdmin)) : null),
    [workspace, listing, profile, user],
  );

  const title = editing ? t("Elanı redaktə et") : t("Yeni elan");

  if (!ready) return <Shell title={title}><p className={styles.lead}>{t("Yüklənir…")}</p></Shell>;

  if (!user)
    return (
      <Shell title={title}>
        <Empty
          icon={<LogIn size={26} aria-hidden="true" />}
          title={t("Elan yerləşdirmək üçün hesabınıza daxil olun")}
          text={t("Qeydiyyat pulsuzdur və bir dəqiqə çəkir.")}
          action={<ButtonLink to={`/giris?next=${encodeURIComponent(editing ? `/elan/${id}/redakte` : "/yeni-elan")}`} variant="primary">{t("Daxil ol / Qeydiyyat")}</ButtonLink>}
        />
      </Shell>
    );

  if (loadError) return <Shell title={title}><Empty title={t("Məlumatı yükləmək olmadı")} text={loadError} /></Shell>;
  if (!initial) return <Shell title={title}><p className={styles.lead}>{t("Yüklənir…")}</p></Shell>;
  if (editing && !listing) return <NotFoundPage what="listing" />;

  if (!profile?.complete)
    return (
      <Shell title={title}>
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>{t("Əvvəlcə əlaqə məlumatlarınızı yazın")}</h2>
          <p className={styles.lead}>{t("Kirayəçilər sizinlə bu ad və nömrə ilə əlaqə saxlayacaq.")}</p>
          <ProfileForm submitLabel={t("Davam et")} />
        </section>
      </Shell>
    );

  const own = workspace ? workspace.cars.length + workspace.pending.length : 0;
  if (!editing && !user.isAdmin && own >= 1)
    return (
      <Shell title={title}>
        <Empty
          icon={<Lock size={26} aria-hidden="true" />}
          title={t("Pulsuz hesab üçün 1 elan limiti var")}
          text={t("Əlavə elan üçün bizə yazın: {email}. Mövcud elanınızı kabinetdən redaktə edə bilərsiniz.", { email: CONTACT_EMAIL })}
          action={<ButtonLink to="/kabinet/elanlar" variant="primary">{t("Elanlarım")}</ButtonLink>}
        />
      </Shell>
    );

  if (sent)
    return (
      <Shell title={title}>
        <Empty
          icon={<CheckCircle2 size={26} aria-hidden="true" />}
          title={sent === "pending" ? t("Elanınız yoxlanışa göndərildi") : t("Elan dərc olundu")}
          text={sent === "pending" ? t("Admin təsdiqləyəndən sonra elan kataloqda görünəcək. Statusu kabinetdə izləyə bilərsiniz.") : undefined}
          action={<ButtonLink to="/kabinet/elanlar" variant="primary">{t("Elanlarım")}</ButtonLink>}
        />
      </Shell>
    );

  const submit = async (values: ListingFormValues) => {
    setBusy(true);
    setError("");
    try {
      if (editing && listing) {
        const result = await api.updateListing({ id: listing.id, details: details(values), ...(user.isAdmin ? { promotion: values.promotion } : {}) });
        await reload();
        toast(result.status === "pending" ? t("Dəyişikliklər yoxlanışa göndərildi") : t("Dəyişikliklər saxlanıldı"));
        navigate(user.isAdmin ? `/elan/${listing.id}` : "/kabinet/elanlar");
        return;
      }
      const owner = values.ownerId
        ? { ownerId: values.ownerId }
        : { owner: values.owner.trim(), phone: values.phone, ownerKind: values.ownerKind, ...(user.isAdmin ? { ownerEmail: values.ownerEmail.trim() } : {}) };
      const result = await api.createListing({ ...details(values), ...owner, ...(user.isAdmin ? { promotion: values.promotion } : {}) });
      await reload();
      if (result.status === "active") navigate(`/elan/${result.id}`);
      else setSent("pending");
      window.scrollTo({ top: 0 });
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell title={title} wide>
      <ListingForm
        key={listing?.id ?? "new"}
        initial={initial}
        isAdmin={user.isAdmin}
        owners={workspace?.owners ?? []}
        editing={editing}
        busy={busy}
        serverError={error}
        onSubmit={submit}
      />
    </Shell>
  );
}

function Shell({ title, wide, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return (
    <Container className={styles.page}>
      <div className={wide ? styles.wide : styles.narrow}>
        <h1 className={styles.title}>{title}</h1>
        {children}
      </div>
    </Container>
  );
}
