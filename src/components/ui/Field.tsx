// Form controls with one look, Turbo.az style.
// - Default: the label sits inside the box (large while the box is empty, small at the top once it has
//   a value), then a hint or an error under the box.
// - hideLabel keeps the label for screen readers only and shows the placeholder instead (search panel).
// - Inside <FieldRows> (listing form): label column on the left on a computer; 54px row with the label
//   inside and a line under it on a phone or tablet.
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { useFieldRows } from "./FieldRows";
import styles from "./Field.module.css";

interface Wrap {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  /** Text shown inside the right edge of the field, such as "₼" or "km". */
  suffix?: string;
  className?: string;
  /** Keeps the label for screen readers only (the placeholder shows it instead). */
  hideLabel?: boolean;
}

/** How the label and box look: inside the box, in a form row, or for screen readers only. */
function useLook(label: ReactNode, hideLabel?: boolean) {
  const rows = useFieldRows();
  const shown = Boolean(label) && !hideLabel;
  return { rows, shown };
}

/** The visible label. It must come right after the control, so CSS can see whether the control is empty. */
function ShownLabel({ id, label, required, rows }: { id: string; label: ReactNode; required?: boolean; rows: boolean }) {
  return (
    <label className={rows ? styles.rowLabel : styles.floatLabel} htmlFor={id}>
      {label}
      {required && (
        <span className={styles.required} aria-hidden="true">
          {" *"}
        </span>
      )}
    </label>
  );
}

function Frame({ id, label, hint, error, className, hideLabel, rows, children }: Wrap & { id: string; rows: boolean; children: ReactNode }) {
  return (
    <div className={[rows ? styles.row : styles.field, className].filter(Boolean).join(" ")}>
      {label && hideLabel && (
        <label className={styles.hiddenLabel} htmlFor={id}>
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className={styles.error} id={id + "-note"} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className={styles.hint} id={id + "-note"}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Classes of the box: how the label sits (moving, always small at the top, or none) and whether it is wrong. */
function controlClass(rows: boolean, shown: boolean, fixed: boolean, error?: string) {
  const look = !shown ? null : rows ? (fixed ? styles.rowFixed : styles.rowControl) : fixed ? styles.floatingFixed : styles.floating;
  return [rows ? styles.rowBox : styles.control, look, error && styles.invalid].filter(Boolean).join(" ");
}

export function TextField({ label, hint, error, suffix, className, hideLabel, id, placeholder, ...rest }: Wrap & InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId();
  const fieldId = id || auto;
  const { rows, shown } = useLook(label, hideLabel);
  return (
    <Frame id={fieldId} label={label} hint={hint} error={error} className={className} hideLabel={hideLabel} rows={rows}>
      <div className={styles.box}>
        <input
          id={fieldId}
          className={[controlClass(rows, shown, false, error), suffix && styles.withSuffix].filter(Boolean).join(" ")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? fieldId + "-note" : undefined}
          placeholder={shown ? placeholder || " " : placeholder}
          {...rest}
        />
        {shown && <ShownLabel id={fieldId} label={label} required={rest.required} rows={rows} />}
        {suffix && <span className={styles.suffix}>{suffix}</span>}
      </div>
    </Frame>
  );
}

export function SelectField({ label, hint, error, className, hideLabel, id, children, ...rest }: Wrap & SelectHTMLAttributes<HTMLSelectElement>) {
  const auto = useId();
  const fieldId = id || auto;
  const { rows, shown } = useLook(label, hideLabel);
  return (
    <Frame id={fieldId} label={label} hint={hint} error={error} className={className} hideLabel={hideLabel} rows={rows}>
      <div className={styles.box}>
        <select
          id={fieldId}
          className={[controlClass(rows, shown, true, error), styles.select].join(" ")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? fieldId + "-note" : undefined}
          {...rest}
        >
          {children}
        </select>
        {shown && <ShownLabel id={fieldId} label={label} required={rest.required} rows={rows} />}
      </div>
    </Frame>
  );
}

export function TextArea({ label, hint, error, className, hideLabel, id, ...rest }: Wrap & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const fieldId = id || auto;
  const { rows, shown } = useLook(label, hideLabel);
  return (
    <Frame id={fieldId} label={label} hint={hint} error={error} className={className} hideLabel={hideLabel} rows={rows}>
      <div className={styles.box}>
        <textarea
          id={fieldId}
          className={[controlClass(rows, shown, true, error), styles.textarea].join(" ")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? fieldId + "-note" : undefined}
          {...rest}
        />
        {shown && <ShownLabel id={fieldId} label={label} required={rest.required} rows={rows} />}
      </div>
    </Frame>
  );
}

/** Two or three choices shown side by side (e.g. Şirkət / Şəxsi sahib). */
export function Segmented<T extends string>({
  label, value, options, onChange, name,
}: { label?: ReactNode; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void; name: string }) {
  const rows = useFieldRows();
  const labelId = useId();
  return (
    <div className={rows ? styles.segmentedRow : styles.segmented} role="radiogroup" aria-labelledby={label ? labelId : undefined}>
      {label && (
        <span className={rows ? styles.segmentedRowLabel : styles.label} id={labelId}>
          {label}
        </span>
      )}
      <div className={styles.segments}>
        {options.map((option) => (
          <label key={option.value} className={styles.segment}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className={styles.segmentInput}
            />
            <span className={styles.segmentText}>{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
