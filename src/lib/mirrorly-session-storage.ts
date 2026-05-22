const STORAGE_KEY = "mirrorly:session";
const INSIGHT_KEY = "mirrorly:insight";

export type StoredMirrorlySession = {
  answers: Record<string, string>;
  apiResponse: string | null;
  completedAt: string;
};

export function saveMirrorlySession(data: Omit<StoredMirrorlySession, "completedAt">): void {
  if (typeof window === "undefined") return;
  try {
    const payload: StoredMirrorlySession = {
      ...data,
      completedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn("[mirrorly] failed to persist session", e);
  }
}

export function readMirrorlySession(): StoredMirrorlySession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredMirrorlySession;
  } catch {
    return null;
  }
}

export function clearMirrorlySession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.localStorage.removeItem(INSIGHT_KEY);
}

export type StoredInsight = {
  perfilDominante: string;
  perfilSecundario: string | null;
  afinidades: string[];
  mentores: string[];
  mentorPrincipal: string;
  scores: Record<string, number>;
  chosenMentor?: string | null;
  insightAt: string;
};

export function saveStoredInsight(data: Omit<StoredInsight, "insightAt">): void {
  if (typeof window === "undefined") return;
  try {
    const payload: StoredInsight = { ...data, insightAt: new Date().toISOString() };
    window.localStorage.setItem(INSIGHT_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn("[mirrorly] failed to persist insight", e);
  }
}

export function readStoredInsight(): StoredInsight | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(INSIGHT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredInsight;
  } catch {
    return null;
  }
}