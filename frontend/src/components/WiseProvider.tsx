"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { db, type LocalUser } from "@/lib/db";
import { t, type Locale } from "@/lib/i18n";
import { pullCatalog, pushQueue, seedLocalIfEmpty } from "@/lib/sync";

type Ctx = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  user: LocalUser | null;
  setUser: (u: LocalUser | null) => void;
  online: boolean;
  tr: (key: string) => string;
  refresh: () => Promise<void>;
};

const C = createContext<Ctx | null>(null);

export function WiseProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("rw");
  const [user, setUser] = useState<LocalUser | null>(null);
  const [online, setOnline] = useState(true);

  const refresh = useCallback(async () => {
    const stored = localStorage.getItem("wise-locale") as Locale | null;
    const u = await db.user.get(1);
    if (u) {
      setUser(u);
      setLocaleState(u.uiLanguage);
    } else if (stored) {
      setLocaleState(stored);
    }
    await seedLocalIfEmpty();
    await pullCatalog();
    if (u?.access) await pushQueue(u.access);
  }, []);

  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => {
      setOnline(true);
      refresh();
    };
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    refresh();
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, [refresh]);

  const setLocale = async (l: Locale) => {
    setLocaleState(l);
    localStorage.setItem("wise-locale", l);
    const u = await db.user.get(1);
    if (u) {
      const next = { ...u, uiLanguage: l };
      await db.user.put(next);
      setUser(next);
    }
  };

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      user,
      setUser,
      online,
      tr: (key: string) => t(locale, key),
      refresh,
    }),
    [locale, user, online, refresh]
  );

  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useWise() {
  const v = useContext(C);
  if (!v) throw new Error("WiseProvider missing");
  return v;
}
