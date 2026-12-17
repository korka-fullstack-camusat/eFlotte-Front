/** Bonnet de Père Noël (dessin vectoriel), posé en biais sur un logo ou une carte. */
export default function ChapeauNoel({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 52" aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
      {/* Bonnet */}
      <path d="M8 40 C 10 20, 24 6, 42 8 C 50 9, 56 16, 58 26 C 54 21, 48 19, 44 22 C 46 28, 47 34, 48 40 Z" fill="#d62828" stroke="#7f1d1d" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M42 8 C 50 9, 56 16, 58 26 C 54 21, 48 19, 44 22 C 40 16, 38 12, 42 8 Z" fill="#a4161a" opacity=".55" />
      {/* Bordure de fourrure */}
      <rect x="3" y="37" width="50" height="11" rx="5.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
      {/* Pompon */}
      <circle cx="57" cy="28" r="6" fill="#ffffff" stroke="#e5e7eb" strokeWidth="1" />
    </svg>
  );
}
