"use client";

import { useEffect, useState } from "react";
import { db, type LessonRow, type VocabCard } from "@/lib/db";
import { nextDue } from "@/lib/srs";
import { uuid } from "@/lib/sync";
import { Shell } from "@/components/Shell";
import { useWise } from "@/components/WiseProvider";

export default function LanguagePage() {
  const { tr, locale } = useWise();
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const now = new Date().toISOString();
    db.vocab.filter((c) => c.dueAt <= now).toArray().then(setCards);
    db.lessons.toArray().then(setLessons);
  }, []);

  const card = cards[i];

  async function rate(r: number) {
    if (!card?.id) return;
    await db.vocab.update(card.id, { dueAt: nextDue(r), reps: card.reps + 1 });
    await db.queue.add({
      clientId: uuid(),
      entity: "review",
      payload: { item_id: card.itemId, last_rating: r },
      clientUpdatedAt: new Date().toISOString(),
    });
    setShow(false);
    setI((x) => x + 1);
  }

  return (
    <Shell>
      <h1 className="font-display text-3xl sm:text-4xl md:text-5xl mb-6">{tr("language")}</h1>
      {card ? (
        <div className="bg-dusk/80 rounded-3xl p-8 sun-ring max-w-lg">
          <p className="text-xs uppercase tracking-widest text-gold">
            {card.language} · {card.cefr}
          </p>
          <p className="font-display text-4xl sm:text-5xl mt-2 break-words">{card.lemma}</p>
          <p className="text-gold mt-2">
            {tr("ipa")} {card.ipa}
          </p>
          {show && (
            <div className="mt-4 space-y-2 text-cream/90">
              <p>{locale === "fr" ? card.translation_fr : locale === "en" ? card.translation_en : card.translation_rw}</p>
              <p className="text-sm italic">{card.example}</p>
            </div>
          )}
          {!show ? (
            <button className="mt-6 bg-gold text-ink rounded-xl px-4 py-2" onClick={() => setShow(true)}>
              {tr("listen")}
            </button>
          ) : (
            <div className="mt-6 grid grid-cols-4 gap-2">
              {[
                [1, "again"],
                [2, "hard"],
                [4, "good"],
                [5, "easy"],
              ].map(([n, k]) => (
                <button key={k} onClick={() => rate(Number(n))} className="bg-ink rounded-xl py-2 text-sm">
                  {tr(String(k))}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="text-cream/70">{tr("synced")}</p>
      )}
      <h2 className="mt-10 mb-3 text-gold">{tr("drill")}</h2>
      <div className="grid gap-3">
        {lessons.map((l) => (
          <div key={l.slug} className="rounded-2xl bg-dusk/60 p-4">
            <div className="text-xs text-gold">
              {l.language} · {l.cefr} · {l.skill}
            </div>
            <div className="font-display text-2xl">{l.titles[locale] || l.titles.en}</div>
          </div>
        ))}
      </div>
    </Shell>
  );
}
