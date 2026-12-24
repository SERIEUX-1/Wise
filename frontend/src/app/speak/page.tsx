"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Shell } from "@/components/Shell";
import { useWise } from "@/components/WiseProvider";
import { startAnalyzer } from "@/lib/audio";
import { detectFillers, wpm } from "@/lib/fillers";
import { db } from "@/lib/db";
import { uuid } from "@/lib/sync";

const SCRIPT =
  "Friends, our mandate is last-mile childhood access. We will not rush the breath. We will pause — here — and name the risk: flooded roads in month six. Training takes forty percent, because facilitators are the infrastructure.";

export default function SpeakPage() {
  const { tr } = useWise();
  const [running, setRunning] = useState(false);
  const [text, setText] = useState("");
  const [idx, setIdx] = useState(0);
  const [metrics, setMetrics] = useState({ fillers: 0, wpm: 0, pauses: 0, pitchVar: 0 });
  const words = useMemo(() => SCRIPT.split(" "), []);
  const t0 = useRef(0);
  const silences = useRef(0);
  const f0s = useRef<number[]>([]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setIdx((i) => Math.min(words.length, i + 1)), 380);
    return () => window.clearInterval(id);
  }, [running, words.length]);

  async function toggle() {
    if (running) {
      setRunning(false);
      const fillers = detectFillers(text);
      const seconds = (Date.now() - t0.current) / 1000;
      const wordsN = text.trim().split(/\s+/).filter(Boolean).length;
      const mean = f0s.current.reduce((a, b) => a + b, 0) / Math.max(1, f0s.current.length);
      const varp =
        f0s.current.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, f0s.current.length);
      const next = {
        fillers: fillers.length,
        wpm: Math.round(wpm(wordsN, seconds)),
        pauses: silences.current,
        pitchVar: Math.round(Math.sqrt(varp)),
      };
      setMetrics(next);
      const now = new Date().toISOString();
      await db.speech.add({
        clientId: uuid(),
        kind: "speaking",
        prompt: SCRIPT,
        transcript: text,
        metrics: next,
        createdAt: now,
        synced: false,
      });
      await db.queue.add({
        clientId: uuid(),
        entity: "speech",
        payload: {
          kind: "speaking",
          prompt: SCRIPT,
          transcript: text,
          metrics: next,
        },
        clientUpdatedAt: now,
      });
      return;
    }
    setIdx(0);
    setText("");
    silences.current = 0;
    f0s.current = [];
    t0.current = Date.now();
    const handle = await startAnalyzer((f) => {
      if (f.silenceMs > 800) silences.current += 1;
      if (f.f0) f0s.current.push(f.f0);
    });
    const rec = window.setTimeout(() => handle.stop(), 120000);
    setRunning(true);
    window.setTimeout(() => window.clearTimeout(rec), 120000);
  }

  const axes = [
    { n: tr("flow"), v: Math.max(0, 100 - metrics.fillers * 12) },
    { n: tr("wpm"), v: metrics.wpm ? Math.max(0, 100 - Math.abs(145 - metrics.wpm)) : 0 },
    { n: tr("pause"), v: Math.max(0, 100 - metrics.pauses * 8) },
    { n: tr("authority"), v: Math.min(100, metrics.pitchVar) },
    { n: tr("structure"), v: SCRIPT.split(".").length * 12 },
  ];

  return (
    <Shell>
      <h1 className="font-display text-3xl sm:text-4xl md:text-5xl mb-2">{tr("speak")}</h1>
      <p className="text-cream/70 mb-6">{tr("teleprompter")}</p>
      <p className="leading-loose text-xl font-display">
        {words.map((w, i) => (
          <span key={i} className={i < idx ? "text-gold" : "text-cream/40"}>
            {w === "—" ? <span className="inline-block w-10 mx-1 bg-gold/30 h-3 rounded-full align-middle" /> : w}{" "}
          </span>
        ))}
      </p>
      <textarea
        className="mt-6 w-full min-h-28 bg-dusk rounded-2xl p-4"
        placeholder="Live transcript"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button onClick={toggle} className="mt-4 bg-gold text-ink rounded-2xl px-6 py-3">
        {running ? tr("stop") : tr("record")}
      </button>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-8">
        {axes.map((a) => (
          <div key={a.n} className="bg-dusk/70 rounded-2xl p-3">
            <div className="text-[11px] text-gold uppercase">{a.n}</div>
            <div className="font-display text-2xl">{a.v}</div>
          </div>
        ))}
      </div>
    </Shell>
  );
}
