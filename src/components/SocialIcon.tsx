// Outline icons for the social links (24px grid, inherits currentColor).
const paths: Record<string, React.ReactNode> = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" stroke="none" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="4" />
      <path d="M10 9.2v5.6l4.8-2.8z" />
    </>
  ),
  soundcloud: (
    <>
      <path d="M9 17V9.5M6 17v-5M3 17v-2.5M12 17V8.2a5 5 0 0 1 9 3A3 3 0 0 1 18.5 17z" />
    </>
  ),
}

export function SocialIcon({ name }: { name: string }) {
  const icon = paths[name]
  if (!icon) return null
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icon}
    </svg>
  )
}
