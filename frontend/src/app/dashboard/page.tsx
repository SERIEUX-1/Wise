"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { db, type PlacementRow } from "@/lib/db";
import { Radar } from "@/components/Radar";
import { Shell } from "@/components/Shell";
import { useWise } from "@/components/WiseProvider";

export default function Dashboard() {
  const { tr } = useWise();
  const [places, setPlaces] = useState<PlacementRow[]>([]);

  useEffect(() => {
    db.placements.orderBy("takenAt").reverse().toArray().then(setPlaces);
  }, []);

  const latest = ["listening", "reading", "writing", "speaking"].map((skill) => {
    const row = places.find((p) => p.skill === skill);
    return { label: tr(skill), value: row?.score ?? 10 };
  });

  return (
    <Shell>
      <div className="mb-8 flex flex-col items-start gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl">{tr("dashboard")}</h1>
        <Link href="/weekly" className="text-sm text-gold underline">
          {tr("weekly")}
        </Link>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-dusk/70 rounded-3xl p-6 sun-ring">
          <h2 className="text-gold mb-2">{tr("radar")}</h2>
          <Radar axes={latest} />
        </div>
        <div className="space-y-3">
          {places.slice(0, 8).map((p) => (
            <div key={`${p.id}`} className="flex justify-between bg-dusk/60 rounded-2xl px-4 py-3">
              <span>
                {p.language.toUpperCase()} · {tr(p.skill)}
              </span>
              <span className="text-gold font-medium">{p.cefr}</span>
            </div>
          ))}
          {!places.length && (
            <Link href="/placement" className="block bg-gold text-ink rounded-2xl px-4 py-3 text-center">
              {tr("placement")}
            </Link>
          )}
        </div>
      </div>
      <div className="grid sm:grid-cols-3 gap-3 mt-8">
        <Link href="/language" className="rounded-2xl border border-gold/30 p-4">
          {tr("vocab")}
        </Link>
        <Link href="/voice" className="rounded-2xl border border-gold/30 p-4">
          {tr("voice")}
        </Link>
        <Link href="/mission" className="rounded-2xl border border-gold/30 p-4">
          {tr("socratic")}
        </Link>
      </div>
    </Shell>
  );
}
