import Dexie, { type Table } from "dexie";

export type Locale = "rw" | "en" | "fr";

export interface LocalUser {
  id: number;
  username: string;
  uiLanguage: Locale;
  access?: string;
  refresh?: string;
  guest: boolean;
}

export interface MissionRow {
  id: number;
  mandate: string;
  stakeholders: string[];
  impediments: string[];
  regions: string[];
  updatedAt: string;
}

export interface VocabCard {
  id?: number;
  itemId?: number;
  language: string;
  lemma: string;
  ipa: string;
  translation_rw: string;
  translation_en?: string;
  translation_fr?: string;
  example: string;
  cefr: string;
  dueAt: string;
  reps: number;
}

export interface SpeechRow {
  id?: number;
  clientId: string;
  kind: string;
  prompt: string;
  transcript: string;
  metrics: Record<string, unknown>;
  createdAt: string;
  synced: boolean;
}

export interface PlacementRow {
  id?: number;
  language: string;
  skill: string;
  cefr: string;
  score: number;
  details: Record<string, unknown>;
  takenAt: string;
  synced: boolean;
}

export interface QueueRow {
  id?: number;
  clientId: string;
  entity: string;
  payload: Record<string, unknown>;
  clientUpdatedAt: string;
}

export interface LessonRow {
  slug: string;
  language: string;
  skill: string;
  cefr: string;
  titles: Record<string, string>;
  content: Record<string, unknown>;
}

class WiseDB extends Dexie {
  user!: Table<LocalUser, number>;
  mission!: Table<MissionRow, number>;
  vocab!: Table<VocabCard, number>;
  speech!: Table<SpeechRow, number>;
  placements!: Table<PlacementRow, number>;
  queue!: Table<QueueRow, number>;
  lessons!: Table<LessonRow, string>;

  constructor() {
    super("wise");
    this.version(1).stores({
      user: "id",
      mission: "id",
      vocab: "++id, language, dueAt, lemma",
      speech: "++id, clientId, kind, createdAt, synced",
      placements: "++id, language, skill, takenAt",
      queue: "++id, clientId, entity",
      lessons: "slug, language, skill, cefr",
    });
  }
}

export const db = new WiseDB();
