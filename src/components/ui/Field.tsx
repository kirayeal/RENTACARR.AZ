// Form controls with one look: label above, control, then a hint or an error.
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

function Frame({ id, label, hint, error, className, hideLabel, children }: Wrap & { id: string; children: ReactNode }) {
  return (
    <div className={[styles.field, className].filter(Boolean).join(" ")}>
      {label && (
        <label className={hideLabel ? styles.hiddenLabel : styles.label} htmlFor={id}>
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

export function TextField({ label, hint, error, suffix, className, hideLabel, id, ...rest }: Wrap & InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId();
  const fieldId = id || auto;
  return (
    <Frame id={fieldId} label={label} hint={hint} error={error} className={className} hideLabel={hideLabel}>
      <div className={styles.box}>
        <input
          id={fieldId}
          className={[styles.control, suffix && styles.withSuffix, error && styles.invalid].filter(Boolean).join(" ")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? fieldId + "-note" : undefined}
          {...rest}
        />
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
      <select
        id={fieldId}
        className={[styles.control, styles.select, error && styles.invalid].filter(Boolean).join(" ")}
        aria-invalid={error ? true : undefined}
        {...rest}
      >
        {children}
      </select>
    </Frame>
  );
}

export function TextArea({ label, hint, error, className, hideLabel, id, ...rest }: Wrap & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const fieldId = id || auto;
  return (
    <Frame id={fieldId} label={label} hint={hint} error={error} className={className} hideLabel={hideLabel}>
      <textarea
        id={fieldId}
        className={[styles.control, styles.textarea, error && styles.invalid].filter(Boolean).join(" ")}
        aria-invalid={error ? true : undefined}
        {...rest}
      />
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
