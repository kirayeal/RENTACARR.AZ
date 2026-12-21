// Solid up arrow of the "bump" service (Turbo.az sidebar tile). Colour from the parent's CSS.
export function ArrowUpIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 13 14" fill="currentColor" aria-hidden="true">
      <path d="M6.5 0 13 6.6H8.9V14H4.1V6.6H0Z" />
    </svg>
  );
}
