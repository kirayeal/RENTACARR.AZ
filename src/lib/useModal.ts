// What every window over the page needs: focus moves inside and stays there (Tab cycles), Escape closes it,
// the page behind does not scroll, and focus returns to where it was when the window closes.
import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE = "button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])";

export function useModal(panel: RefObject<HTMLElement | null>, onClose: () => void, onKey?: (event: KeyboardEvent) => void) {
  // The latest handlers are read through refs so that a parent re-render does not move the focus.
  const close = useRef(onClose);
  const key = useRef(onKey);
  close.current = onClose;
  key.current = onKey;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const focusable = () =>
      Array.from(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter((element) => !element.hasAttribute("disabled"));
    focusable()[0]?.focus();
    const handle = (event: KeyboardEvent) => {
      if (event.key === "Escape") return close.current();
      key.current?.(event);
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handle);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handle);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [panel]);
}
