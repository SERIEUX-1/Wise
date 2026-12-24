"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { db } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { useWise } from "@/components/WiseProvider";
import { startAnalyzer } from "@/lib/audio";
import { detectFillers, wpm } from "@/lib/fillers";
import { uuid } from "@/lib/sync";

const LOCAL_Q = [
  "If transport logistics fail in your primary district during the rainy season, how do you sustain the program?",
  "Address a local council skeptical of digital monitoring over paper records.",
  "Defend allocating 40% of capital to facilitator training rather than hardware.",
];

export default function MissionPage() {
  const { tr, user } = useWise();
  const [q, setQ] = useState(LOCAL_Q[0]);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [answer, setAnswer] = useState("");
  const [secs, setSecs] = useState(90);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<null | {
    acoustic: Record<string, number>;
    argumentation: Record<string, number>;
    followups: string[];
  }>(null);
  const [feed, setFeed] = useState<{ topic: string; body: string }[]>([]);

  useEffect(() => {
    api("/api/tutor/knowledge/")
      .then(setFeed)
      .catch(() =>
        setFeed([
          {
            topic: "Rainy-season continuity",
            body: "Pre-position consumables two ridges inland and keep a radio tree.",
          },
        ])
      );
  }, []);

  async function newPrompt() {
    if (user?.access) {
      try {
        const data = await api("/api/tutor/prompt/", { method: "POST", body: "{}" }, user.access);
        setQ(data.question);
        setSessionId(data.session_id);
        setResult(null);
        setAnswer("");
        return;
      } catch {
        /* local */
      }
    }
    setQ(LOCAL_Q[Math.floor(Math.random() * LOCAL_Q.length)]);
    setSessionId(null);
    setResult(null);
    setAnswer("");
  }

  async function runTimer() {
    setRunning(true);
    const handle = await startAnalyzer(() => undefined);
    let left = 90;
    setSecs(90);
    const id = window.setInterval(() => {
      left -= 1;
      setSecs(left);
      if (left <= 0) {
        window.clearInterval(id);
        handle.stop();
        setRunning(false);
      }
    }, 1000);
  }

  async function evaluate() {
    const fillers = detectFillers(answer).length;
    const words = answer.trim().split(/\s+/).filter(Boolean).length;
    const acoustic = {
      fillers,
      wpm: Math.round(wpm(words, Math.max(1, 90 - secs))),
      stability: Math.max(0, 100 - fillers * 10),
    };
    const localArg = {
      coherence: Math.min(100, 20 + words / 2),
      factual_support: /\d/.test(answer) ? 70 : 40,
      stakeholder_empathy: /council|community|abaturage|donor/i.test(answer) ? 75 : 40,
      risk_awareness: /rain|flood|funding|risk/i.test(answer) ? 80 : 45,
      rebuttal_resilience: words > 80 ? 65 : 40,
    };
    const followups = [
      "What specific operational metric validates that claim in month six?",
      "How do you close the funding gap without pausing frontline work?",
    ];
    if (user?.access && sessionId) {
      try {
        const data = await api(
          "/api/tutor/evaluate/",
          {
            method: "POST",
            body: JSON.stringify({
              session_id: sessionId,
              transcript: answer,
              acoustic,
              duration_seconds: 90 - secs,
            }),
          },
          user.access
        );
        setResult(data);
        await db.speech.add({
          clientId: uuid(),
          kind: "impromptu",
          prompt: q,
          transcript: answer,
          metrics: { acoustic: data.acoustic, argumentation: data.argumentation },
          createdAt: new Date().toISOString(),
          synced: true,
        });
        return;
      } catch {
        /* local */
      }
    }
    setResult({ acoustic, argumentation: localArg, followups });
    const now = new Date().toISOString();
    await db.speech.add({
      clientId: uuid(),
      kind: "impromptu",
      prompt: q,
      transcript: answer,
      metrics: { acoustic, argumentation: localArg },
      createdAt: now,
      synced: false,
    });
    await db.queue.add({
      clientId: uuid(),
      entity: "speech",
      payload: { kind: "impromptu", prompt: q, transcript: answer, metrics: { acoustic, argumentation: localArg } },
      clientUpdatedAt: now,
    });
  }

  return (
    <Shell>
      <h1 className="font-display text-3xl sm:text-4xl md:text-5xl mb-2">{tr("socratic")}</h1>
      <p className="text-gold mb-6">
        {secs} {tr("seconds")}
      </p>
      <blockquote className="font-display text-xl sm:text-2xl leading-snug bg-dusk/70 rounded-3xl p-4 sm:p-6 sun-ring break-words">{q}</blockquote>
      <div className="flex gap-3 mt-4">
        <button onClick={newPrompt} className="border border-gold/40 rounded-xl px-4 py-2">
          {tr("prompt")}
        </button>
        <button onClick={runTimer} className="bg-gold text-ink rounded-xl px-4 py-2">
          {running ? "…" : tr("record")}
        </button>
      </div>
      <textarea className="w-full min-h-36 bg-dusk rounded-2xl p-4 mt-4" value={answer} onChange={(e) => setAnswer(e.target.value)} />
      <button onClick={evaluate} className="mt-3 rounded-xl bg-leaf px-4 py-2">
        {tr("score")}
      </button>
      {result && (
        <div className="mt-6 grid md:grid-cols-2 gap-4">
          <Scorecard title="Acoustic" data={result.acoustic} />
          <Scorecard title="Argument" data={result.argumentation} />
          <div className="md:col-span-2 space-y-2">
            {result.followups?.map((f) => (
              <p key={f} className="text-sm border-l-2 border-gold pl-3">
                {f}
              </p>
            ))}
          </div>
        </div>
      )}
      <h2 className="mt-10 text-gold">{tr("knowFeed")}</h2>
      <div className="mt-3 space-y-3">
        {feed.map((f) => (
          <article key={f.topic} className="bg-dusk/60 rounded-2xl p-4">
            <h3 className="font-medium">{f.topic}</h3>
            <p className="text-sm text-cream/80">{f.body}</p>
          </article>
        ))}
      </div>
    </Shell>
  );
}

function Scorecard({ title, data }: { title: string; data: Record<string, number> }) {
  return (
    <div className="bg-dusk/70 rounded-2xl p-4">
      <h3 className="text-gold mb-2">{title}</h3>
      {Object.entries(data || {}).map(([k, v]) => (
        <div key={k} className="flex justify-between text-sm py-1">
          <span>{k}</span>
          <span>{typeof v === "number" ? v : String(v)}</span>
        </div>
      ))}
    </div>
  );
}
