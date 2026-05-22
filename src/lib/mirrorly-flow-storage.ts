const KEY = "mirrorly_flow";

export type PhaseAnswers = {
  p1: string;
  p2: string;
  p3: string;
  p4?: string;
};

export type MirrorlyFlow = {
  fase1?: PhaseAnswers;
  fase2?: PhaseAnswers;
  fase3?: PhaseAnswers;
};

export function readMirrorlyFlow(): MirrorlyFlow {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as MirrorlyFlow) : {};
  } catch {
    return {};
  }
}

/**
 * Saves the answers for a single phase WITHOUT overwriting answers from
 * other phases. Returns the updated flow object.
 */
export function saveMirrorlyPhase(
  phase: "fase1" | "fase2" | "fase3",
  answers: PhaseAnswers,
): MirrorlyFlow {
  if (typeof window === "undefined") return { [phase]: answers } as MirrorlyFlow;
  const current = readMirrorlyFlow();
  const next: MirrorlyFlow = { ...current, [phase]: answers };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch (e) {
    console.warn("[mirrorly] failed to persist flow", e);
  }
  return next;
}

export function clearMirrorlyFlow(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}
