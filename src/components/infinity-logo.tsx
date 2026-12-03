type InfinityLogoProps = {
  compact?: boolean;
};

export default function InfinityLogo({ compact = false }: InfinityLogoProps) {
  return (
    <span className={`infinity-logo${compact ? " infinity-logo--compact" : ""}`} aria-label="PK Infinity">
      <svg className="infinity-logo__mark" viewBox="0 0 56 36" aria-hidden="true">
        <defs>
          <linearGradient id="pk-infinity-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
        </defs>
        <path d="M28 18C22.5 10.5 18 5 11.5 5 5.7 5 2.5 10.1 2.5 18s3.2 13 9 13C18 31 22.5 25.5 28 18Zm0 0C33.5 10.5 38 5 44.5 5c5.8 0 9 5.1 9 13s-3.2 13-9 13C38 31 33.5 25.5 28 18Z" fill="none" stroke="url(#pk-infinity-gradient)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <text x="11.5" y="20.5" textAnchor="middle">P</text>
        <text x="44.5" y="20.5" textAnchor="middle">K</text>
      </svg>
      <span className="infinity-logo__word">Infinity</span>
    </span>
  );
}
