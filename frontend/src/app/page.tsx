"use client";

import Link from "next/link";
import { SunMark } from "@/components/SunMark";
import { useWise } from "@/components/WiseProvider";

export default function Home() {
  const { tr, locale, setLocale, user } = useWise();
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center p-6 text-center">
      <SunMark className="w-24 h-24 mb-6 drop-shadow-[0_0_24px_rgba(246,196,69,0.45)]" />
      <h1 className="font-display text-5xl sm:text-6xl md:text-7xl tracking-tight">{tr("app")}</h1>
      <p className="mt-4 max-w-md text-cream/80">{tr("tagline")}</p>
      <div className="flex gap-2 mt-6">
        {(["rw", "en", "fr"] as const).map((l) => (
          <button
            key={l}
            onClick={() => setLocale(l)}
            className={`px-3 py-1 rounded-full text-xs uppercase tracking-widest ${
              locale === l ? "bg-gold text-ink" : "border border-gold/40"
            }`}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="mt-10 flex flex-col sm:flex-row gap-3">
        <Link href={user ? "/dashboard" : "/auth"} className="px-6 py-3 rounded-2xl bg-gold text-ink font-medium">
          {tr("start")}
        </Link>
        <Link href="/placement" className="px-6 py-3 rounded-2xl border border-gold/40">
          {tr("placement")}
        </Link>
      </div>
      <p className="mt-16 text-xs text-cream/40">Umwe · 2027</p>
    </div>
  );
}
