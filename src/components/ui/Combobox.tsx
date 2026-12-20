// A select you can type into: used for the long brand and city lists.
// Inside <FieldRows> it takes the listing form's row look (see FieldRows.tsx).
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown } from "lucide-react";
import { optionMatches } from "../../../shared/search.js";
import { useFieldRows } from "./FieldRows";
import styles from "./Combobox.module.css";

interface Props {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  /** Text of the "no choice" row, e.g. "Bütün markalar". Leave out when a value is required. */
  allLabel?: string;
  placeholder?: string;
  /** Shows each option in the visitor's language. */
  display?: (option: string) => string;
  error?: string;
  required?: boolean;
  noMatch: string;
  /** Keeps the label for screen readers only; the placeholder shows it instead (search panel). */
  hideLabel?: boolean;
}

export function Combobox({ label, value, options, onChange, allLabel, placeholder, display = (x) => x, error, required, noMatch, hideLabel }: Props) {
  const id = useId();
  const inRows = useFieldRows();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const rows = useMemo(() => {
    const matches = text ? options.filter((option) => optionMatches(option, text) || optionMatches(display(option), text)) : [...options];
    return allLabel && !text ? ["", ...matches] : matches;
  }, [options, text, allLabel, display]);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!wrap.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (option: string) => {
    onChange(option);
    setText("");
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.max(0, Math.min(rows.length - 1, index + (event.key === "ArrowDown" ? 1 : -1))));
    } else if (event.key === "Enter" && open) {
      event.preventDefault();
      if (rows[active] !== undefined) choose(rows[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
      setText("");
    }
  };

  const shown = open ? text : value ? display(value) : "";

  return (
    <div className={inRows ? styles.row : styles.wrap} ref={wrap}>
      <label className={hideLabel ? styles.hiddenLabel : inRows ? styles.rowLabel : styles.label} htmlFor={id}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            {" *"}
          </span>
        )}
      </label>
      <div className={styles.box}>
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={id + "-list"}
          aria-autocomplete="list"
          aria-invalid={error ? true : undefined}
          aria-activedescendant={open && rows.length ? `${id}-${active}` : undefined}
          autoComplete="off"
          required={required && !value}
          className={[inRows ? styles.rowInput : styles.input, error && styles.invalid].filter(Boolean).join(" ")}
          placeholder={open && value ? display(value) : placeholder ?? allLabel}
          value={shown}
          onFocus={() => {
            setOpen(true);
            setActive(Math.max(0, rows.indexOf(value)));
          }}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            setText(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
        <ChevronDown className={styles.chevron} aria-hidden="true" />
        {open && (
          <ul className={styles.list} id={id + "-list"} role="listbox" ref={list}>
            {rows.length === 0 && <li className={styles.empty}>{noMatch}</li>}
            {rows.map((option, index) => (
              <li
                key={option || "all"}
                id={`${id}-${index}`}
                data-index={index}
                role="option"
                aria-selected={option === value}
                className={[styles.option, index === active && styles.active, option === value && styles.selected].filter(Boolean).join(" ")}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => choose(option)}
                onPointerEnter={() => setActive(index)}
              >
                {option ? display(option) : allLabel}
              </li>
            ))}
          </ul>
        )}
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
