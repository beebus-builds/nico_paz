const RAYS = Array.from({ length: 16 }, (_, i) => i * 22.5);

export default function SunOfMayo({ className = 'h-10 w-10', spin = false }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} ${spin ? 'sun-rotate' : ''}`}
      role="img"
      aria-label="Sol de Mayo"
    >
      <g fill="#F6B40E" stroke="#B57E00" strokeWidth="1.2">
        {RAYS.map((angle) => (
          <path
            key={angle}
            d="M50 4 L54 22 L46 22 Z"
            transform={`rotate(${angle} 50 50)`}
          />
        ))}
      </g>
      <circle cx="50" cy="50" r="21" fill="#F6B40E" stroke="#B57E00" strokeWidth="2" />
      <circle cx="50" cy="50" r="15.5" fill="none" stroke="#B57E00" strokeWidth="1.4" />
      <g stroke="#8A5A00" strokeWidth="1.8" strokeLinecap="round" fill="none">
        <path d="M41 46 Q44 43.5 47 46" />
        <path d="M53 46 Q56 43.5 59 46" />
        <path d="M50 47 L50 54 Q48.5 56 50 57" />
        <path d="M43 60 Q50 64.5 57 60" />
      </g>
    </svg>
  );
}
