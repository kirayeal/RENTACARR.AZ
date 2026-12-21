// The search band above the catalogue, laid out like Turbo.az's: two rows of fields with the label
// inside each box, a third row with today's count, "Sıfırla", "Daha çox filtr" and the red button.
// The search is applied with the button and kept in the address (?brand=BMW&priceMax=100).
import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { BRANDS, CATEGORIES, CITIES, FUELS, SEAT_STEPS, TRANSMISSIONS } from "../../../shared/catalog.js";
import { modelsOf } from "../../../shared/models.js";
import { EMPTY_FILTERS, activeFilterCount, type Filters } from "../../../shared/search.js";
import { useT } from "../../i18n/i18n";
import { Combobox } from "../ui/Combobox";
import { Segmented } from "../ui/Field";
import styles from "./SearchPanel.module.css";

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR + 2 - 1980 }, (_, i) => THIS_YEAR + 1 - i);

interface Props {
  filters: Filters;
  /** How many listings were added today; shown as the "Bu gün" link. */
  today: number;
  onApply: (filters: Filters) => void;
}

/** A native select whose first option doubles as its label (Turbo.az shows the label inside the box). */
function Select({ label, value, onChange, children, joined }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode; joined?: "start" | "end" }) {
  return (
    <select
      aria-label={label}
      className={[styles.select, value === "" && styles.empty, joined === "start" && styles.joinStart, joined === "end" && styles.joinEnd].filter(Boolean).join(" ")}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{label}</option>
      {children}
    </select>
  );
}

/** A number box whose placeholder is its label. */
function NumberBox({ label, value, onChange, joined }: { label: string; value: string; onChange: (value: string) => void; joined: "start" | "end" }) {
  const id = useId();
  return (
    <>
      <label htmlFor={id} className={styles.hidden}>
        {label}
      </label>
      <input
        id={id}
        inputMode="numeric"
        className={[styles.input, joined === "start" ? styles.joinStart : styles.joinEnd].join(" ")}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, 6))}
      />
    </>
  );
}

/** An on/off chip such as "Depozitsiz". */
function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" className={[styles.toggle, on && styles.toggleOn].filter(Boolean).join(" ")} aria-pressed={on} onClick={() => onChange(!on)}>
      {label}
    </button>
  );
}

