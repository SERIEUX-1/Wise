const EN = [/\bum+\b/gi, /\buh+\b/gi, /\blike\b/gi, /\byou know\b/gi, /\bso+\b/gi];
const FR = [/\beuh+\b/gi, /\bbon\b/gi, /\bdonc\b/gi, /\balors\b/gi, /\ben fait\b/gi];

export function detectFillers(transcript: string) {
  const hits: { word: string; index: number }[] = [];
  const patterns = [...EN, ...FR];
  for (const re of patterns) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(transcript))) {
      hits.push({ word: m[0].toLowerCase(), index: m.index });
    }
  }
  return hits;
}

export function classifyPauses(gapsMs: number[], atBoundary: boolean[]) {
  return gapsMs.map((ms, i) => {
    const sec = ms / 1000;
    if (atBoundary[i] && sec >= 0.5 && sec <= 1.5) return { ms, kind: "intentional" as const };
    if (!atBoundary[i] && sec > 0.8) return { ms, kind: "unintended" as const };
    return { ms, kind: "neutral" as const };
  });
}

export function wpm(wordCount: number, seconds: number) {
  if (!seconds) return 0;
  return (wordCount / seconds) * 60;
}
