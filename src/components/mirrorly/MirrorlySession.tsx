import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, Sparkles, Loader2, Check } from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { saveMirrorlySession } from "@/lib/mirrorly-session-storage";
import { saveStoredInsight } from "@/lib/mirrorly-session-storage";
import {
  saveMirrorlyPhase,
  clearMirrorlyFlow,
} from "@/lib/mirrorly-flow-storage";
import { markOnboardingCompleted } from "@/lib/mirrorly-access";
import { saveRespostas } from "@/lib/mirrorly-respostas";
import {
  getStoredPrimaryMentor,
  setPrimaryMentor,
  getMentorDisplayName,
  type MentorLabel,
} from "@/lib/mirrorly-mentor-storage";
import {
  ENGINE_PHASES,
  computeInsight,
  type EngineQuestion,
  type EngineResult,
} from "@/lib/mirrorly-insight-engine";

type Question = EngineQuestion;
type Phase = (typeof ENGINE_PHASES)[number];

const WEBHOOK_URL = "/api/public/ai-proxy";
void WEBHOOK_URL;

const PHASES: Phase[] = ENGINE_PHASES;

type Stage = "intro" | "questions" | "loading" | "final";

export function MirrorlySession() {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<Stage>("intro");
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [insight, setInsight] = useState<EngineResult | null>(null);
  const sessionPhases: Phase[] = PHASES;
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = () => {
      setStage("intro");
      setPhaseIdx(0);
      setQuestionIdx(0);
      setAnswers({});
      setInsight(null);
      // Reset cumulative flow storage so a new session starts clean.
      clearMirrorlyFlow();
      setOpen(true);
    };
    window.addEventListener("mirrorly:open", handler);
    return () => window.removeEventListener("mirrorly:open", handler);
  }, []);

  // Cada submit de fase agora controla seu próprio stage.

  const phase = sessionPhases[phaseIdx];
  const question = phase.questions[questionIdx];
  const totalQuestions = phase.questions.length;
  const phaseProgress = ((questionIdx + 1) / totalQuestions) * 100;
  const currentAnswer = answers[question?.id ?? ""] ?? "";
  const canContinue = currentAnswer.trim().length > 0;

  const setAnswer = (id: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  // FASE 1 e FASE 2: apenas coleta. SEM webhook, SEM insight, SEM diagnóstico.
  // Avança direto para a próxima fase com uma transição visual curta.
  const submitPhaseOne = async () => {
    const resposta1 = answers["c1"] ?? "";
    const resposta2 = answers["c2"] ?? "";
    const resposta3 = answers["c3"] ?? "";
    const resposta4 = answers["c4"] ?? "";

    saveMirrorlyPhase("fase1", { p1: resposta1, p2: resposta2, p3: resposta3, p4: resposta4 });

    const fase1Phase = sessionPhases[0];
    const mentor = getStoredPrimaryMentor();
    void saveRespostas([
      { pergunta: fase1Phase.questions[0]?.prompt ?? "", resposta: resposta1, fase: 1, mentor },
      { pergunta: fase1Phase.questions[1]?.prompt ?? "", resposta: resposta2, fase: 1, mentor },
      { pergunta: fase1Phase.questions[2]?.prompt ?? "", resposta: resposta3, fase: 1, mentor },
      { pergunta: fase1Phase.questions[3]?.prompt ?? "", resposta: resposta4, fase: 1, mentor },
    ]);

    setStage("loading");
    // Pequena transição (~900ms) e segue direto para a Fase 2.
    setTimeout(() => {
      setPhaseIdx(1);
      setQuestionIdx(0);
      setStage("questions");
    }, 900);
  };

  const submitPhaseTwo = async () => {
    const resposta1 = answers["d1"] ?? "";
    const resposta2 = answers["d2"] ?? "";
    const resposta3 = answers["d3"] ?? "";
    const resposta4 = answers["d4"] ?? "";

    saveMirrorlyPhase("fase2", { p1: resposta1, p2: resposta2, p3: resposta3, p4: resposta4 });

    const fase2Phase = sessionPhases[1];
    const mentor = getStoredPrimaryMentor();
    void saveRespostas([
      { pergunta: fase2Phase.questions[0]?.prompt ?? "", resposta: resposta1, fase: 2, mentor },
      { pergunta: fase2Phase.questions[1]?.prompt ?? "", resposta: resposta2, fase: 2, mentor },
      { pergunta: fase2Phase.questions[2]?.prompt ?? "", resposta: resposta3, fase: 2, mentor },
      { pergunta: fase2Phase.questions[3]?.prompt ?? "", resposta: resposta4, fase: 2, mentor },
    ]);

    setStage("loading");
    setTimeout(() => {
      setPhaseIdx(2);
      setQuestionIdx(0);
      setStage("questions");
    }, 900);
  };

  // FASE 3: coleta as últimas respostas, infere mentor + perfil localmente
  // a partir de TODO o onboarding e exibe o diagnóstico final estruturado.
  // SEM webhook intermediário, SEM chat contínuo. Apenas após o CTA o
  // usuário entra no /app onde o mentor é ativado.
  const submitPhaseThree = async () => {
    const resposta1 = answers["i1"] ?? "";
    const resposta2 = answers["i2"] ?? "";
    const resposta3 = answers["i3"] ?? "";
    const resposta4 = answers["i4"] ?? "";

    saveMirrorlyPhase("fase3", { p1: resposta1, p2: resposta2, p3: resposta3, p4: resposta4 });

    const fase3Phase = sessionPhases[2];
    void saveRespostas([
      { pergunta: fase3Phase.questions[0]?.prompt ?? "", resposta: resposta1, fase: 3, mentor: null },
      { pergunta: fase3Phase.questions[1]?.prompt ?? "", resposta: resposta2, fase: 3, mentor: null },
      { pergunta: fase3Phase.questions[2]?.prompt ?? "", resposta: resposta3, fase: 3, mentor: null },
      { pergunta: fase3Phase.questions[3]?.prompt ?? "", resposta: resposta4, fase: 3, mentor: null },
    ]);

    // Snapshot da sessão para o /app.
    saveMirrorlySession({ answers, apiResponse: null });

    // Mirrorly Insight Engine — leitura comportamental + direcionamento automático.
    const result = computeInsight(answers);
    setPrimaryMentor(result.mentorPrincipal);
    setInsight(result);
    // Persist insight in localStorage so /app can save it to Supabase
    // after Google OAuth (which leaves component state behind).
    saveStoredInsight({
      perfilDominante: result.perfilDominante,
      perfilSecundario: result.perfilSecundario,
      afinidades: result.afinidades,
      mentores: result.mentores,
      mentorPrincipal: result.mentorPrincipal,
      scores: result.scores,
      chosenMentor: null,
    });

    setStage("loading");
    // Pequena transição (~1.2s) e segue para a tela final com diagnóstico.
    setTimeout(() => {
      setStage("final");
    }, 1200);
  };

  const advanceQuestion = () => {
    if (questionIdx < totalQuestions - 1) {
      setQuestionIdx(questionIdx + 1);
    } else if (phase.key === "consciencia") {
      void submitPhaseOne();
    } else if (phase.key === "direcao") {
      void submitPhaseTwo();
    } else if (phase.key === "identidade") {
      void submitPhaseThree();
    } else {
      setStage("loading");
    }
  };

  const handleContinue = () => {
    if (!canContinue) return;
    advanceQuestion();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl overflow-hidden border-white/10 bg-[oklch(0.15_0.014_270)] p-0 sm:rounded-3xl">
        {/* Ambient glow */}
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(circle at 50% 0%, oklch(0.72 0.18 265 / 0.25), transparent 60%)",
          }}
          aria-hidden="true"
        />

        <div ref={containerRef} className="relative flex max-h-[88vh] flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <Logo />
            </div>
            {(stage === "questions" || stage === "loading") && (
              <span className="font-display text-xs tabular-nums text-muted-foreground">
                Fase {phase.index} <span className="text-muted-foreground/40">de</span> {PHASES.length}
                <span className="mx-2 text-muted-foreground/30">·</span>
                <span className="text-foreground/70">{phase.label}</span>
              </span>
            )}
          </div>

          {/* Phase progress bar (questions only) */}
          {stage === "questions" && (
            <div className="px-6 pt-4">
              <Progress value={phaseProgress} className="h-1 bg-white/5" />
              <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground/70">
                <span>Pergunta {questionIdx + 1} de {totalQuestions}</span>
                <span>{phase.label}</span>
              </div>
            </div>
          )}

          {/* Body */}
          <div className="overflow-y-auto px-6 py-8 sm:px-8 sm:py-10">
            {stage === "intro" && <IntroView onStart={() => setStage("questions")} />}

            {stage === "questions" && (
              <div key={`${phase.key}-${questionIdx}`} className="animate-fade-up">
                {questionIdx === 0 && (
                  <div className="mb-6">
                    <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] uppercase tracking-wider text-primary">
                      <Sparkles className="h-3 w-3" />
                      Fase {phase.index} — {phase.label}
                    </div>
                    <p className="mt-3 font-display text-lg text-foreground/80">{phase.intro}</p>
                  </div>
                )}

                <h2 className="font-display text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-[28px]">
                  {question.prompt}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Escolha o que mais reflete sua realidade hoje.
                </p>

                <div className="mt-5 flex flex-col gap-2.5">
                  {question.options.map((opt) => {
                    const active = currentAnswer === opt.text;
                    return (
                      <button
                        key={opt.letter}
                        type="button"
                        onClick={() => setAnswer(question.id, opt.text)}
                        className={cn(
                          "group/opt flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-left text-[15px] leading-relaxed transition-all",
                          active
                            ? "border-primary/60 bg-primary/10 text-foreground shadow-[0_0_40px_-12px_oklch(0.72_0.18_265_/_0.8)]"
                            : "border-white/10 bg-white/[0.02] text-foreground/85 hover:border-white/25 hover:bg-white/[0.04] hover:text-foreground",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-display text-xs font-semibold transition-colors",
                            active
                              ? "border-primary/60 bg-primary/20 text-primary"
                              : "border-white/15 bg-white/[0.03] text-muted-foreground group-hover/opt:text-foreground",
                          )}
                        >
                          {opt.letter}
                        </span>
                        <span>{opt.text}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground/70">
                    Selecione uma resposta para continuar
                  </span>
                  <button
                    type="button"
                    onClick={handleContinue}
                    disabled={!canContinue}
                    className={cn(
                      "group inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-all duration-300",
                      "shadow-[0_10px_40px_-10px_oklch(0.72_0.18_265_/_0.6)]",
                      "hover:shadow-[0_10px_60px_-5px_oklch(0.72_0.18_265_/_0.8)]",
                      "disabled:opacity-40 disabled:shadow-none",
                    )}
                  >
                    {questionIdx === totalQuestions - 1 ? phase.cta : "Continuar"}
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            )}

            {stage === "loading" && <LoadingView label={phase.transition} />}

            {stage === "final" && (
              <FinalView
                onClose={() => setOpen(false)}
                insight={insight}
              />
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function IntroView({ onStart }: { onStart: () => void }) {
  return (
    <div className="text-center">
      <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted-foreground">
        <Sparkles className="h-3 w-3 text-primary" />
        Reflexo guiado · 12 perguntas
      </div>
      <h2 className="mt-5 font-display text-3xl font-semibold leading-tight tracking-tight text-gradient sm:text-4xl">
        Seu reflexo revela mais do que você imagina.
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground sm:text-base">
        Você vai responder 12 perguntas rápidas. Leva menos de 1 minuto para concluir e iniciar seu processo de desenvolvimento dentro do Mirrorly.
      </p>

      <div className="mx-auto mt-7 grid max-w-md grid-cols-3 gap-2 text-left">
        {PHASES.map((p) => (
          <div
            key={p.key}
            className="rounded-xl border border-white/10 bg-white/[0.02] p-3"
          >
            <div className="font-display text-xs text-primary/80">Fase {p.index}</div>
            <div className="mt-1 font-display text-sm font-medium text-foreground">{p.label}</div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onStart}
        className="group mt-8 inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-sm font-medium text-background shadow-[0_10px_40px_-10px_oklch(0.72_0.18_265_/_0.6)] transition-all duration-300 hover:shadow-[0_10px_60px_-5px_oklch(0.72_0.18_265_/_0.8)]"
      >
        Começar
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
      </button>
    </div>
  );
}

function LoadingView({ label }: { label: string }) {
  const steps = ["Lendo suas respostas", "Conectando os pontos", "Encontrando padrões"];
  const [active, setActive] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setActive((a) => Math.min(a + 1, steps.length - 1)), 650);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="py-6 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.04]">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
      <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight text-foreground">
        {label}
      </h3>
      <ul className="mx-auto mt-6 max-w-xs space-y-2.5 text-left">
        {steps.map((s, i) => (
          <li
            key={s}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all",
              i <= active ? "text-foreground" : "text-muted-foreground/50",
            )}
          >
            <span
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-full border transition-colors",
                i < active && "border-primary bg-primary text-primary-foreground",
                i === active && "border-primary text-primary",
                i > active && "border-white/10",
              )}
            >
              {i < active ? (
                <Check className="h-3 w-3" />
              ) : i === active ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : null}
            </span>
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

function DiagnosisView({
  apiResponse,
  fromApi,
  eyebrow,
  title,
  paragraphs,
  directionLabel,
  direction,
  cta,
  onContinue,
  isFinalPhase = false,
  answers,
}: {
  apiResponse?: string | null;
  fromApi: boolean;
  eyebrow: string;
  title: string;
  paragraphs: string[];
  directionLabel?: string;
  direction?: string[];
  cta: string;
  onContinue: () => void;
  isFinalPhase?: boolean;
  answers?: Record<string, string>;
}) {
  const [authLoading, setAuthLoading] = useState(false);
  const goToAuth = () => {
    if (authLoading) return;
    setAuthLoading(true);
    void (async () => {
      const completed = await markOnboardingCompleted();
      if (typeof window !== "undefined") {
        window.location.href = completed ? "/app" : "/auth";
      }
    })();
  };
  return (
    <div className="animate-fade-up">
      {fromApi ? (
        <FormattedApiResponse text={apiResponse ?? "Erro ao carregar resposta"} />
      ) : (
        <>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
            <Sparkles className="h-3 w-3" />
            {eyebrow}
          </div>
          <h3 className="mt-4 font-display text-2xl font-semibold leading-tight tracking-tight text-gradient sm:text-3xl">
            {title}
          </h3>

          <div className="mt-5 space-y-3 text-[15px] leading-relaxed text-foreground/90">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {direction && direction.length > 0 && (
            <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              {directionLabel && (
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  {directionLabel}
                </div>
              )}
              <ul className="mt-3 space-y-2.5">
                {direction.map((item, i) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-foreground">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 font-display text-[11px] font-semibold text-primary">
                      {i + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {!fromApi && direction && direction.length > 0 && (
        <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          {directionLabel && (
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              {directionLabel}
            </div>
          )}
          <ul className="mt-3 space-y-2.5">
            {direction.map((item, i) => (
              <li key={item} className="flex items-start gap-3 text-sm text-foreground">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 font-display text-[11px] font-semibold text-primary">
                  {i + 1}
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {isFinalPhase ? (
        <SignupBridge authLoading={authLoading} onContinue={goToAuth} />
      ) : (
        <div className="mt-7 flex justify-end">
          <button
            type="button"
            onClick={onContinue}
            className="group inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background shadow-[0_10px_40px_-10px_oklch(0.72_0.18_265_/_0.6)] transition-all duration-300 hover:shadow-[0_10px_60px_-5px_oklch(0.72_0.18_265_/_0.8)]"
          >
            {cta}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </button>
        </div>
      )}
    </div>
  );
}

type Block =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: string[] };

type ParsedResponse = {
  headline: string;
  blocks: Block[];
};

function sanitizeRaw(raw: string): string {
  let out = (raw ?? "").trim();
  // Strip wrapping quotes (single/double, smart quotes) added by some AI outputs
  out = out.replace(/^["'“”‘’`]+|["'“”‘’`]+$/g, "").trim();
  // Remove ALL markdown bold/italic markers (**, __, *, _ around words)
  out = out.replace(/\*\*/g, "").replace(/__/g, "");
  // Strip stray single * or _ used as emphasis (keep numeric/identifier underscores safe enough for prose)
  out = out.replace(/(^|\s)[\*_]+(\S)/g, "$1$2").replace(/(\S)[\*_]+(\s|$)/g, "$1$2");
  // Remove brackets that the AI sometimes adds around blocks
  out = out.replace(/[\[\]]/g, "");
  // Drop optional "Frase:" prefix
  out = out.replace(/^\s*Frase\s*:\s*/i, "");
  // Normalize tabs/extra spaces but preserve newlines
  out = out.replace(/[ \t]+/g, " ");
  // Collapse 3+ newlines into 2
  out = out.replace(/\n{3,}/g, "\n\n");
  return out.trim();
}

function extractListItems(block: string): string[] {
  const items: string[] = [];
  // Match "1. xxx", "1) xxx", "1 - xxx" — possibly inline on the same line
  const regex = /(?:^|\n|\s)(\d+)\s*[\.\)\-]\s*([^\n]*?)(?=(?:\s+\d+\s*[\.\)\-])|\n|$)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(block)) !== null) {
    const text = match[2].trim();
    if (text) items.push(text);
  }
  if (items.length > 0) return items;
  // Fallback: split by newlines
  return block
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[\-\*•]\s*/, "").trim())
    .filter(Boolean);
}

function parseApiResponse(raw: string): ParsedResponse | null {
  const cleaned = sanitizeRaw(raw ?? "");
  if (!cleaned) return null;

  // Split by horizontal separators (---) AND by double newlines.
  // Each segment is then classified.
  const segments = cleaned
    .split(/\n\s*-{3,}\s*\n|\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length === 0) return null;

  // Headline = first non-empty line of the first segment.
  const firstSegment = segments[0];
  const firstLine =
    firstSegment
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l.length > 0) ?? "";
  const headline = firstLine;

  // Remaining content from first segment (lines after the headline)
  const firstRest = firstSegment
    .split(/\r?\n/)
    .slice(1)
    .join("\n")
    .trim();

  const remaining = [firstRest, ...segments.slice(1)].filter(Boolean);
  const blocks: Block[] = [];

  // Title detection: a short line ending in ":" (e.g. "Verdade:", "Pilar:")
  // No fixed list — any "Word:" or "Word Word:" up to ~40 chars qualifies.
  const headingRe = /^([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9 \-]{0,38}):\s*(.*)$/;

  for (const seg of remaining) {
    const lines = seg.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) continue;

    let cursor = 0;
    while (cursor < lines.length) {
      const line = lines[cursor];
      const headingMatch = headingRe.exec(line);

      // Heading-like line (short, ends with ":" or "Title: rest")
      if (headingMatch && headingMatch[1].length <= 40) {
        const title = headingMatch[1].trim();
        const inlineRest = headingMatch[2].trim();
        blocks.push({ kind: "heading", text: title });

        // Collect lines until next heading
        const bodyLines: string[] = [];
        if (inlineRest) bodyLines.push(inlineRest);
        cursor += 1;
        while (cursor < lines.length) {
          const next = lines[cursor];
          const nextHeading = headingRe.exec(next);
          if (nextHeading && nextHeading[1].length <= 40) break;
          bodyLines.push(next);
          cursor += 1;
        }
        appendBodyBlocks(bodyLines.join("\n"), blocks);
        continue;
      }

      // No heading — accumulate the rest of this segment as a body
      const rest = lines.slice(cursor).join("\n");
      appendBodyBlocks(rest, blocks);
      cursor = lines.length;
    }
  }

  if (!headline && blocks.length === 0) return null;
  return { headline, blocks };
}

function appendBodyBlocks(body: string, blocks: Block[]): void {
  const trimmed = body.trim();
  if (!trimmed) return;

  // Detect a numbered list (each item on its own line OR inline 1. ... 2. ...)
  const hasNumbered = /(?:^|\n)\s*\d+\s*[\.\)\-]\s+/.test(trimmed);
  if (hasNumbered) {
    // Split anything before the first number as a paragraph
    const firstNumIdx = trimmed.search(/(?:^|\n)\s*\d+\s*[\.\)\-]\s+/);
    const before = trimmed.slice(0, firstNumIdx).trim();
    const listPart = trimmed.slice(firstNumIdx).trim();
    if (before) blocks.push({ kind: "paragraph", text: before });
    const items = extractListItems(listPart);
    if (items.length > 0) {
      blocks.push({ kind: "list", items });
      return;
    }
  }

  // Otherwise treat as paragraph(s) — preserve internal single newlines as spaces
  const paragraph = trimmed.replace(/\s*\n\s*/g, " ").trim();
  if (paragraph) blocks.push({ kind: "paragraph", text: paragraph });
}

function FormattedApiResponse({ text }: { text: string }) {
  const parsed = parseApiResponse(text);

  if (!parsed) {
    const cleanFallback = sanitizeRaw(text ?? "");
    return (
      <div className="mt-2 rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-[15px] leading-relaxed whitespace-pre-wrap text-foreground/90 sm:p-6">
        {cleanFallback || "Erro ao carregar resposta"}
      </div>
    );
  }

  const { headline, blocks } = parsed;

  return (
    <div className="mt-2 space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7">
      {headline && (
        <h3 className="font-display text-2xl font-semibold leading-tight tracking-tight text-gradient sm:text-3xl">
          {headline}
        </h3>
      )}

      {blocks.map((block, i) => {
        if (block.kind === "heading") {
          return (
            <div
              key={`h-${i}`}
              className="pt-1 font-display text-lg font-bold tracking-tight text-primary sm:text-xl"
            >
              {block.text}
            </div>
          );
        }
        if (block.kind === "paragraph") {
          return (
            <p
              key={`p-${i}`}
              className="text-[15px] leading-relaxed text-foreground/90"
            >
              {block.text}
            </p>
          );
        }
        return (
          <ol key={`l-${i}`} className="space-y-3 pt-1">
            {block.items.map((item, idx) => (
              <li
                key={`l-${i}-${idx}`}
                className="flex items-start gap-3 text-[15px] leading-relaxed text-foreground/90"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 font-display text-xs font-semibold text-primary">
                  {idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        );
      })}
    </div>
  );
}

function FinalView({
  onClose,
  insight,
}: {
  onClose: () => void;
  insight: EngineResult | null;
}) {
  const [authLoading, setAuthLoading] = useState(false);
  const [chosenMentor, setChosenMentor] = useState<MentorLabel | null>(null);

  const fallbackMentor =
    (getStoredPrimaryMentor() ?? "Mentalidade e Crescimento") as MentorLabel;
  const perfilDominante = insight?.perfilDominante ?? "Voz que Cala";
  const leitura =
    insight?.leituraComportamental ??
    "Suas respostas revelam padrões que merecem atenção e direção real.";
  const mentores: MentorLabel[] =
    insight?.mentores && insight.mentores.length > 0
      ? insight.mentores
      : [fallbackMentor];
  const afinidades = insight?.afinidades ?? [];

  const goToAuth = () => {
    if (authLoading || !chosenMentor) return;
    setAuthLoading(true);
    setPrimaryMentor(chosenMentor);
    // Update stored insight with the user's chosen mentor so the
    // post-auth /app handler persists the correct selection.
    if (insight) {
      saveStoredInsight({
        perfilDominante: insight.perfilDominante,
        perfilSecundario: insight.perfilSecundario,
        afinidades: insight.afinidades,
        mentores: insight.mentores,
        mentorPrincipal: insight.mentorPrincipal,
        scores: insight.scores,
        chosenMentor,
      });
    }
    void (async () => {
      const completed = await markOnboardingCompleted(null, insight, chosenMentor);
      if (typeof window !== "undefined") {
        window.location.href = completed ? "/app" : "/auth";
      }
    })();
  };

  return (
    <div className="animate-fade-up">
      <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
        <Sparkles className="h-3 w-3" />
        Leitura comportamental
      </div>
      <h3 className="mt-4 font-display text-3xl font-semibold leading-[1.1] tracking-tight text-gradient sm:text-4xl">
        Perfil dominante
      </h3>
      <p className="mt-3 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {perfilDominante}
      </p>

      <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          O que isso revela
        </div>
        <p className="mt-2 text-[15px] leading-relaxed text-foreground/90">
          {leitura}
        </p>
        {insight?.perfilSecundario && (
          <p className="mt-3 text-sm text-muted-foreground">
            Perfil secundário:{" "}
            <span className="text-foreground/80">{insight.perfilSecundario}</span>
          </p>
        )}
        {afinidades.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {afinidades.map((a) => (
              <span
                key={a}
                className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] uppercase tracking-wider text-primary"
              >
                {a}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 rounded-2xl border border-primary/30 bg-primary/[0.06] p-5">
        <div className="text-[11px] uppercase tracking-[0.18em] text-primary/80">
          Escolha um mentor para iniciar sua jornada
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Selecionamos os 3 mais compatíveis com sua leitura. Toque em um para começar.
        </p>
        <ul className="mt-3 space-y-2.5">
          {mentores.map((m, i) => {
            const active = chosenMentor === m;
            return (
              <li key={m}>
                <button
                  type="button"
                  onClick={() => setChosenMentor(m)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all",
                    active
                      ? "border-primary/60 bg-primary/15 shadow-[0_0_40px_-12px_oklch(0.72_0.18_265_/_0.8)]"
                      : "border-white/10 bg-background/40 hover:border-white/25 hover:bg-background/60",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-display text-xs font-semibold transition-colors",
                      active
                        ? "bg-primary/30 text-primary"
                        : "bg-primary/15 text-primary",
                    )}
                  >
                    {active ? <Check className="h-3.5 w-3.5" /> : i + 1}
                  </span>
                  <span className="font-display text-base font-medium text-foreground">
                    {getMentorDisplayName(m)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-7">
      <SignupBridge
        authLoading={authLoading}
        onContinue={goToAuth}
        onClose={onClose}
        disabled={!chosenMentor}
        disabledLabel="Escolha um mentor para continuar"
      />
      </div>
    </div>
  );
}

export function openMirrorlySession() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("mirrorly:open"));
  }
}

function SignupBridge({
  authLoading,
  onContinue,
  onClose,
  disabled,
  disabledLabel,
}: {
  authLoading: boolean;
  onContinue: () => void;
  onClose?: () => void;
  disabled?: boolean;
  disabledLabel?: string;
}) {
  return (
    <div className="animate-fade-up">
      <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
        <Sparkles className="h-3 w-3" />
        Sua conta
      </div>
      <h3 className="mt-4 font-display text-3xl font-semibold leading-[1.1] tracking-tight text-gradient sm:text-4xl">
        Você já começou a se enxergar.
        <br />
        Agora é hora de continuar.
      </h3>
      <p className="mt-5 text-[15px] leading-relaxed text-foreground/80">
        Crie sua conta para salvar sua análise e continuar evoluindo com o Mirrorly.
      </p>

      <div className="mt-8 flex flex-col items-stretch gap-3">
        <button
          type="button"
          onClick={onContinue}
          disabled={authLoading || disabled}
          className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-foreground px-6 py-3.5 text-sm font-medium text-background shadow-[0_10px_40px_-10px_oklch(0.72_0.18_265_/_0.6)] transition-all duration-300 hover:shadow-[0_14px_60px_-5px_oklch(0.72_0.18_265_/_0.85)] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:hover:scale-100"
        >
          {authLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Redirecionando…
            </>
          ) : (
            <>
              Iniciar minha avaliação gratuita
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </>
          )}
        </button>
        {disabled && disabledLabel && (
          <p className="text-center text-[11px] text-foreground/50">{disabledLabel}</p>
        )}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-foreground/50 transition hover:text-foreground/80"
          >
            Agora não
          </button>
        )}
      </div>

      <p className="mt-6 text-center text-[11px] text-foreground/40">
        Login seguro — sua análise fica salva na sua conta.
      </p>
    </div>
  );
}
