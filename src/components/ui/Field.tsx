// Form controls with one look, Turbo.az style.
// - Default: the label sits inside the box (large while the box is empty, small at the top once it has
//   a value), then a hint or an error under the box.
// - hideLabel keeps the label for screen readers only and shows the placeholder instead (search panel).
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import styles from "./Field.module.css";

interface Wrap {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  className?: string;
  /** Keeps the label for screen readers only (the placeholder shows it instead). */
  hideLabel?: boolean;
}

/** True when the label shows inside the box; false when it is for screen readers only. */
const isShown = (label: ReactNode, hideLabel?: boolean) => Boolean(label) && !hideLabel;

/** The visible label. It must come right after the control, so CSS can see whether the control is empty. */
function ShownLabel({ id, label, required }: { id: string; label: ReactNode; required?: boolean }) {
  return (
    <label className={styles.floatLabel} htmlFor={id}>
      {label}
      {required && (
        <span className={styles.required} aria-hidden="true">
          {" *"}
        </span>
      )}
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

/** Classes of the box: how the label sits (moving, always small at the top, or none) and whether it is wrong. */
function controlClass(shown: boolean, fixed: boolean, error?: string) {
  const look = !shown ? null : fixed ? styles.floatingFixed : styles.floating;
  return [styles.control, look, error && styles.invalid].filter(Boolean).join(" ");
}

export function TextField({ label, hint, error, className, hideLabel, id, placeholder, ...rest }: Wrap & InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId();
  const fieldId = id || auto;
  const shown = isShown(label, hideLabel);
  return (
    <Frame id={fieldId} label={label} hint={hint} error={error} className={className} hideLabel={hideLabel}>
      <div className={styles.box}>
        <input
          id={fieldId}
          className={controlClass(shown, false, error)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? fieldId + "-note" : undefined}
          placeholder={shown ? placeholder || " " : placeholder}
          {...rest}
        />
        {shown && <ShownLabel id={fieldId} label={label} required={rest.required} />}
      </div>
    </Frame>
  );
}

export function SelectField({ label, hint, error, className, hideLabel, id, children, ...rest }: Wrap & SelectHTMLAttributes<HTMLSelectElement>) {
  const auto = useId();
  const fieldId = id || auto;
  const shown = isShown(label, hideLabel);
  return (
    <Frame id={fieldId} label={label} hint={hint} error={error} className={className} hideLabel={hideLabel}>
      <div className={styles.box}>
        <select
          id={fieldId}
          className={[controlClass(shown, true, error), styles.select].join(" ")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? fieldId + "-note" : undefined}
          {...rest}
        >
          {children}
        </select>
        {shown && <ShownLabel id={fieldId} label={label} required={rest.required} />}
      </div>
    </Frame>
  );
}

/** Two or three choices shown side by side (e.g. Şirkət / Şəxsi sahib). */
export function Segmented<T extends string>({
  label, value, options, onChange, name,
}: { label?: ReactNode; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void; name: string }) {
  const labelId = useId();
  return (
    <div className={styles.segmented} role="radiogroup" aria-labelledby={label ? labelId : undefined}>
      {label && (
        <span className={styles.label} id={labelId}>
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
