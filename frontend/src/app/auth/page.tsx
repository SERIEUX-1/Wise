"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { db } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { useWise } from "@/components/WiseProvider";

export default function AuthPage() {
  const { tr, locale, refresh } = useWise();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  async function guest() {
    await db.user.put({
      id: 1,
      username: "guest",
      uiLanguage: locale,
      guest: true,
    });
    await refresh();
    router.push("/onboarding");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    try {
      if (mode === "register") {
        await api("/api/auth/register/", {
          method: "POST",
          body: JSON.stringify({ username, password, ui_language: locale }),
        });
      }
      const tokens = await api("/api/auth/login/", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      await db.user.put({
        id: 1,
        username,
        uiLanguage: locale,
        access: tokens.access,
        refresh: tokens.refresh,
        guest: false,
      });
      await refresh();
      router.push("/onboarding");
    } catch {
      setErr("Could not reach the server. Use guest mode offline.");
    }
  }

  return (
    <Shell>
      <form onSubmit={submit} className="max-w-sm mx-auto space-y-4">
        <h1 className="font-display text-4xl">{mode === "login" ? tr("login") : tr("register")}</h1>
        <input
          className="w-full bg-dusk rounded-xl px-4 py-3"
          placeholder={tr("username")}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          className="w-full bg-dusk rounded-xl px-4 py-3"
          placeholder={tr("password")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {err && <p className="text-sm text-clay">{err}</p>}
        <button className="w-full bg-gold text-ink rounded-xl py-3 font-medium">{tr("continue")}</button>
        <button type="button" className="w-full text-sm underline" onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? tr("register") : tr("login")}
        </button>
        <button type="button" className="w-full border border-gold/40 rounded-xl py-3" onClick={guest}>
          {tr("guest")}
        </button>
      </form>
    </Shell>
  );
}
