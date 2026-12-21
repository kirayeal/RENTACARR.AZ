// The new and edit listing form, laid out as Turbo.az's form: one white card with the car's name on top and
// "Sıfırla" on the right, then framed sections (the car, photos, equipment, rental terms, description, price,
// contact) and the send button. A new listing opens step by step: marka, then model, then il, then the rest.
import { useMemo, useState, type FormEvent } from "react";
import { BRANDS, CATEGORIES, CITIES, EQUIPMENT, FUELS, POPULAR_BRANDS, PROMOTIONS, SEAT_COUNTS, TRANSMISSIONS } from "../../../shared/catalog.js";
import { modelsOf } from "../../../shared/models.js";
import { normalizePhone } from "../../../shared/phone.js";
import { shownPrice, type PricePeriod } from "../../../shared/price.js";
import { PHONE_EXAMPLE } from "../../../shared/site.js";
import type { Listing, Owner, OwnerKind, Profile, Promotion } from "../../lib/types";
import { Link } from "../../lib/router";
import { useT } from "../../i18n/i18n";
import { Button } from "../ui/Button";
import { Chips, MultiChips } from "./form/Chips";
import { FormBox } from "./form/FormBox";
import { FormCard } from "./form/FormCard";
import { AreaBox, InputBox, UnitSelect } from "./form/InputBox";
import { PhotoTiles } from "./form/PhotoTiles";
import { PickBox } from "./form/PickBox";
import { Swatches } from "./form/Swatches";
import styles from "./ListingForm.module.css";

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR + 2 - 1980 }, (_, i) => String(THIS_YEAR + 1 - i));
const MAX_PHOTOS = 8;
const MAX_TEXT = 2000;

export interface ListingFormValues {
  brand: string; model: string; year: string; type: string; fuel: string; transmission: string; seats: string;
  color: string; equipment: string[];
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
    color: listing?.color ?? "",
    equipment: listing?.equipment ?? [],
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

type Errors = Partial<Record<keyof ListingFormValues, string>>;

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
  const set = <K extends keyof ListingFormValues>(key: K, value: ListingFormValues[K]) => {
    setValues((old) => ({ ...old, [key]: value }));
    setErrors((old) => ({ ...old, [key]: undefined }));
  };
  const digits = (key: keyof ListingFormValues) => (e: { target: { value: string } }) => set(key, e.target.value.replace(/\D/g, "").slice(0, 7) as never);
  const clear = (key: keyof ListingFormValues) => () => set(key, "" as never);

  // A new listing opens step by step, as on Turbo.az; editing shows everything.
  const step = editing ? 3 : !values.brand ? 0 : !values.model.trim() ? 1 : !values.year ? 2 : 3;
  const changed = JSON.stringify(values) !== JSON.stringify(initial);

  // A listing for an existing owner (admin) or the user's own owner profile needs no new contact fields.
  const ownerLocked = Boolean(values.ownerId);
  const ownerName = useMemo(() => new Map(owners.map((owner) => [owner.id, `${owner.name} · ${owner.phone}`])), [owners]);

  const validate = (): Errors => {
    const e: Errors = {};
    const need = t("Bu xananı doldurun.");
    const range = (key: keyof ListingFormValues, min: number, max: number) => {
      const raw = String(values[key] ?? "");
      const n = Number(raw);
      if (raw === "") e[key] = need;
      else if (!Number.isFinite(n) || n < min || n > max) e[key] = t("{min}–{max} arası rəqəm yazın.", { min, max });
    };
    if (!values.brand) e.brand = need;
    if (!values.model.trim()) e.model = need;
    if (!values.year) e.year = need;
    if (!values.type) e.type = need;
    if (!values.city) e.city = need;
    range("amount", 1, values.period === "month" ? 300000 : 10000);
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

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    onSubmit(values);
  };

  const title = values.brand ? `${values.brand} ${values.model}`.trim() : editing ? t("Elanı redaktə et") : t("Yeni elan");
  const subtitle = [values.year && t("{year} il", { year: values.year }), values.type && t(values.type)].filter(Boolean).join(" • ");

