// A filled round "account" mark (a person cut out of a circle), the shape Turbo.az shows next to "Giriş".
// The circle takes currentColor; the person is cut out, so any background shows through.
export function UserIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M10 0a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 4.2a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2Zm0 8.8c-2.6 0-4.9 1.2-6 3.1a8.2 8.2 0 0 0 12 0c-1.1-1.9-3.4-3.1-6-3.1Z"
      />
    </svg>
  );
}
