export type Pillar = "listening" | "reading" | "writing" | "speaking";

export const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type Cefr = (typeof CEFR)[number];

export function scoreToCefr(score: number): Cefr {
  if (score < 20) return "A1";
  if (score < 38) return "A2";
  if (score < 55) return "B1";
  if (score < 72) return "B2";
  if (score < 88) return "C1";
  return "C2";
}

export const placementItems = {
  listening: [
    {
      prompt: "A speaker over rain says the cooperative meets at four, behind the church. When?",
      options: ["Two, at the market", "Four, behind the church", "Noon, at the well", "Sunset, at the school"],
      answer: 1,
    },
    {
      prompt: "In a noisy market, she repeats: 'Bring the chlorine before the bridge floods.' What is urgent?",
      options: ["Chlorine delivery", "School fees", "Radio batteries", "Seed packets"],
      answer: 0,
    },
  ],
  reading: [
    {
      prompt: "When the bridge floods, the committee stores chlorine locally and radios the next ridge. Paper logs continue until the road reopens. What does NOT stop?",
      options: ["Radio contact", "Paper logging", "Both radio and paper", "Chlorine production"],
      answer: 2,
    },
    {
      prompt: "Resilience is built before the rainy season, not during it. The sentence argues for:",
      options: ["Emergency improvisation", "Advance preparation", "Donor delay", "Road closure"],
      answer: 1,
    },
  ],
  writing: [
    {
      prompt: "Write 80–140 words: defend spending 40% of capital on facilitator training. Name one metric and one risk.",
    },
  ],
  speaking: [
    {
      prompt: "In 45 seconds: introduce your mission, one stakeholder, and one obstacle. Avoid um, uh, euh, bon.",
    },
  ],
};

export function gradeWriting(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const n = words.length;
  let score = 20;
  if (n >= 80 && n <= 180) score += 30;
  else if (n >= 40) score += 15;
  if (/\d/.test(text)) score += 15;
  if (/because|therefore|risk|metric|car|parce|donc/i.test(text)) score += 20;
  if (/[A-Z].*[.!?].*[A-Z]/.test(text)) score += 15;
  return Math.min(100, score);
}
