const KEY = "mirrorly:daily-history";

export type DailyEntry = {
  question: string;
  answer: string;
  aiResponse: string;
  date: string;
};

export function readDailyHistory(): DailyEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DailyEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveDailyAnswer(entry: Omit<DailyEntry, "date">): DailyEntry[] {
  if (typeof window === "undefined") return [];
  const current = readDailyHistory();
  const next: DailyEntry[] = [
    { ...entry, date: new Date().toISOString() },
    ...current,
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 50);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch (e) {
    console.warn("[mirrorly] failed to persist daily answer", e);
  }
  return next;
}

export function answeredToday(history: DailyEntry[]): boolean {
  if (history.length === 0) return false;
  const today = new Date().toDateString();
  return new Date(history[0].date).toDateString() === today;
}