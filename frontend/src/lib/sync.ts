import { api } from "./api";
import { db } from "./db";

export async function pushQueue(token?: string) {
  if (!token) return { skipped: true };
  const events = await db.queue.toArray();
  if (!events.length) return { applied: [] };
  try {
    const res = await api(
      "/api/sync/push/",
      {
        method: "POST",
        body: JSON.stringify({
          events: events.map((e) => ({
            client_id: e.clientId,
            entity: e.entity,
            payload: e.payload,
            client_updated_at: e.clientUpdatedAt,
          })),
        }),
      },
      token
    );
    await db.queue.clear();
    return res;
  } catch {
    return { offline: true };
  }
}

export async function pullCatalog() {
  try {
    const res = await api("/api/sync/pull/", {}, undefined);
    if (res?.lessons) {
      await db.lessons.clear();
      await db.lessons.bulkPut(
        res.lessons.map((l: { slug: string; language: string; skill: string; cefr: string; titles: Record<string, string>; content: Record<string, unknown> }) => ({
          slug: l.slug,
          language: l.language,
          skill: l.skill,
          cefr: l.cefr,
          titles: l.titles,
          content: l.content,
        }))
      );
    }
    if (res?.vocabulary) {
      const existing = await db.vocab.count();
      if (!existing) {
        const now = new Date().toISOString();
        await db.vocab.bulkAdd(
          res.vocabulary.map((v: Record<string, string>) => ({
            itemId: Number(v.id),
            language: v.language,
            lemma: v.lemma,
            ipa: v.ipa,
            translation_rw: v.translation_rw,
            translation_en: v.translation_en,
            translation_fr: v.translation_fr,
            example: v.example,
            cefr: v.cefr,
            dueAt: now,
            reps: 0,
          }))
        );
      }
    }
  } catch {
    await seedLocalIfEmpty();
  }
}

export async function seedLocalIfEmpty() {
  if ((await db.vocab.count()) > 0) return;
  const now = new Date().toISOString();
  await db.vocab.bulkAdd([
    { language: "en", lemma: "think", ipa: "/θɪŋk/", translation_rw: "gutekereza", example: "Think before the pause.", cefr: "A1", dueAt: now, reps: 0 },
    { language: "en", lemma: "this", ipa: "/ðɪs/", translation_rw: "iki", example: "This well serves three villages.", cefr: "A1", dueAt: now, reps: 0 },
    { language: "en", lemma: "community", ipa: "/kəˈmjuːnɪti/", translation_rw: "abaturage", example: "The community gathers at dawn.", cefr: "A2", dueAt: now, reps: 0 },
    { language: "fr", lemma: "enfant", ipa: "/ɑ̃.fɑ̃/", translation_rw: "umwana", example: "Chaque enfant a droit à un accompagnement.", cefr: "A1", dueAt: now, reps: 0 },
    { language: "fr", lemma: "sans", ipa: "/sɑ̃/", translation_rw: "nta", example: "On n'avance pas sans les conseils locaux.", cefr: "A2", dueAt: now, reps: 0 },
    { language: "en", lemma: "authority", ipa: "/ɔːˈθɒrɪti/", translation_rw: "ububasha", example: "Authority in the voice comes from breath.", cefr: "B2", dueAt: now, reps: 0 },
  ]);
  await db.lessons.put({
    slug: "en-a1-greet-the-circle",
    language: "en",
    skill: "speaking",
    cefr: "A1",
    titles: { en: "Greet the circle", rw: "Kuramutsa uruziga", fr: "Saluer le cercle" },
    content: { drill: "Record: Good morning. My name is ____." },
  });
}

export function uuid() {
  return crypto.randomUUID();
}
