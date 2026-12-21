import { useEffect, useState, type RefObject } from "react";

const COMPUTER = "(min-width: 1024px)";

/**
 * On computers: true once the element's own place has scrolled up under the top of the window, so a title bar
 * inside it can pin itself there (the Turbo.az listing title). `height` is the place's height at that moment,
 * kept on the place so the page below does not jump when the bar leaves the flow.
 */
export function usePinned(ref: RefObject<HTMLElement | null>) {
  const [state, setState] = useState({ pinned: false, height: 0 });

  useEffect(() => {
    const place = ref.current;
    if (!place) return;
    const media = window.matchMedia(COMPUTER);
    const check = () => {
      const pinned = media.matches && place.getBoundingClientRect().top < 0;
      setState((old) => (old.pinned === pinned ? old : { pinned, height: pinned ? place.offsetHeight : 0 }));
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    media.addEventListener("change", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      media.removeEventListener("change", check);
    };
  }, [ref]);

  return state;
}