export function SearchPanel({ filters, today, onApply }: Props) {
  const t = useT();
  const [draft, setDraft] = useState<Filters>(filters);
  const [more, setMore] = useState(false);
  useEffect(() => setDraft(filters), [filters]);

  const set = <K extends keyof Filters>(key: K, value: Filters[K]) => setDraft((old) => ({ ...old, [key]: value }));
  const hiddenActive = activeFilterCount({ ...EMPTY_FILTERS, fuel: draft.fuel, seats: draft.seats, transmission: draft.transmission === "Avtomat" ? "" : draft.transmission });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onApply(draft);
  };

  return (
    <form className={styles.panel} onSubmit={submit} role="search" aria-label={t("Avtomobil axtarışı")}>
      <div className={styles.grid}>
        <div className={styles.duo}>
          <Combobox
            hideLabel
            label={t("Marka")}
            placeholder={t("Marka")}
            value={draft.brand}
            options={BRANDS}
            allLabel={t("Sıfırla")}
            onChange={(value) => setDraft((old) => ({ ...old, brand: value, model: value === old.brand ? old.model : "" }))}
            noMatch={t("Heç nə tapılmadı")}
            display={t}
          />
          {/* As on Turbo.az, the model list opens only once a brand is chosen. */}
          <Combobox hideLabel label={t("Model")} placeholder={t("Model")} value={draft.model} options={modelsOf(draft.brand)} allLabel={t("Sıfırla")} disabled={!draft.brand} onChange={(value) => set("model", value)} noMatch={t("Heç nə tapılmadı")} />
        </div>
        {/* Phones show the short search (brand, model, city, price); these fields wait behind "Daha çox filtr". */}
        <div className={[styles.extra, more && styles.extraOpen].filter(Boolean).join(" ")}>
          <Segmented
            name="search-owner"
            value={draft.owner || "all"}
            onChange={(value) => set("owner", value === "all" ? "" : value)}
            options={[
              { value: "all", label: t("Hamısı") },
              { value: "company", label: t("Şirkət") },
              { value: "person", label: t("Şəxsi") },
            ]}
          />
        </div>
        <div className={styles.wide}>
          <Combobox hideLabel label={t("Şəhər")} placeholder={t("Şəhər")} value={draft.city} options={CITIES} allLabel={t("Sıfırla")} onChange={(value) => set("city", value)} noMatch={t("Heç nə tapılmadı")} display={t} />
        </div>
        <div className={styles.pair}>
          <NumberBox label={t("Qiymət, min.")} value={draft.priceMin} onChange={(value) => set("priceMin", value)} joined="start" />
          <NumberBox label={t("maks.")} value={draft.priceMax} onChange={(value) => set("priceMax", value)} joined="end" />
        </div>
        <div className={[styles.extra, more && styles.extraOpen].filter(Boolean).join(" ")}>
          <div className={styles.toggles}>
            <Toggle label={t("Avtomat")} on={draft.transmission === "Avtomat"} onChange={(on) => set("transmission", on ? "Avtomat" : "")} />
            <Toggle label={t("Depozitsiz")} on={draft.noDeposit} onChange={(on) => set("noDeposit", on)} />
          </div>
          <Select label={t("Kateqoriya")} value={draft.category} onChange={(value) => set("category", value)}>
            {CATEGORIES.map((item) => <option key={item} value={item}>{t(item)}</option>)}
          </Select>
          <div className={styles.pair}>
            <Select label={t("İl, min.")} value={draft.yearMin} onChange={(value) => set("yearMin", value)} joined="start">
              {YEARS.map((year) => <option key={year} value={year}>{year}</option>)}
            </Select>
            <Select label={t("maks.")} value={draft.yearMax} onChange={(value) => set("yearMax", value)} joined="end">
              {YEARS.map((year) => <option key={year} value={year}>{year}</option>)}
            </Select>
          </div>
        </div>

        {more && (
          <>
            <Select label={t("Yanacaq növü")} value={draft.fuel} onChange={(value) => set("fuel", value)}>
              {FUELS.map((item) => <option key={item} value={item}>{t(item)}</option>)}
            </Select>
            <Select label={t("Sürətlər qutusu")} value={draft.transmission} onChange={(value) => set("transmission", value)}>
              {TRANSMISSIONS.map((item) => <option key={item} value={item}>{t(item)}</option>)}
            </Select>
            <Select label={t("Yerlərin sayı")} value={draft.seats} onChange={(value) => set("seats", value)}>
              {SEAT_STEPS.map((item) => <option key={item} value={item}>{t("{n} və çox", { n: item })}</option>)}
            </Select>
          </>
        )}
      </div>

      <div className={styles.footer}>
        <p className={styles.today}>
          <span>{t("Bu gün:")}</span>
          <button type="button" className={styles.todayLink} onClick={() => onApply({ ...EMPTY_FILTERS, sort: "newest" })}>
            {t("{n} yeni elan", { n: today })}
          </button>
        </p>
        <div className={styles.tools}>
          {/* Turbo.az's "Hamısı | Satışdadır | Sifarişlə" place: here the price period. */}
          <div className={styles.period}>
            <Segmented
              name="search-period"
              value={draft.period || "all"}
              onChange={(value) => set("period", value === "all" ? "" : value)}
              options={[
                { value: "all", label: t("Hamısı") },
                { value: "day", label: t("Günlük") },
                { value: "month", label: t("Aylıq") },
              ]}
            />
          </div>
          <button type="button" className={styles.reset} onClick={() => onApply({ ...EMPTY_FILTERS, sort: draft.sort })}>
            {t("Sıfırla")}
          </button>
          <button type="button" className={styles.more} aria-expanded={more} onClick={() => setMore((open) => !open)}>
            {more ? t("Gizlət") : t("Daha çox filtr")}
            {!more && hiddenActive > 0 && <span className={styles.count}>{hiddenActive}</span>}
            {more ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
          </button>
          <button type="submit" className={styles.submit}>
            {t("Elanları göstər")}
          </button>
        </div>
      </div>
    </form>
  );
}
