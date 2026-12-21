// A filled envelope (the mark Turbo.az shows before its e-mail address). The body takes currentColor;
// the flap line takes the colour set on the icon's "--rc-flap" (the background behind it).
export function MailIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 14" aria-hidden="true">
      <rect width="20" height="14" rx="2" fill="currentColor" />
      <path d="M1.8 1.8 10 7.8l8.2-6" fill="none" stroke="var(--rc-flap)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
