// Form controls with one look, Turbo.az style: the label sits inside the box (large while the box is
// empty, small at the top once it has a value), then a hint or an error under the box.
// hideLabel keeps the label for screen readers only and shows the placeholder instead (search panel).
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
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

/** The label inside the box. It must come right after the control, so CSS can see whether the control is empty. */
function FloatLabel({ id, label, required }: { id: string; label: ReactNode; required?: boolean }) {
  return (
    <label className={styles.floatLabel} htmlFor={id}>
      {label}
      {required && <span aria-hidden="true"> *</span>}
    </label>
  );
}

function Frame({ id, label, hint, error, className, hideLabel, children }: Wrap & { id: string; children: ReactNode }) {
  return (
    <div className={[styles.field, className].filter(Boolean).join(" ")}>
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

export function TextField({ label, hint, error, suffix, className, hideLabel, id, placeholder, ...rest }: Wrap & InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId();
  const fieldId = id || auto;
  const float = Boolean(label) && !hideLabel;
  return (
    <Frame id={fieldId} label={label} hint={hint} error={error} className={className} hideLabel={hideLabel}>
      <div className={styles.box}>
        <input
          id={fieldId}
          className={[styles.control, float && styles.floating, suffix && styles.withSuffix, error && styles.invalid].filter(Boolean).join(" ")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? fieldId + "-note" : undefined}
          placeholder={float ? placeholder || " " : placeholder}
          {...rest}
        />
        {float && <FloatLabel id={fieldId} label={label} required={rest.required} />}
        {suffix && <span className={styles.suffix}>{suffix}</span>}
      </div>
    </Frame>
  );
}

export function SelectField({ label, hint, error, className, hideLabel, id, children, ...rest }: Wrap & SelectHTMLAttributes<HTMLSelectElement>) {
  const auto = useId();
  const fieldId = id || auto;
  return (
    <Frame id={fieldId} label={label} hint={hint} error={error} className={className} hideLabel={hideLabel}>
      <div className={styles.box}>
        <select
          id={fieldId}
          className={[styles.control, styles.select, label && !hideLabel && styles.floatingFixed, error && styles.invalid].filter(Boolean).join(" ")}
          aria-invalid={error ? true : undefined}
          {...rest}
        >
          {children}
        </select>
        {label && !hideLabel && <FloatLabel id={fieldId} label={label} required={rest.required} />}
      </div>
    </Frame>
  );
}

export function TextArea({ label, hint, error, className, hideLabel, id, ...rest }: Wrap & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const fieldId = id || auto;
  const float = Boolean(label) && !hideLabel;
  return (
    <Frame id={fieldId} label={label} hint={hint} error={error} className={className} hideLabel={hideLabel}>
      <div className={styles.box}>
        <textarea
          id={fieldId}
          className={[styles.control, styles.textarea, float && styles.floatingFixed, error && styles.invalid].filter(Boolean).join(" ")}
          aria-invalid={error ? true : undefined}
          {...rest}
        />
        {float && <FloatLabel id={fieldId} label={label} required={rest.required} />}
      </div>
    </Frame>
  );
}

export function Checkbox({ label, className, ...rest }: { label: ReactNode; className?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={[styles.check, className].filter(Boolean).join(" ")}>
      <input type="checkbox" className={styles.checkInput} {...rest} />
      <span>{label}</span>
    </label>
  );
}

/** Two or three choices shown side by side (e.g. Şirkət / Şəxsi sahib). */
export function Segmented<T extends string>({
  label, value, options, onChange, name,
}: { label?: ReactNode; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void; name: string }) {
  return (
    <fieldset className={styles.segmented}>
      {label && <legend className={styles.label}>{label}</legend>}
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
    </fieldset>
  );
}

/** One choice out of a few, shown as round chips (Turbo.az "Mühərrik" style). */
export function Chips<T extends string>({
  label, value, options, onChange, name, required, error,
}: { label: ReactNode; value: T | ""; options: { value: T; label: string }[]; onChange: (value: T) => void; name: string; required?: boolean; error?: string }) {
  return (
    <fieldset className={styles.chipGroup} aria-invalid={error ? true : undefined}>
      <legend className={styles.chipLegend}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </legend>
      <div className={styles.chips}>
        {options.map((option) => (
          <label key={option.value} className={styles.chip}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className={styles.chipInput}
            />
            <span className={styles.chipText}>{option.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
