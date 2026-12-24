"use client";

import { useRef, useState } from "react";
import { PitchCanvas } from "@/components/PitchCanvas";
import { Shell } from "@/components/Shell";
import { useWise } from "@/components/WiseProvider";
import { centsOff, hzToNote, startAnalyzer, type PitchFrame } from "@/lib/audio";
import { db } from "@/lib/db";
import { uuid } from "@/lib/sync";

const TARGETS = [110, 146.83, 196, 220, 261.63, 329.63];

export default function VoicePage() {
  const { tr } = useWise();
  const [live, setLive] = useState<PitchFrame | null>(null);
  const [series, setSeries] = useState<number[]>([]);
  const [target, setTarget] = useState(220);
  const [running, setRunning] = useState(false);
  const stopRef = useRef<null | (() => Promise<void>)>(null);
  const journal = useRef<{ t: number; f0: number; rms: number }[]>([]);

  async function toggle() {
    if (running && stopRef.current) {
      await stopRef.current();
      stopRef.current = null;
      setRunning(false);
      const now = new Date().toISOString();
      const avg = journal.current.reduce((a, b) => a + b.f0, 0) / Math.max(1, journal.current.filter((j) => j.f0).length);
      await db.speech.add({
        clientId: uuid(),
        kind: "voice",
        prompt: "resonance drill",
        transcript: "",
        metrics: { avgF0: avg, samples: journal.current.length },
        createdAt: now,
        synced: false,
      });
      await db.queue.add({
        clientId: uuid(),
        entity: "speech",
        payload: { kind: "voice", prompt: "resonance drill", metrics: { avgF0: avg, samples: journal.current.length } },
        clientUpdatedAt: now,
      });
      return;
    }
    journal.current = [];
    const handle = await startAnalyzer((f) => {
      setLive(f);
      journal.current.push({ t: f.t, f0: f.f0, rms: f.rms });
      setSeries((s) => [...s.slice(-80), f.f0 || s[s.length - 1] || 0]);
    });
    stopRef.current = handle.stop;
    setRunning(true);
  }

  const cents = live ? centsOff(live.f0, target) : 0;

  return (
    <Shell>
      <h1 className="font-display text-3xl sm:text-4xl md:text-5xl mb-2">{tr("voice")}</h1>
      <p className="text-cream/70 mb-6">{tr("match")} · E2–C6 studio</p>
      <PitchCanvas series={series} target={target} />
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
        <Metric label={tr("pitch")} value={live?.f0 ? `${Math.round(live.f0)} Hz` : "—"} sub={hzToNote(live?.f0 || 0)} />
        <Metric label="RMS" value={live ? live.rms.toFixed(3) : "—"} sub={tr("hold")} />
        <Metric label="cents" value={Math.round(cents).toString()} sub={Math.abs(cents) < 20 ? "lock" : "seek"} />
        <Metric label={tr("pause")} value={live ? `${Math.round(live.silenceMs)} ms` : "—"} sub="" />
      </div>
      <div className="flex flex-wrap gap-2 mt-6">
        {TARGETS.map((hz) => (
          <button
            key={hz}
            onClick={() => setTarget(hz)}
            className={`px-3 py-1 rounded-full text-sm ${target === hz ? "bg-gold text-ink" : "border border-gold/40"}`}
          >
            {hzToNote(hz)}
          </button>
        ))}
      </div>
      <button onClick={toggle} className="mt-8 bg-gold text-ink rounded-2xl px-6 py-3 font-medium">
        {running ? tr("stop") : tr("record")}
      </button>
      <ol className="mt-8 text-sm text-cream/80 space-y-2 list-decimal pl-5">
        <li>{tr("hum")} — lip trill, 10 breaths, chest 100–300 Hz.</li>
        <li>{tr("hold")} — sustain /v/ then /m/ without amplitude collapse.</li>
        <li>{tr("match")} — ride the gold line within ±20 cents.</li>
      </ol>
    </Shell>
  );
}

function Metric({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-dusk/70 rounded-2xl p-4">
      <div className="text-[11px] uppercase tracking-widest text-gold">{label}</div>
      <div className="font-display text-2xl">{value}</div>
      <div className="text-xs text-cream/60">{sub}</div>
    </div>
  );
}
