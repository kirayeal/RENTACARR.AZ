// The listing form, in the order a renter reads a listing: the car, the price, the terms, contact; photos and
// their rules beside it on a computer (Turbo.az two-column form). Every control takes the form-row look (FieldRows).
import { useMemo, useState, type FormEvent } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { BRANDS, CATEGORIES, CITIES, FUELS, PROMOTIONS, TRANSMISSIONS } from "../../../shared/catalog.js";
import { modelsOf } from "../../../shared/models.js";
import { normalizePhone } from "../../../shared/phone.js";
import { shownPrice, type PricePeriod } from "../../../shared/price.js";
import { PHONE_EXAMPLE } from "../../../shared/site.js";
import type { Listing, Owner, OwnerKind, Profile, Promotion } from "../../lib/types";
import { useT } from "../../i18n/i18n";
import { Button } from "../ui/Button";
import { Combobox } from "../ui/Combobox";
import { Segmented, SelectField, TextArea, TextField } from "../ui/Field";
import { FieldRows } from "../ui/FieldRows";
import styles from "./ListingForm.module.css";

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR + 2 - 1980 }, (_, i) => THIS_YEAR + 1 - i);
const MAX_PHOTOS = 8;

export interface ListingFormValues {
  brand: string; model: string; year: string; type: string; fuel: string; transmission: string; seats: string;
  city: string; period: PricePeriod; amount: string; deposit: string; mileage: string;
  minAge: string; experience: string; terms: string; description: string; images: string[];
  ownerId: string; owner: string; phone: string; ownerKind: OwnerKind; ownerEmail: string; promotion: Promotion;
}

const text = (value: number | null | undefined) => (value === null || value === undefined ? "" : String(value));

export function initialValues(listing: Listing | null, profile: Profile | null, owners: Owner[], isAdmin: boolean): ListingFormValues {
  const ownOwner = !isAdmin ? owners[0] : undefined;
  return {
    brand: listing?.brand ?? "",
    model: listing?.model ?? "",
    year: text(listing?.year),
    type: listing?.type ?? "",
    fuel: listing?.fuel ?? "Benzin",
    transmission: listing?.transmission ?? "Avtomat",
    seats: text(listing?.seats ?? 5),
    city: listing?.city ?? "Bakı",
    period: listing ? shownPrice(listing).period : "day",
    amount: listing ? text(shownPrice(listing).amount) : "",
    deposit: text(listing?.deposit ?? 0),
    mileage: text(listing?.mileage ?? 250),
    minAge: text(listing?.minAge ?? 21),
    experience: text(listing?.experience ?? 1),
    terms: listing?.terms ?? "",
    description: listing?.description ?? "",
    images: listing?.images?.filter((src) => src !== "/photos/journey.jpg") ?? [],
    ownerId: listing?.ownerId ?? ownOwner?.id ?? "",
    owner: ownOwner?.name ?? profile?.name ?? "",
    phone: ownOwner?.phone ?? profile?.phone ?? "",
    ownerKind: ownOwner?.kind ?? profile?.kind ?? "person",
    ownerEmail: "",
    promotion: listing?.promotion ?? "standard",
  };
}

type Errors = Partial<Record<keyof ListingFormValues | "form", string>>;

interface Props {
  initial: ListingFormValues;
  isAdmin: boolean;
  owners: Owner[];
  editing: boolean;
  busy: boolean;
  serverError: string;
  onSubmit: (values: ListingFormValues) => void;
}

