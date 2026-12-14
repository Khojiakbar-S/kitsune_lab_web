export function KitsuneLogo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="kitsuneGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="55%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
        <linearGradient id="kitsuneInner" x1="16" y1="26" x2="48" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#FDBA74" />
        </linearGradient>
      </defs>

      {/* Chap va o'ng quloqlar */}
      <path d="M12 8L25 22L10 30L12 8Z" fill="url(#kitsuneGrad)" />
      <path d="M52 8L39 22L54 30L52 8Z" fill="url(#kitsuneGrad)" />
      <path d="M14 13L21 21L13 26L14 13Z" fill="#18181B" fillOpacity="0.45" />
      <path d="M50 13L43 21L51 26L50 13Z" fill="#18181B" fillOpacity="0.45" />

      {/* Bosh va yonoq qirralari */}
      <path d="M10 30L25 22H39L54 30L46 45L32 58L18 45L10 30Z" fill="url(#kitsuneGrad)" />

      {/* Oqish-oltin yonoq va tumshuq qismi */}
      <path d="M18 45L26 38L32 58L18 45Z" fill="url(#kitsuneInner)" />
      <path d="M46 45L38 38L32 58L46 45Z" fill="url(#kitsuneInner)" />
      <path d="M26 38H38L32 58L26 38Z" fill="#FFFBEB" />

      {/* Ko'zlar */}
      <path d="M18 33L26 36L20 38L18 33Z" fill="#18181B" />
      <path d="M46 33L38 36L44 38L46 33Z" fill="#18181B" />

      {/* Burun uchi */}
      <path d="M29 52H35L32 58L29 52Z" fill="#18181B" />
    </svg>
  );
}