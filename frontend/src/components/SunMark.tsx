export function SunMark({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 128 128" fill="none" aria-hidden>
      <circle cx="64" cy="64" r="22" fill="#F6C445" />
      <g stroke="#E8B84A" strokeWidth="4" strokeLinecap="round">
        <path d="M64 10v16M64 102v16M10 64h16M102 64h16M24 24l12 12M92 92l12 12M24 104l12-12M92 36l12-12" />
      </g>
    </svg>
  );
}
