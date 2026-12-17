/** Bunga ilustratif sederhana (SVG buatan sendiri). */
export default function Bloom({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="-30 -30 60 60" className={`pointer-events-none ${className}`}>
      <path d="M4 8Q22 10 27 26Q10 26 4 8ZM-8 4Q-26 8 -28 22Q-12 20 -8 4Z" fill="#b9c4a0" />
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} transform={`rotate(${a})`} d="M0 0C-13-7-11-22-3-19L0-16L3-19C11-22 13-7 0 0Z" fill="#f4b3c6" stroke="#e48aa6" strokeWidth=".6" />
      ))}
      <circle r="4.5" fill="#e3b867" />
    </svg>
  );
}
