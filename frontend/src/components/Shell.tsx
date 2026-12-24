"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SunMark } from "./SunMark";
import { useWise } from "./WiseProvider";

const links = [
  { href: "/dashboard", key: "dashboard" },
  { href: "/language", key: "language" },
  { href: "/voice", key: "voice" },
  { href: "/speak", key: "speak" },
  { href: "/mission", key: "mission" },
  { href: "/settings", key: "settings" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const { tr, online, locale, setLocale } = useWise();
  const path = usePathname();
  return (
    <div className="min-h-dvh flex flex-col md:flex-row">
      <aside className="hidden md:flex w-56 flex-col gap-6 p-6 border-r border-gold/20 bg-ink/70">
        <Link href="/" className="flex items-center gap-3">
          <SunMark className="w-9 h-9" />
          <div>
            <div className="font-display text-2xl tracking-tight">{tr("app")}</div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-gold/80">{tr("sun")}</div>
          </div>
        </Link>
        <nav className="flex flex-col gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-xl px-3 py-2 text-sm ${
                path.startsWith(l.href) ? "bg-gold text-ink" : "hover:bg-dusk"
              }`}
            >
              {tr(l.key)}
            </Link>
          ))}
        </nav>
        <LangPills locale={locale} setLocale={setLocale} />
        {!online && <p className="text-xs text-gold/80">{tr("offline")}</p>}
      </aside>
      <div className="min-w-0 flex-1 flex flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
        <header className="md:hidden flex items-center justify-between px-4 py-3 border-b border-gold/15">
          <Link href="/" className="flex items-center gap-2">
            <SunMark className="w-8 h-8" />
            <span className="font-display text-xl">{tr("app")}</span>
          </Link>
          {!online && <span className="text-[11px] text-gold">{tr("offline")}</span>}
        </header>
        <main className="min-w-0 flex-1 p-4 md:p-8 max-w-5xl w-full mx-auto">{children}</main>
      </div>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-ink/95 border-t border-gold/20 grid grid-cols-6 pb-[env(safe-area-inset-bottom)]">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-label={tr(l.key)}
            title={tr(l.key)}
            className={`min-w-0 overflow-hidden whitespace-nowrap text-ellipsis px-0.5 py-3 text-center text-[9px] leading-tight sm:text-[11px] ${
              path.startsWith(l.href) ? "text-gold" : "text-cream/70"
            }`}
          >
            {tr(l.key)}
          </Link>
        ))}
      </nav>
    </div>
  );
}

function LangPills({ locale, setLocale }: { locale: string; setLocale: (l: "rw" | "en" | "fr") => void }) {
  return (
    <div className="flex gap-1 mt-auto">
      {(["rw", "en", "fr"] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLocale(l)}
          className={`flex-1 text-xs rounded-lg py-1 uppercase ${locale === l ? "bg-gold text-ink" : "bg-dusk"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
