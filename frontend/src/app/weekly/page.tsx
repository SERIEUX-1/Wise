"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { Radar } from "@/components/Radar";
import { Shell } from "@/components/Shell";
import { useWise } from "@/components/WiseProvider";
import { uuid } from "@/lib/sync";

export default function WeeklyPage() {
  const { tr } = useWise();
  const [radar, setRadar] = useState([
    { label: tr("language"), value: 40 },
    { label: tr("resonance"), value: 35 },
    { label: tr("fillers"), value: 30 },
    { label: tr("socratic"), value: 25 },
  ]);

  useEffect(() => {
    (async () => {
      const places = await db.placements.toArray();
      const speech = await db.speech.toArray();
      const lang = places.length ? places.reduce((a, p) => a + p.score, 0) / places.length : 20;
      const res = speech.filter((s) => s.kind === "voice").length * 12;
      const fill = Math.max(10, 90 - speech.filter((s) => s.kind === "speaking").length * 5);
      const arg = speech.filter((s) => s.kind === "impromptu").length * 15;
      const next = [
        { label: tr("language"), value: Math.min(100, lang) },
        { label: tr("resonance"), value: Math.min(100, 30 + res) },
        { label: tr("fillers"), value: Math.min(100, fill) },
        { label: tr("socratic"), value: Math.min(100, 20 + arg) },
      ];
      setRadar(next);
      const week = monday();
      await db.queue.add({
        clientId: uuid(),
        entity: "benchmark",
        payload: {
          week_start: week,
          language_competency: next[0].value,
          resonance_stability: next[1].value,
          filler_reduction: next[2].value,
          argumentation: next[3].value,
          radar: next,
        },
        clientUpdatedAt: new Date().toISOString(),
      });
    })();
  }, [tr]);

  return (
    <Shell>
      <h1 className="font-display text-3xl sm:text-4xl md:text-5xl mb-2">{tr("weekly")}</h1>
      <p className="text-cream/70 mb-6">15 {tr("seconds")} × 4 pillars — snapshot of this week.</p>
      <Radar axes={radar} />
    </Shell>
  );
}

function monday() {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().slice(0, 10);
}
