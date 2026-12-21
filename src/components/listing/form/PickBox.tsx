// A form box with a list to pick from, as on Turbo.az's new listing form.
// - "drop" (default): the list opens over the page under the box while it has focus (kateqoriya, şəhər).
// - "inline": while the box is empty the list stays open in the page under it, in 3 or 4 columns that fill
//   top to bottom (marka, model, il); a long list scrolls, or shows its first items and a "Bütün …" link.
// Typing filters the list; arrows and Enter pick. With `free`, whatever is typed is kept (a model not listed).
import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { InputBox } from "./InputBox";
import styles from "./PickBox.module.css";

export interface PickGroup {
  title?: string;
  items: string[];
}

export interface InlineList {
  columns: 3 | 4;
  /** A tall list scrolls inside a box (marka). */
  scroll?: boolean;
  /** Shows only the first items of each group, plus the `more` link when one is given. */
  limit?: number;
  more?: string;
}

interface Props {
  label: string;
  value: string;
  groups: PickGroup[];
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
  free?: boolean;
  /** Text shown for a stored value (translation). */
  display?: (value: string) => string;
  noMatch: string;
  name?: string;
  inline?: InlineList;
}

const fold = (text: string) => text.toLocaleLowerCase("az").normalize("NFD").replace(/\p{M}/gu, "");
const COLUMNS = { 3: styles.cols3, 4: styles.cols4 } as const;

export function PickBox({ label, value, groups, onChange, required, error, free, display = (v) => v, noMatch, name, inline }: Props) {
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const [all, setAll] = useState(false);

  // Typed text filters one flat list of everything; otherwise the groups are shown with their titles.
  const shown = useMemo<PickGroup[]>(() => {
    if (!typed) {
      if (!inline?.limit || all) return groups;
      return groups.map((g) => ({ ...g, items: g.items.slice(0, inline.limit) }));
    }
    const needle = fold(typed.trim());
    const seen = new Set<string>();
    const items = groups.flatMap((g) => g.items).filter((item) => {
      if (seen.has(item) || !fold(display(item)).includes(needle)) return false;
      seen.add(item);
      return true;
    });
    return [{ items }];
  }, [groups, typed, display, inline, all]);
  const flat = shown.flatMap((g) => g.items);
  const cut = !typed && !all && Boolean(inline?.more) && groups.some((g) => g.items.length > (inline?.limit ?? Infinity));

  const open = inline ? !value || typed !== null : focused;
  const pick = (item: string) => {
    onChange(item);
    setTyped(null);
    setFocused(false);
    input.current?.blur();
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setFocused(true);
      setActive((i) => (flat.length ? (i + (e.key === "ArrowDown" ? 1 : flat.length - 1)) % flat.length : -1));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (flat[active]) pick(flat[active]);
      else if (free) setTyped(null);
    } else if (e.key === "Escape") setTyped(null);
  };

  let index = -1;
  const list = open && (
    <div className={inline ? [styles.inline, inline.scroll && styles.scroll].filter(Boolean).join(" ") : styles.list} id={listId} role="listbox" aria-label={label}>
      {flat.length === 0 && <p className={styles.empty}>{noMatch}</p>}
      {shown.map((group, g) => (
        <div key={group.title ?? g} className={styles.group} role="group" aria-label={group.title}>
          {group.title && <p className={styles.groupTitle}>{group.title}</p>}
          <div className={inline ? COLUMNS[inline.columns] : undefined}>
            {group.items.map((item) => {
              index += 1;
              const i = index;
              return (
                <div
                  key={item}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={item === value}
                  className={[inline ? styles.cell : styles.option, i === active && styles.active].filter(Boolean).join(" ")}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => pick(item)}
                >
                  {display(item)}
                </div>
              );
            })}
            {cut && (
              <button type="button" className={styles.more} onMouseDown={(e) => e.preventDefault()} onClick={() => setAll(true)}>
                {inline?.more}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <InputBox
      inputRef={input}
      name={name}
      label={label}
      required={required}
      error={error}
      value={typed ?? display(value)}
      chevron={!inline}
      onClear={() => {
        onChange("");
        setTyped(inline ? null : "");
        setFocused(!inline);
        if (!inline) input.current?.focus();
      }}
      role="combobox"
      aria-expanded={Boolean(open)}
      aria-controls={listId}
      aria-autocomplete="list"
      aria-activedescendant={open && flat[active] ? `${listId}-${active}` : undefined}
      autoComplete="off"
      onFocus={() => {
        setFocused(true);
        setActive(inline ? flat.indexOf(value) : Math.max(0, flat.indexOf(value)));
      }}
      onBlur={() => {
        setFocused(false);
        if (!inline || value) setTyped(null);
      }}
      onKeyDown={onKey}
      onChange={(e) => {
        setTyped(e.target.value);
        setActive(0);
        setFocused(true);
        if (free || !e.target.value) onChange(e.target.value);
      }}
      below={!inline && list}
      under={inline && list}
    />
  );
}
