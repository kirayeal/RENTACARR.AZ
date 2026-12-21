// Boxes of the listing form, measured on Turbo.az: a 54px box with the label inside it (16px while empty,
// 12px at the top once filled), a grey fill once it has a value, an × that clears it and an error line
// under it. Also the small unit select beside a box (km, ₼) and the tall grey text area.
import { useId, type InputHTMLAttributes, type ReactNode, type Ref, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { useT } from "../../../i18n/i18n";
import { ChevronIcon } from "../../ui/ChevronIcon";
import styles from "./InputBox.module.css";

interface BoxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value"> {
  label: string;
  value: string;
  error?: string;
  /** Shows the × while the box has a value. */
  onClear?: () => void;
  /** Shows the "open" chevron at the right edge (a box that opens a list). */
  chevron?: boolean;
  /** A control beside the box, such as the unit select. */
  after?: ReactNode;
  /** Shown right under the box, over the page (an open list). */
  below?: ReactNode;
  /** Shown under the box and its error in the page flow (an open inline list). */
  under?: ReactNode;
  inputRef?: Ref<HTMLInputElement>;
}

export function InputBox({ label, value, error, onClear, chevron, after, below, under, inputRef, id, required, className, ...rest }: BoxProps) {
  const t = useT();
  const auto = useId();
  const fieldId = id || auto;
  return (
    <div className={[styles.field, className].filter(Boolean).join(" ")}>
      <div className={styles.row}>
        <div className={styles.box}>
          <input
            ref={inputRef}
            id={fieldId}
            className={[styles.input, (onClear || chevron) && styles.withEnd, error && styles.invalid].filter(Boolean).join(" ")}
            value={value}
            placeholder=" "
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? fieldId + "-error" : undefined}
            {...rest}
          />
          <label className={styles.label} htmlFor={fieldId}>
            {label}
            {required && <span className={styles.star} aria-hidden="true">*</span>}
          </label>
          {onClear && value ? (
            <button type="button" className={styles.clear} aria-label={t("Təmizlə")} onClick={onClear}>
              <svg className={styles.cross} viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <path d="M1 1l13 13M14 1 1 14" />
              </svg>
            </button>
          ) : chevron ? (
            <ChevronIcon className={styles.chevron} />
          ) : null}
          {below}
        </div>
        {after}
      </div>
      {error && (
        <p className={styles.error} id={fieldId + "-error"} role="alert">
          {error}
        </p>
      )}
      {under}
    </div>
  );
}

/** The small select beside a box (km / mil, gün / ay). */
export function UnitSelect({ children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={styles.unit}>
      <select className={styles.unitSelect} {...rest}>
        {children}
      </select>
      <ChevronIcon className={styles.chevron} />
    </div>
  );
}

/** The tall grey text area of the "Əlavə məlumat" and rental terms sections. */
export function AreaBox({ label, error, id, ...rest }: { label: string; error?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const fieldId = id || auto;
  return (
    <div className={styles.field}>
      <label className={styles.hiddenLabel} htmlFor={fieldId}>
        {label}
      </label>
      <textarea id={fieldId} className={styles.area} aria-invalid={error ? true : undefined} {...rest} />
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
