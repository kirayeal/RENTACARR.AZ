// Left and right swipes on touch screens (photo sliders). Vertical scrolling is left to the page.
import { useRef } from "react";

const DISTANCE = 40;

export function useSwipe(onLeft: () => void, onRight: () => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: (event: React.TouchEvent) => {
      const touch = event.touches[0];
      start.current = { x: touch.clientX, y: touch.clientY };
    },
    onTouchEnd: (event: React.TouchEvent) => {
      const from = start.current;
      start.current = null;
      if (!from) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - from.x;
      if (Math.abs(dx) < DISTANCE || Math.abs(dx) < Math.abs(touch.clientY - from.y)) return;
      if (dx < 0) onLeft();
      else onRight();
    },
  };
}
