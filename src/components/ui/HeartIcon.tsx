// The "save" heart drawn edge to edge in its 25 × 22 box (Turbo.az size), so the visible heart is as big as Turbo's.
// Fill and stroke come from the parent's CSS (currentColor stroke).
export function HeartIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 25 22" stroke="currentColor" strokeLinejoin="round" aria-hidden="true">
      <path d="M12.5 20.5C6 15.6 1.5 11.6 1.5 7a5.5 5.5 0 0 1 11-1.5 5.5 5.5 0 0 1 11 1.5c0 4.6-4.5 8.6-11 13.5Z" />
    </svg>
  );
}
