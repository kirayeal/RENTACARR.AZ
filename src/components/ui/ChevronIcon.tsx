// The thin "open" chevron of Turbo.az's sort select, drawn edge to edge in its 16 × 9 box.
// Colour comes from the parent's CSS (currentColor stroke).
export function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M.75.75 8 8 15.25.75" />
    </svg>
  );
}
