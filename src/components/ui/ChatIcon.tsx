// Solid speech bubble with three dots (Turbo.az "write" button). The dots take --rc-chat-dots from the parent.
export function ChatIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 18 18" aria-hidden="true">
      <path fill="currentColor" d="M9 0C4 0 0 3.6 0 8.1c0 2.4 1.1 4.5 2.9 6L2.2 18l4-2.2c.9.3 1.8.4 2.8.4 5 0 9-3.6 9-8.1S14 0 9 0Z" />
      <g fill="var(--rc-chat-dots)">
        <circle cx="5" cy="8.1" r="1.3" />
        <circle cx="9" cy="8.1" r="1.3" />
        <circle cx="13" cy="8.1" r="1.3" />
      </g>
    </svg>
  );
}