  return (
    <FormCard
      title={title}
      subtitle={subtitle}
      action={
        <button type="button" className={styles.reset} disabled={!changed} onClick={() => { setValues(initial); setErrors({}); }}>
          {t("Sıfırla")}
        </button>
      }
    >
      <form className={styles.form} onSubmit={submit} noValidate>
        <FormBox id="form-car" label={t("Avtomobil")}>
          <PickBox
            name="brand"
            label={t("Marka")}
            value={values.brand}
            groups={[{ title: t("Populyar"), items: POPULAR_BRANDS }, { title: t("Bütün markalar"), items: BRANDS }]}
            onChange={(v) => {
              set("brand", v);
              if (v !== values.brand) set("model", "");
            }}
            noMatch={t("Heç nə tapılmadı")}
            error={errors.brand}
            required
            inline={{ columns: 3, scroll: true }}
          />
          {step >= 1 && (
            <PickBox name="model" label={t("Model")} value={values.model} groups={[{ items: modelsOf(values.brand) }]} onChange={(v) => set("model", v.slice(0, 60))} free noMatch={t("Siyahıda yoxdur, yazdığınız saxlanılacaq")} error={errors.model} required inline={{ columns: 3, limit: 20, more: t("Bütün modellər") }} />
          )}
          {step >= 2 && <PickBox name="year" label={t("Buraxılış ili")} value={values.year} groups={[{ items: YEARS }]} onChange={(v) => set("year", v)} noMatch={t("Heç nə tapılmadı")} error={errors.year} required inline={{ columns: 4, limit: 8 }} />}
          {step >= 3 && (
            <>
              <PickBox name="type" label={t("Kateqoriya")} value={values.type} groups={[{ items: CATEGORIES }]} display={t} onChange={(v) => set("type", v)} noMatch={t("Heç nə tapılmadı")} error={errors.type} required />
              <div className={styles.groups}>
                <Chips label={t("Yanacaq növü")} required value={values.fuel} onChange={(v) => set("fuel", v)} options={FUELS.map((v) => ({ value: v, label: t(v) }))} />
                <Chips label={t("Sürətlər qutusu")} required value={values.transmission} onChange={(v) => set("transmission", v)} options={TRANSMISSIONS.map((v) => ({ value: v, label: t(v) }))} />
                <Chips
                  label={t("Oturacaq sayı")}
                  required
                  round
                  value={values.seats}
                  onChange={(v) => set("seats", v)}
                  error={errors.seats}
                  options={[...new Set([...SEAT_COUNTS.map(String), values.seats].filter(Boolean))].sort((a, b) => Number(a) - Number(b)).map((v) => ({ value: v, label: v }))}
                />
                <Swatches label={t("Rəng")} value={values.color} onChange={(v) => set("color", v)} />
              </div>
            </>
          )}
        </FormBox>

        {step >= 3 && (
          <>
            <FormBox id="form-photos" title={t("Şəkillər")}>
              <PhotoTiles images={values.images} max={MAX_PHOTOS} onChange={(v) => set("images", v)} />
            </FormBox>

            <FormBox id="form-equipment" title={t("Avtomobilin təchizatı")}>
              <MultiChips values={values.equipment} onChange={(v) => set("equipment", v)} options={EQUIPMENT.map((v) => ({ value: v, label: t(v) }))} />
            </FormBox>

            <FormBox id="form-terms" title={t("Kirayə şərtləri")}>
              <InputBox name="mileage" label={t("Günlük yürüş limiti, km")} inputMode="numeric" value={values.mileage} onChange={digits("mileage")} onClear={clear("mileage")} error={errors.mileage} required />
              <InputBox name="minAge" label={t("Minimum yaş")} inputMode="numeric" value={values.minAge} onChange={digits("minAge")} onClear={clear("minAge")} error={errors.minAge} required />
              <InputBox name="experience" label={t("Sürücülük stajı, il")} inputMode="numeric" value={values.experience} onChange={digits("experience")} onClear={clear("experience")} error={errors.experience} required />
              <InputBox name="deposit" label={t("Depozit, ₼ (yoxdursa 0)")} inputMode="numeric" value={values.deposit} onChange={digits("deposit")} onClear={clear("deposit")} error={errors.deposit} required />
              <AreaBox
                label={t("Əlavə şərtlər")}
                name="terms"
                placeholder={t("Sığorta, təhvil yeri, ödəniş qaydası, şəhərdən çıxış…")}
                value={values.terms}
                maxLength={MAX_TEXT}
                onChange={(e) => set("terms", e.target.value)}
              />
            </FormBox>

            <FormBox id="form-description" title={t("Əlavə məlumat")} aside={t("{n} simvol qalıb", { n: MAX_TEXT - values.description.length })}>
              <AreaBox
                label={t("Əlavə məlumat")}
                name="description"
                placeholder={t("Avtomobilin üstünlüklərini və vacib məqamları yazın")}
                value={values.description}
                maxLength={MAX_TEXT}
                onChange={(e) => set("description", e.target.value)}
              />
            </FormBox>

            <FormBox id="form-price" title={t("Qiymət")}>
              <PickBox name="city" label={t("Şəhər")} value={values.city} groups={[{ items: CITIES }]} display={t} onChange={(v) => set("city", v)} noMatch={t("Heç nə tapılmadı")} error={errors.city} required />
              <InputBox
                name="amount"
                label={t("Qiymət, ₼")}
                inputMode="numeric"
                value={values.amount}
                onChange={digits("amount")}
                onClear={clear("amount")}
                error={errors.amount}
                required
                after={
                  <UnitSelect aria-label={t("Qiymət növü")} value={values.period} onChange={(e) => set("period", e.target.value as PricePeriod)}>
                    <option value="day">{t("gün")}</option>
                    <option value="month">{t("ay")}</option>
                  </UnitSelect>
                }
              />
            </FormBox>

            {!editing && (
              <FormBox id="form-contact" title={t("Əlaqə məlumatları")}>
                {isAdmin && owners.length > 0 && (
                  <PickBox
                    name="ownerId"
                    label={t("Sahib (boş: yeni sahib)")}
                    value={values.ownerId}
                    groups={[{ items: owners.map((owner) => owner.id) }]}
                    display={(id) => ownerName.get(id) ?? ""}
                    onChange={(v) => set("ownerId", v)}
                    noMatch={t("Heç nə tapılmadı")}
                  />
                )}
                {ownerLocked ? (
                  <p className={styles.note}>{t("Elan seçilmiş sahibin adı və nömrəsi ilə dərc olunacaq.")}</p>
                ) : (
                  <>
                    <Chips
                      label={t("Elan sahibi")}
                      value={values.ownerKind}
                      onChange={(v) => set("ownerKind", v)}
                      options={[{ value: "person", label: t("Şəxsi sahib") }, { value: "company", label: t("Rentakar şirkəti") }]}
                    />
                    <InputBox name="owner" label={values.ownerKind === "company" ? t("Şirkətin adı") : t("Adınız")} value={values.owner} maxLength={80} onChange={(e) => set("owner", e.target.value)} onClear={clear("owner")} error={errors.owner} required />
                    <InputBox name="phone" label={t("Mobil nömrə")} type="tel" inputMode="tel" value={values.phone} onChange={(e) => set("phone", e.target.value)} onClear={clear("phone")} error={errors.phone} required />
                    {isAdmin && (
                      <InputBox name="ownerEmail" label={t("Sahibin e-poçtu")} type="email" value={values.ownerEmail} onChange={(e) => set("ownerEmail", e.target.value)} onClear={clear("ownerEmail")} error={errors.ownerEmail} />
                    )}
                  </>
                )}
              </FormBox>
            )}

            {isAdmin && (
              <FormBox id="form-promotion" title={t("Elanın növü")}>
                <Chips value={values.promotion} onChange={(v) => set("promotion", v)} options={PROMOTIONS.map((p) => ({ value: p as Promotion, label: p === "standard" ? t("Adi") : p === "vip" ? "VIP" : "Premium" }))} />
              </FormBox>
            )}

            {serverError && (
              <p className={styles.error} role="alert">
                {serverError}
              </p>
            )}
            <div className={styles.footer}>
              <p className={styles.terms}>
                {t("Elanı göndərməklə saytın")}{" "}
                <Link to="/qaydalar" className={styles.termsLink}>{t("Kirayə qaydaları")}</Link>{" "}
                {t("və")}{" "}
                <Link to="/mexfilik" className={styles.termsLink}>{t("Məxfilik siyasəti")}</Link>{" "}
                {t("ilə razılaşırsınız.")}
              </p>
              <Button type="submit" variant="form" disabled={busy}>
                {busy ? t("Göndərilir…") : editing ? t("Dəyişiklikləri saxla") : isAdmin ? t("Elanı dərc et") : t("Davam et")}
              </Button>
            </div>
          </>
        )}
      </form>
    </FormCard>
  );
}