export function ListingForm({ initial, isAdmin, owners, editing, busy, serverError, onSubmit }: Props) {
  const t = useT();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [photo, setPhoto] = useState("");
  const set = <K extends keyof ListingFormValues>(key: K, value: ListingFormValues[K]) => {
    setValues((old) => ({ ...old, [key]: value }));
    setErrors((old) => ({ ...old, [key]: undefined }));
  };
  const digits = (key: keyof ListingFormValues) => (e: { target: { value: string } }) => set(key, e.target.value.replace(/\D/g, "").slice(0, 7) as never);

  // A listing for an existing owner (admin) or the user's own owner profile needs no new contact fields.
  const ownerLocked = Boolean(values.ownerId);
  const ownerOptions = useMemo(() => owners.map((owner) => ({ value: owner.id, label: `${owner.name} · ${owner.phone}` })), [owners]);

  const validate = (): Errors => {
    const e: Errors = {};
    const need = t("Bu xananı doldurun.");
    const range = (key: keyof ListingFormValues, min: number, max: number, optional = false) => {
      const raw = String(values[key] ?? "");
      if (raw === "") {
        if (!optional) e[key] = need;
        return;
      }
      const n = Number(raw);
      if (!Number.isFinite(n) || n < min || n > max) e[key] = t("{min}–{max} arası rəqəm yazın.", { min, max });
    };
    if (!values.brand) e.brand = need;
    if (!values.model.trim()) e.model = need;
    if (!values.year) e.year = need;
    if (!values.type) e.type = need;
    if (!values.city) e.city = need;
    if (values.period === "month") range("amount", 1, 300000);
    else range("amount", 1, 10000);
    range("deposit", 0, 100000);
    range("mileage", 1, 10000);
    range("minAge", 18, 80);
    range("experience", 0, 60);
    range("seats", 1, 50);
    if (!editing && !ownerLocked) {
      if (!values.owner.trim()) e.owner = need;
      try {
        normalizePhone(values.phone);
      } catch {
        e.phone = t("Mobil nömrəni düzgün daxil edin: {example}", { example: PHONE_EXAMPLE });
      }
      if (isAdmin && values.ownerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.ownerEmail.trim())) e.ownerEmail = t("E-poçt ünvanını düzgün daxil edin.");
    }
    return e;
  };

  const addPhoto = () => {
    const url = photo.trim();
    if (!/^https:\/\/\S+$/i.test(url)) return setErrors((old) => ({ ...old, images: t("Foto ünvanı https:// ilə başlamalıdır.") }));
    if (values.images.includes(url)) return setPhoto("");
    set("images", [...values.images, url].slice(0, MAX_PHOTOS));
    setPhoto("");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    const first = Object.keys(found).find((key) => found[key as keyof Errors]);
    if (first) {
      document.querySelector<HTMLElement>(`[data-field="${first}"] input, [data-field="${first}"] select, [data-field="${first}"] textarea`)?.focus();
      return;
    }
    onSubmit(values);
  };

  const field = (key: keyof ListingFormValues) => ({ "data-field": key });
  const rules = [
    t("Ən çox {n} foto əlavə edin.", { n: MAX_PHOTOS }),
    t("İlk foto elanın kartında görünür."),
    t("Yalnız avtomobilin real fotoları."),
    t("Foto ünvanı https:// ilə başlamalıdır."),
    t("Üzərində nömrə və ya reklam yazısı olmasın."),
    t("Foto olmasa ümumi şəkil göstərilir."),
  ];

  return (
    <FieldRows>
      <form className={styles.form} onSubmit={submit} noValidate>
        <section className={styles.section} aria-labelledby="car-title">
          <h2 className={styles.sectionTitle} id="car-title">{t("Avtomobil")}</h2>
          <div {...field("brand")}>
            <Combobox label={t("Marka")} value={values.brand} options={BRANDS} onChange={(v) => set("brand", v)} placeholder={t("Seçin")} noMatch={t("Heç nə tapılmadı")} error={errors.brand} required />
          </div>
          <div {...field("model")}>
            <TextField label={t("Model")} value={values.model} onChange={(e) => set("model", e.target.value)} maxLength={60} placeholder={t("Məsələn, Camry")} list="form-models" autoComplete="off" error={errors.model} required />
            <datalist id="form-models">
              {modelsOf(values.brand).map((model) => <option key={model} value={model} />)}
            </datalist>
          </div>
          <div {...field("year")}>
            <SelectField label={t("Buraxılış ili")} value={values.year} onChange={(e) => set("year", e.target.value)} error={errors.year} required>
              <option value="">{t("Seçin")}</option>
              {YEARS.map((year) => <option key={year} value={year}>{year}</option>)}
            </SelectField>
          </div>
          <div {...field("type")}>
            <SelectField label={t("Kateqoriya")} value={values.type} onChange={(e) => set("type", e.target.value)} error={errors.type} required>
              <option value="">{t("Seçin")}</option>
              {CATEGORIES.map((item) => <option key={item} value={item}>{t(item)}</option>)}
            </SelectField>
          </div>
          <div {...field("transmission")}>
            <SelectField label={t("Sürətlər qutusu")} value={values.transmission} onChange={(e) => set("transmission", e.target.value)}>
              {TRANSMISSIONS.map((item) => <option key={item} value={item}>{t(item)}</option>)}
            </SelectField>
          </div>
          <div {...field("fuel")}>
            <SelectField label={t("Yanacaq növü")} value={values.fuel} onChange={(e) => set("fuel", e.target.value)}>
              {FUELS.map((item) => <option key={item} value={item}>{t(item)}</option>)}
            </SelectField>
          </div>
          <div {...field("seats")}>
            <TextField label={t("Oturacaq sayı")} inputMode="numeric" value={values.seats} onChange={digits("seats")} error={errors.seats} />
          </div>
          <div {...field("city")}>
            <Combobox label={t("Şəhər")} value={values.city} options={CITIES} onChange={(v) => set("city", v)} display={t} noMatch={t("Heç nə tapılmadı")} error={errors.city} required />
          </div>
          <div {...field("description")}>
            <TextArea label={t("Təsvir")} placeholder={t("Avtomobilin vəziyyəti, avadanlığı, uşaq oturacağı və s.")} value={values.description} onChange={(e) => set("description", e.target.value)} maxLength={2000} hint={`${values.description.length} / 2000`} />
          </div>
        </section>

        <section className={styles.section} aria-labelledby="price-title">
          <h2 className={styles.sectionTitle} id="price-title">{t("Qiymət")}</h2>
          <Segmented
            name="period"
            label={t("Qiymət növü")}
            value={values.period}
            onChange={(v) => set("period", v)}
            options={[{ value: "day", label: t("Günlük") }, { value: "month", label: t("Aylıq") }]}
          />
          <div {...field("amount")}>
            <TextField label={values.period === "month" ? t("Aylıq qiymət") : t("Günlük qiymət")} inputMode="numeric" suffix="₼" value={values.amount} onChange={digits("amount")} error={errors.amount} required />
          </div>
          <div {...field("deposit")}>
            <TextField label={t("Depozit")} hint={t("Depozit yoxdursa 0 yazın.")} inputMode="numeric" suffix="₼" value={values.deposit} onChange={digits("deposit")} error={errors.deposit} />
          </div>
        </section>

        <section className={styles.section} aria-labelledby="terms-form-title">
          <h2 className={styles.sectionTitle} id="terms-form-title">{t("Kirayə şərtləri")}</h2>
          <div {...field("mileage")}>
            <TextField label={t("Günlük yürüş limiti")} inputMode="numeric" suffix={t("km")} value={values.mileage} onChange={digits("mileage")} error={errors.mileage} />
          </div>
          <div {...field("minAge")}>
            <TextField label={t("Minimum yaş")} inputMode="numeric" value={values.minAge} onChange={digits("minAge")} error={errors.minAge} />
          </div>
          <div {...field("experience")}>
            <TextField label={t("Sürücülük stajı, il")} inputMode="numeric" value={values.experience} onChange={digits("experience")} error={errors.experience} />
          </div>
          <div {...field("terms")}>
            <TextArea label={t("Əlavə şərtlər")} placeholder={t("Sığorta, təhvil yeri, ödəniş qaydası, şəhərdən çıxış…")} value={values.terms} onChange={(e) => set("terms", e.target.value)} maxLength={2000} />
          </div>
        </section>

        <section className={[styles.section, styles.photoSection].join(" ")} aria-labelledby="photo-title">
          <h2 className={styles.sectionTitle} id="photo-title">{t("Fotolar")}</h2>
          <div className={styles.photoAdd} {...field("images")}>
            <TextField
              label={t("Foto ünvanı")}
              placeholder="https://…"
              value={photo}
              onChange={(e) => setPhoto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addPhoto();
                }
              }}
              error={errors.images}
              disabled={values.images.length >= MAX_PHOTOS}
            />
            <div className={styles.photoButton}>
              <Button icon={<ImagePlus aria-hidden="true" />} onClick={addPhoto} disabled={!photo.trim() || values.images.length >= MAX_PHOTOS}>
                {t("Əlavə et")}
              </Button>
            </div>
          </div>
          {values.images.length > 0 && (
            <ul className={styles.photos}>
              {values.images.map((src, index) => (
                <li key={src} className={styles.photo}>
                  <img className={styles.photoImage} src={src} alt={t("Foto {n}", { n: index + 1 })} loading="lazy" />
                  {index === 0 && <span className={styles.cover}>{t("Əsas foto")}</span>}
                  <button type="button" className={styles.remove} aria-label={t("Fotonu sil")} onClick={() => set("images", values.images.filter((x) => x !== src))}>
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <ul className={styles.rules} aria-label={t("Foto qaydaları")}>
            {rules.map((rule) => <li key={rule} className={styles.rule}>{rule}</li>)}
          </ul>
        </section>

        {!editing && (
          <section className={styles.section} aria-labelledby="contact-form-title">
            <h2 className={styles.sectionTitle} id="contact-form-title">{t("Əlaqə")}</h2>
            {isAdmin && ownerOptions.length > 0 && (
              <SelectField label={t("Sahib")} value={values.ownerId} onChange={(e) => set("ownerId", e.target.value)}>
                <option value="">{t("Yeni sahib əlavə et")}</option>
                {ownerOptions.map((owner) => <option key={owner.value} value={owner.value}>{owner.label}</option>)}
              </SelectField>
            )}
            {ownerLocked ? (
              <p className={styles.note}>{t("Elan seçilmiş sahibin adı və nömrəsi ilə dərc olunacaq.")}</p>
            ) : (
              <>
                <Segmented
                  name="ownerKind"
                  label={t("Elan sahibi")}
                  value={values.ownerKind}
                  onChange={(v) => set("ownerKind", v)}
                  options={[{ value: "person", label: t("Şəxsi sahib") }, { value: "company", label: t("Rentakar şirkəti") }]}
                />
                <div {...field("owner")}>
                  <TextField label={values.ownerKind === "company" ? t("Şirkətin adı") : t("Ad")} value={values.owner} onChange={(e) => set("owner", e.target.value)} maxLength={80} error={errors.owner} required />
                </div>
                <div {...field("phone")}>
                  <TextField label={t("Mobil nömrə")} type="tel" inputMode="tel" placeholder={PHONE_EXAMPLE} value={values.phone} onChange={(e) => set("phone", e.target.value)} error={errors.phone} required />
                </div>
                {isAdmin && (
                  <div {...field("ownerEmail")}>
                    <TextField label={t("Sahibin e-poçtu")} hint={t("Sahib bu ünvanla qeydiyyatdan keçəndə elanı öz kabinetində görəcək.")} type="email" value={values.ownerEmail} onChange={(e) => set("ownerEmail", e.target.value)} error={errors.ownerEmail} />
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {isAdmin && (
          <section className={styles.section} aria-labelledby="promo-title">
            <h2 className={styles.sectionTitle} id="promo-title">{t("Təqdimat")}</h2>
            <Segmented
              name="promotion"
              label={t("Elanın növü")}
              value={values.promotion}
              onChange={(v) => set("promotion", v)}
              options={PROMOTIONS.map((p) => ({ value: p as Promotion, label: p === "standard" ? t("Adi") : p === "vip" ? "VIP" : "Premium" }))}
            />
          </section>
        )}

        <div className={styles.submit}>
          {serverError && (
            <p className={styles.error} role="alert">
              {serverError}
            </p>
          )}
          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? t("Göndərilir…") : editing ? t("Dəyişiklikləri saxla") : isAdmin ? t("Elanı dərc et") : t("Elanı yoxlanışa göndər")}
          </Button>
          {!isAdmin && <p className={styles.note}>{t("Elan admin təsdiqləyəndən sonra kataloqda görünür.")}</p>}
        </div>
      </form>
    </FieldRows>
  );
}
