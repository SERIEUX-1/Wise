"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/db";
import { gradeWriting, placementItems, scoreToCefr, type Pillar } from "@/lib/placement";
import { uuid } from "@/lib/sync";
import { Shell } from "@/components/Shell";
import { useWise } from "@/components/WiseProvider";
import { startAnalyzer } from "@/lib/audio";
import { detectFillers } from "@/lib/fillers";

const order: Pillar[] = ["listening", "reading", "writing", "speaking"];

export default function PlacementPage() {
  const { tr } = useWise();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [writing, setWriting] = useState("");
  const [speakingText, setSpeakingText] = useState("");
  const [rec, setRec] = useState(false);

  const pillar = order[step];

  async function finish() {
    const listenScore =
      ((answers["listening-0"] === 1 ? 50 : 0) + (answers["listening-1"] === 0 ? 50 : 0));
    const readScore = ((answers["reading-0"] === 2 ? 50 : 0) + (answers["reading-1"] === 1 ? 50 : 0));
    const writeScore = gradeWriting(writing);
    const fillers = detectFillers(speakingText).length;
    const speakScore = Math.max(10, Math.min(100, speakingText.split(/\s+/).length * 2 - fillers * 8));
    const pack = [
      { skill: "listening", score: listenScore },
      { skill: "reading", score: readScore },
      { skill: "writing", score: writeScore },
      { skill: "speaking", score: speakScore },
    ];
    const now = new Date().toISOString();
    for (const p of pack) {
      await db.placements.add({
        language: "en",
        skill: p.skill,
        cefr: scoreToCefr(p.score),
        score: p.score,
        details: {},
        takenAt: now,
        synced: false,
      });
      await db.queue.add({
        clientId: uuid(),
        entity: "placement",
        payload: { language: "en", skill: p.skill, cefr: scoreToCefr(p.score), score: p.score, details: {} },
        clientUpdatedAt: now,
      });
    }
    router.push("/dashboard");
  }

  async function recordSpeak() {
    if (rec) return;
    setRec(true);
    const frames: number[] = [];
    const handle = await startAnalyzer((f) => frames.push(f.f0));
    window.setTimeout(async () => {
      await handle.stop();
      setRec(false);
    }, 8000);
  }

  return (
    <Shell>
      <div className="max-w-xl space-y-6">
        <p className="text-gold text-sm uppercase tracking-widest">
          {tr("placement")} · {step + 1}/4
        </p>
        <h1 className="font-display text-4xl">{tr(pillar)}</h1>

        {pillar === "listening" || pillar === "reading"
          ? placementItems[pillar].map((item, i) => (
              <div key={i} className="bg-dusk/80 rounded-2xl p-4 space-y-2">
                <p>{item.prompt}</p>
                <div className="grid gap-2">
                  {item.options.map((opt, oi) => (
                    <button
                      key={opt}
                      onClick={() => setAnswers({ ...answers, [`${pillar}-${i}`]: oi })}
                      className={`text-left rounded-xl px-3 py-2 ${
                        answers[`${pillar}-${i}`] === oi ? "bg-gold text-ink" : "bg-ink"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))
          : null}

        {pillar === "writing" && (
          <textarea
            className="w-full min-h-40 bg-dusk rounded-2xl p-4"
            value={writing}
            onChange={(e) => setWriting(e.target.value)}
            placeholder={placementItems.writing[0].prompt}
          />
        )}

        {pillar === "speaking" && (
          <div className="space-y-3">
            <p>{placementItems.speaking[0].prompt}</p>
            <button onClick={recordSpeak} className="bg-gold text-ink rounded-xl px-4 py-2">
              {rec ? tr("stop") : tr("record")}
            </button>
            <textarea
              className="w-full min-h-28 bg-dusk rounded-2xl p-4"
              placeholder="Transcript (or type if speech recognition is unavailable)"
              value={speakingText}
              onChange={(e) => setSpeakingText(e.target.value)}
            />
          </div>
        )}

        <div className="flex gap-3">
          {step > 0 && (
            <button className="border border-gold/40 rounded-xl px-4 py-2" onClick={() => setStep(step - 1)}>
              {tr("back")}
            </button>
          )}
          {step < 3 ? (
            <button className="bg-gold text-ink rounded-xl px-4 py-2" onClick={() => setStep(step + 1)}>
              {tr("next")}
            </button>
          ) : (
            <button className="bg-gold text-ink rounded-xl px-4 py-2" onClick={finish}>
              {tr("submit")}
            </button>
          )}
        </div>
      </div>
    </Shell>
  );
}
