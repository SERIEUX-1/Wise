"use client";

import { useRouter } from "next/navigation";
import { db } from "@/lib/db";
import { pushQueue } from "@/lib/sync";
import { Shell } from "@/components/Shell";
import { useWise } from "@/components/WiseProvider";

export default function SettingsPage() {
  const { tr, locale, setLocale, user, setUser } = useWise();
  const router = useRouter();

  async function syncNow() {
    await pushQueue(user?.access);
  }

  async function logout() {
    await db.user.delete(1);
    setUser(null);
    router.push("/");
  }

  return (
    <Shell>
      <h1 className="font-display text-3xl sm:text-4xl md:text-5xl mb-6">{tr("settings")}</h1>
      <p className="text-sm text-gold mb-2">{tr("uiLanguage")}</p>
      <div className="flex gap-2">
        {(["rw", "en", "fr"] as const).map((l) => (
          <button
            key={l}
            onClick={() => setLocale(l)}
            className={`px-4 py-2 rounded-xl uppercase ${locale === l ? "bg-gold text-ink" : "bg-dusk"}`}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <button onClick={syncNow} className="bg-gold text-ink rounded-xl px-4 py-2">
          {tr("sync")}
        </button>
        <button onClick={logout} className="border border-gold/40 rounded-xl px-4 py-2">
          {tr("logout")}
        </button>
      </div>
      {user && <p className="mt-6 text-sm text-cream/60">{user.username}</p>}
    </Shell>
  );
}
