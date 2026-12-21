// A form box that opens a list under it (Turbo.az form: marka, model, il, ban növü, şəhər). Typing filters the
// list; arrows and Enter pick. With `free`, whatever is typed is kept as the value (a model not in the list).
import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { InputBox } from "./InputBox";
import styles from "./PickBox.module.css";

export interface PickGroup {
  title?: string;
  items: string[];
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
}

const fold = (text: string) => text.toLocaleLowerCase("az").normalize("NFD").replace(/\p{M}/gu, "");

export function PickBox({ label, value, groups, onChange, required, error, free, display = (v) => v, noMatch, name }: Props) {
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const [active, setActive] = useState(0);

  // Typed text filters one flat list; otherwise the groups are shown with their titles.
  const shown = useMemo<PickGroup[]>(() => {
    if (!typed) return groups;
    const needle = fold(typed.trim());
    const seen = new Set<string>();
    const items = groups.flatMap((g) => g.items).filter((item) => {
      if (seen.has(item) || !fold(display(item)).includes(needle)) return false;
      seen.add(item);
      return true;
    });
    return [{ items }];
  }, [groups, typed, display]);
  const flat = shown.flatMap((g) => g.items);

  const close = () => {
    setOpen(false);
    setTyped(null);
  };
  const pick = (item: string) => {
    onChange(item);
    close();
    input.current?.blur();
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (flat.length ? (i + (e.key === "ArrowDown" ? 1 : flat.length - 1)) % flat.length : 0));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (flat[active]) pick(flat[active]);
      else if (free) close();
    } else if (e.key === "Escape") close();
  };

  let index = -1;
  return (
    <InputBox
      inputRef={input}
      name={name}
      label={label}
      required={required}
      error={error}
      value={typed ?? display(value)}
      chevron
      onClear={() => {
        onChange("");
        setTyped("");
        setOpen(true);
        input.current?.focus();
      }}
      role="combobox"
      aria-expanded={open}
      aria-controls={listId}
      aria-autocomplete="list"
      aria-activedescendant={open && flat[active] ? `${listId}-${active}` : undefined}
      autoComplete="off"
      onFocus={() => {
        setOpen(true);
        setActive(Math.max(0, flat.indexOf(value)));
      }}
      onBlur={close}
      onKeyDown={onKey}
      onChange={(e) => {
        setTyped(e.target.value);
        setActive(0);
        setOpen(true);
        if (free || !e.target.value) onChange(e.target.value);
      }}
      below={
        open && (
          <div className={styles.list} id={listId} role="listbox" aria-label={label}>
            {flat.length === 0 && <p className={styles.empty}>{noMatch}</p>}
            {shown.map((group, g) => (
              <div key={group.title ?? g} role="group" aria-label={group.title}>
                {group.title && <p className={styles.groupTitle}>{group.title}</p>}
                {group.items.map((item) => {
                  index += 1;
                  const i = index;
                  return (
                    <div
                      key={item}
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={item === value}
                      className={i === active ? `${styles.option} ${styles.active}` : styles.option}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => pick(item)}
                    >
                      {display(item)}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )
      }
    />
  );
}
