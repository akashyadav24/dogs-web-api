/** Simple line-art dog illustration used in the empty state. */
export default function DogIllustration({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="60" cy="62" r="34" className="opacity-20" />
      <path d="M42 40c-6-8-16-9-19-4-3 6 1 16 8 20" />
      <path d="M78 40c6-8 16-9 19-4 3 6-1 16-8 20" />
      <circle cx="50" cy="60" r="2.5" fill="currentColor" stroke="none" />
      <circle cx="70" cy="60" r="2.5" fill="currentColor" stroke="none" />
      <path d="M60 66v5" />
      <path d="M54 76c2 2.5 10 2.5 12 0" />
      <path d="M60 71c-2 0-3 1.5-3 3" className="opacity-60" />
    </svg>
  );
}
