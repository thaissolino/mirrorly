import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { useInView } from "@/hooks/useInView";
import {
  Crosshair,
  Compass,
  Brain,
  HeartHandshake,
  Shield,
  Rocket,
  Sparkles,
  Cross,
  Target,
  DollarSign,
  Puzzle,
  Briefcase,
  Lightbulb,
  BookOpen,
  HelpCircle,
  ArrowRight,
  Moon,
  FileText,
  LogOut,
  Loader2,
  User,
  History,
  BarChart3,
  EyeOff,
  MessageCircle,
  Lock,
  ChevronDown,
  Pencil,
  KeyRound,
  Check,
  FileBarChart,
  Camera,
  Download,
  Info,
  Crown,
  Trophy,
  Sun,
  Sunrise,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  readMirrorlySession,
  type StoredMirrorlySession,
} from "@/lib/mirrorly-session-storage";
import { readStoredInsight, type StoredInsight } from "@/lib/mirrorly-session-storage";
import {
  readDailyHistory,
  saveDailyAnswer,
  type DailyEntry,
} from "@/lib/mirrorly-daily-storage";
import {
  computeLevel,
  answersToNextLevel,
  levelMessage,
  levelTier,
  getStage,
} from "@/lib/mirrorly-progress";
import {
  resolvePrimaryMentor,
  setPrimaryMentor,
  type MentorLabel,
  MENTOR_LABELS,
  getMentorDisplayName,
} from "@/lib/mirrorly-mentor-storage";
import { saveRespostas } from "@/lib/mirrorly-respostas";
import { generateInsight } from "@/lib/mirrorly-insight";
import { fetchNextQuestion, type HistoricoTurn } from "@/lib/mirrorly-next-question";
import { detectRecurringThemes } from "@/lib/mirrorly-patterns";
import {
  getMentorPersona,
  callMentorWebhook,
} from "@/lib/mirrorly-mentor-registry";
import {
  assessSemanticInput,
  buildSemanticInterruptionResponse,
  countSemanticInterruptionsInHistory,
} from "@/lib/mirrorly-semantic-guard";
import { buildLatestConversationInsight } from "@/lib/mirrorly-personal-insight";
import { loadEspelhoHistory } from "@/lib/mirrorly-history";
import { loadOfficialProgress } from "@/lib/mirrorly-official-progress";
import {
  loadActiveQuestion,
  saveActiveQuestion,
} from "@/lib/mirrorly-active-question";
import { setActiveMentor } from "@/lib/mirrorly-active-question";
import { getMentorIntro } from "@/lib/mirrorly-mentor-intros";
import { Logo } from "@/components/mirrorly/Logo";
import { AnimatedCounter } from "@/components/mirrorly/AnimatedCounter";
import { Reveal } from "@/components/mirrorly/Reveal";
import { SectionDivider } from "@/components/mirrorly/SectionDivider";
import { MentorsDrawer } from "@/components/mirrorly/MentorsDrawer";
import { StageBadge, StageNarrativeCard } from "@/components/mirrorly/StageBadge";
import { RankingsDrawer } from "@/components/mirrorly/RankingsDrawer";
import { HomeProfilesPills } from "@/components/mirrorly/HomeProfilesPills";
import { DailyCooldownBanner } from "@/components/mirrorly/DailyCooldownBanner";
import { ProfilesDrawer } from "@/components/mirrorly/ProfilesDrawer";
import { AppBottomNav, type AppTab } from "@/components/mirrorly/AppBottomNav";
import {
  MirrorlySession,
  openMirrorlySession,
} from "@/components/mirrorly/MirrorlySession";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { z } from "zod";
import {
  submitPremiumLead,
  PREMIUM_LEAD_SUCCESS_MESSAGE,
  PREMIUM_LEAD_ERROR_MESSAGE,
} from "@/lib/mirrorly-leads";
import { fbqLead } from "@/lib/meta-pixel";
import { CheckCircle2, Flame } from "lucide-react";
import { toShortDisplayName } from "@/lib/mirrorly-name";
import { getProfileEntry } from "@/lib/mirrorly-profile-catalog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "Mirrorly — Sua jornada de evolução" },
      {
        name: "description",
        content:
          "Um diálogo diário com a IA do Mirrorly. Sua pergunta, sua resposta, sua evolução.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AppPage,
});

type Mentor = { icon: LucideIcon; label: MentorLabel; short: string; compact: string; mobileLabel: string };

// `compact` = label premium minimalista para mobile (1 palavra forte).
// `short` = nome premium completo, usado em sm+ e tooltips.
const MENTORS: Mentor[] = [
  { icon: Brain, label: "Mentalidade e Crescimento", short: "Mentalidade", compact: "Mentalidade", mobileLabel: "Mentalidade" },
  { icon: DollarSign, label: "Finanças e Investimentos", short: "Finanças e Investimentos", compact: "Finanças", mobileLabel: "Finanças\u00a0e\nInvestimentos" },
  { icon: Target, label: "Foco e Disciplina", short: "Foco e Disciplina", compact: "Foco", mobileLabel: "Foco\u00a0e\nDisciplina" },
  { icon: Compass, label: "Clareza e Direção", short: "Clareza e Direção", compact: "Clareza", mobileLabel: "Clareza\u00a0e\nDireção" },
  { icon: Puzzle, label: "Autossabotagem", short: "Autossabotagem", compact: "Comportamento", mobileLabel: "Autossabotagem" },
  { icon: HeartHandshake, label: "Vida Social", short: "Vida Social", compact: "Relações", mobileLabel: "Vida Social" },
  { icon: Shield, label: "Ansiedade e Controle Mental", short: "Ansiedade e Controle Mental", compact: "Ansiedade", mobileLabel: "Ansiedade\u00a0e\nControle\u00a0Mental" },
  { icon: Rocket, label: "Carreira e Negócios", short: "Carreira e Negócios", compact: "Carreira", mobileLabel: "Carreira\u00a0e\nNegócios" },
  { icon: Briefcase, label: "Gestão e Liderança", short: "Gestão e Liderança", compact: "Liderança", mobileLabel: "Gestão\u00a0e\nLiderança" },
  { icon: Lightbulb, label: "Inteligência Emocional", short: "Inteligência Emocional", compact: "Emocional", mobileLabel: "Inteligência\nEmocional" },
  { icon: BookOpen, label: "Fé, Propósito e Direção Espiritual", short: "Fé", compact: "Fé", mobileLabel: "Fé" },
  { icon: Cross, label: "Empreendedorismo Cristão", short: "Empreend. Cristão", compact: "Cristão", mobileLabel: "Empreend.\nCristão" },
];

/**
 * Os 8 perfis oficiais do Mirrorly Insight Engine™. Qualquer outro valor
 * (Estratégico, Visionário, Resiliente, etc.) é legado e deve ser ignorado.
 */
const VALID_PROFILES: ReadonlySet<string> = new Set([
  "Preparador Eterno",
  "Pensador em Loop",
  "Espelho Externo",
  "Motor Acelerado",
  "Arquiteto do Controle",
  "Voz que Cala",
  "Vulcão Interno",
  "Potencial Represado",
]);

function resolveProfileLabel(
  storedInsight: StoredInsight | null,
  dbProfile: string | null,
): string {
  const local = storedInsight?.perfilDominante;
  if (local && VALID_PROFILES.has(local)) return local;
  if (dbProfile && VALID_PROFILES.has(dbProfile)) return dbProfile;
  return "—";
}

const FIRST_QUESTION_FALLBACK =
  "O que você vai fazer hoje sabendo que você precisa fazer mais por você?";
const N8N_WEBHOOK = "/api/public/ai-proxy";

// Ensures the authenticated user has matching rows in `users` and `progresso`.
// Safe to call multiple times — upsert keeps name/avatar in sync after edits.
async function ensureUserRecords(
  session: Session,
  onboarding?: { mentor: string; perfil: string } | null,
): Promise<{
  completed: boolean;
  mentor: string | null;
  perfil: string | null;
  nome: string | null;
  foto_url: string | null;
} | null> {
  try {
    const u = session.user;
    const fullName =
      (u.user_metadata?.full_name as string | undefined) ??
      (u.user_metadata?.name as string | undefined) ??
      (u.email ? u.email.split("@")[0] : null);
    const avatarUrl = (u.user_metadata?.avatar_url as string | undefined) ?? null;

    // CRITICAL: read existing record FIRST. The mentor/perfil/onboarding
    // flag — AND the visible profile fields (nome, foto_url) — in Supabase
    // are the source of truth. Never overwrite them from auth metadata or
    // local state once the user has edited them in-app.
    const { data: existing, error: existingErr } = await supabase
      .from("users")
      .select("mentor, perfil, onboarding_completo, nome, foto_url")
      .eq("id", u.id)
      .maybeSingle();
    if (existingErr) {
      console.warn("[mirrorly] ensureUserRecords pre-read failed", existingErr);
    }

    const userRow: {
      id: string;
      email: string | null;
      nome?: string | null;
      foto_url?: string | null;
      onboarding_completo?: boolean;
      mentor?: string;
      perfil?: string;
    } = {
      id: u.id,
      email: u.email ?? null,
    };

    // Only seed nome/foto_url from auth metadata when the DB row has no
    // value yet (first login). After the user edits these in-app, the DB
    // is the source of truth — auth metadata may be stale (Google profile,
    // old name) and must never overwrite the edited values.
    const existingNome = existing?.nome?.trim() || null;
    const existingFoto = existing?.foto_url?.trim() || null;
    if (!existingNome && fullName) {
      userRow.nome = fullName;
    }
    if (!existingFoto && avatarUrl) {
      userRow.foto_url = avatarUrl;
    }

    // Only set mentor/perfil/onboarding flag when they are NOT already
    // persisted. This prevents resets when the user clears localStorage,
    // logs out, or returns from another device — the DB always wins.
    const hasPersistedMentor = Boolean(existing?.mentor);
    const alreadyCompleted = existing?.onboarding_completo === true;

    // Só consideramos onboarding concluído quando recebemos um perfil
    // canônico (Mirrorly Insight Engine™). Qualquer perfil legado
    // ("Resiliente", "Visionário", "—" etc.) força refazer o onboarding
    // novo — protege contra escrever valores antigos via cache local
    // ou disparar o trigger de validação no banco.
    const incomingPerfilValido =
      onboarding?.perfil && VALID_PROFILES.has(onboarding.perfil)
        ? onboarding.perfil
        : null;

    if (!alreadyCompleted && incomingPerfilValido) {
      userRow.onboarding_completo = true;
    }
    if (!hasPersistedMentor && onboarding?.mentor && incomingPerfilValido) {
      userRow.mentor = onboarding.mentor;
      userRow.perfil = incomingPerfilValido;
    }

    // FAST PATH: when nothing meaningful changes (no new onboarding flag,
    // no new mentor, name/avatar unchanged), skip the upsert + re-read
    // entirely. Saves 2 round-trips on every page load for returning users.
    const willTouchOnboarding = userRow.onboarding_completo === true;
    const willSetMentor = Boolean(userRow.mentor);
    const willSeedNome = userRow.nome !== undefined;
    const willSeedFoto = userRow.foto_url !== undefined;
    const nothingToWrite =
      existing &&
      !willTouchOnboarding &&
      !willSetMentor &&
      !willSeedNome &&
      !willSeedFoto;

    if (nothingToWrite) {
      return {
        completed: Boolean(existing?.onboarding_completo),
        mentor: existing?.mentor ?? null,
        perfil: existing?.perfil ?? null,
        nome: existingNome,
        foto_url: existingFoto,
      };
    }

    // Fire writes in parallel. We don't need to re-read after upsert —
    // we already know the merged canonical state locally.
    await Promise.all([
      supabase.from("users").upsert(userRow, { onConflict: "id" }),
      supabase
        .from("progresso")
        .upsert(
          { user_id: u.id, updated_at: new Date().toISOString() },
          { onConflict: "user_id" },
        ),
    ]);

    return {
      completed: alreadyCompleted || willTouchOnboarding,
      mentor: existing?.mentor ?? userRow.mentor ?? null,
      perfil: existing?.perfil ?? userRow.perfil ?? null,
      nome: existingNome ?? userRow.nome ?? null,
      foto_url: existingFoto ?? userRow.foto_url ?? null,
    };
  } catch (err) {
    console.warn("[mirrorly] ensureUserRecords failed", err);
    return null;
  }
}

type ChatMessage = {
  /**
   * "mensagem" é a nova bolha unificada do mentor — substitui o par
   * insight + question em conversas novas. As bolhas legadas continuam
   * sendo reidratadas como "question" / "insight" para preservar o
   * histórico antigo.
   */
  role: "user" | "ai" | "insight" | "question" | "mensagem";
  text: string;
  ts?: string; // ISO timestamp
};

/**
 * Formata o horário de uma mensagem do chat de forma minimalista (estilo
 * iMessage/WhatsApp): "HH:mm" se for hoje, "dd/MM HH:mm" caso contrário.
 */
function formatChatTime(ts?: string): string {
  if (!ts) return "";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  if (sameDay) return `${hh}:${mm}`;
  const dd = String(d.getDate()).padStart(2, "0");
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mo} ${hh}:${mm}`;
}

/**
 * Extrai o primeiro nome do usuário a partir da sessão Supabase. Usado para
 * humanizar a presença dos mentores (camadas 14/15 do calibration global).
 */
function deriveFirstName(session: { user?: { user_metadata?: Record<string, unknown>; email?: string | null } } | null | undefined): string | null {
  if (!session?.user) return null;
  const meta = session.user.user_metadata ?? {};
  const raw =
    (meta.full_name as string | undefined) ??
    (meta.name as string | undefined) ??
    (meta.first_name as string | undefined) ??
    null;
  if (raw && raw.trim()) {
    const first = raw.trim().split(/\s+/)[0];
    if (first && first.length > 1) return first;
  }
  const email = session.user.email ?? "";
  if (email.includes("@")) {
    const local = email.split("@")[0];
    const cleaned = local.replace(/[._-]+/g, " ").trim().split(/\s+/)[0];
    if (cleaned && cleaned.length > 1) {
      return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
    }
  }
  return null;
}

function buildInsightFallback(args: {
  answer: string;
  mentor: MentorLabel;
  firstName?: string | null;
}): string {
  const nome = args.firstName?.trim().split(/\s+/)[0];
  const abertura = nome ? `${nome}, ` : "";
  const trecho = args.answer.trim().slice(0, 120);
  return `${abertura}o que você acabou de dizer — "${trecho}${args.answer.length > 120 ? "…" : ""}" — mostra um padrão que o mentor de ${args.mentor} precisa confrontar com você agora.`;
}

/**
 * Nome narrativo do estágio exibido no header premium.
 * Mantém a lógica oficial de getStage() e apenas customiza o rótulo
 * para o tom estratégico aprovado (ex: "Despertar" → "Despertando").
 */
function getStageDisplayName(level: number): string {
  const stage = getStage(level);
  const map: Record<string, string> = {
    despertar: "Despertando",
    ruptura: "Ruptura",
    reconstrucao: "Reconstrução",
    expansao: "Expansão",
    ascensao: "Ascensão",
    identidade: "Identidade",
    elite: "Elite",
    maestria: "Maestria",
  };
  return map[stage.key] ?? stage.name;
}

function buildQuestionFallback(args: { answer: string; mentor: MentorLabel }): string {
  const answer = args.answer.trim();
  const lower = answer.toLowerCase();

  if (/repet|de novo|igual|mesma pergunta|mesma coisa/.test(lower)) {
    return "Sem repetir a pergunta anterior: o que, exatamente, na minha leitura te pareceu cego, genérico ou fora do que você acabou de responder?";
  }

  if (/n[ãa]o entendi|o que\?*|como assim|explica/.test(lower)) {
    return "Qual parte da minha leitura ficou imprecisa para você: o fato que eu li, a conclusão que tirei, ou a direção que eu propus?";
  }

  return `Saindo do mesmo eixo: qual fato concreto da sua realidade de hoje muda completamente a leitura do que você acabou de dizer?`;
}

function isSameQuestion(a: string | null, b: string | null): boolean {
  if (!a || !b) return false;
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
  return norm(a) === norm(b);
}

async function persistInsight(text: string, mentor: string | null): Promise<void> {
  try {
    const { data: sess } = await supabase.auth.getSession();
    const session = sess.session;
    if (!session) return;
    await supabase.from("insights").insert({
      user_id: session.user.id,
      texto: text,
      mentor: mentor ?? null,
    });
  } catch (err) {
    console.warn("[mirrorly] persistInsight failed", err);
  }
}

function summarizeConversationMemory(
  stored: StoredMirrorlySession | null,
  turns: HistoricoTurn[],
): string {
  if (turns.length === 0) {
    return "Continue de onde parou — cada resposta refina seu espelho.";
  }
  const last = turns[turns.length - 1];
  const trecho = (last.resposta ?? "").trim().slice(0, 90);
  return `Você vem trabalhando${trecho ? `: "${trecho}${(last.resposta ?? "").length > 90 ? "…" : ""}"` : " sua próxima camada"}.`;
}

type AppAccessState = {
  status: "loading" | "unauthenticated" | "needs-onboarding" | "ready";
  resolvedUserId: string | null;
};

function useAuthReady() {
  const [session, setSession] = useState<Session | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;
    let restored = false;

    const markReady = (nextSession: Session | null) => {
      if (!active) return;
      setSession(nextSession);
      if (!restored) {
        restored = true;
        setIsReady(true);
      }
    };

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.warn("[mirrorly] auth bootstrap failed", error);
      }
      markReady(data.session ?? null);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  return { session, isReady };
}

/**
 * OrbitalHalo
 * Wrapper que dispara, ao entrar no viewport, uma rotação suave de 360°
 * + zoom-in sutil — efeito "ecossistema vivo" estilo Apple/Tesla.
 * Respeita prefers-reduced-motion.
 */
function OrbitalHalo({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  // Retriggerable observer: a cada vez que o halo entra no viewport,
  // re-executamos a animação remontando via `key`. Ao sair, resetamos
  // o flag para permitir nova execução no próximo retorno.
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [runId, setRunId] = useState(0);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          setRunId((n) => n + 1);
        } else {
          setInView(false);
        }
      },
      { threshold: 0.35, rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      data-orbital-active={inView ? "true" : "false"}
      className={(className ?? "") + " orbital-halo"}
    >
      {/* Remount on each re-entry to restart CSS keyframes */}
      <div key={runId} className="contents">
        {children}
      </div>
    </div>
  );
}

/**
 * Card premium expansível para o "Insight baseado em você".
 * - Clamp visual de 14rem com fade
 * - "Ler completo" só aparece se o texto realmente excede a altura
 * - Atalho "Responder agora" faz scroll suave até o composer
 */
function InsightCard({
  text,
  onRespond,
}: {
  text: string;
  onRespond: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setExpanded(false);
    const el = bodyRef.current;
    if (!el) return;
    // Mede após paint
    const id = requestAnimationFrame(() => {
      setOverflows(el.scrollHeight - 4 > el.clientHeight);
    });
    return () => cancelAnimationFrame(id);
  }, [text]);

  const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <div className="relative mx-auto mt-6 max-w-xl">
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-white/[0.04] via-white/[0.015] to-white/[0.01] p-6 shadow-[0_30px_80px_-50px_oklch(0.72_0.18_265_/_0.45),inset_0_1px_0_0_oklch(1_0_0_/_0.04)] sm:p-9">
        {/* Aspas decorativas */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-2 select-none font-display text-6xl leading-none text-primary/20 sm:left-6 sm:top-3 sm:text-7xl"
        >
          ❝
        </span>

        {/* Corpo com clamp animado */}
        <div
          ref={bodyRef}
          key={text}
          className="relative animate-fade-in overflow-hidden pl-6 pr-1 pt-3 transition-[max-height] duration-500 ease-out sm:pl-10"
          style={{ maxHeight: expanded ? "200rem" : "14rem" }}
        >
          <div className="space-y-3 font-display text-[15px] font-light italic leading-[1.7] tracking-[-0.005em] text-foreground/90 sm:text-[17px] sm:leading-[1.75]">
            {paragraphs.length > 0 ? (
              paragraphs.map((para, idx) => <p key={idx}>{para}</p>)
            ) : (
              <p>{text}</p>
            )}
          </div>

          {/* Fade no rodapé enquanto colapsado e há overflow */}
          {!expanded && overflows && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
              style={{
                background:
                  "linear-gradient(to bottom, transparent, oklch(0.13 0.012 270) 85%)",
              }}
            />
          )}
        </div>

        {/* Toggle ler completo */}
        {overflows && (
          <div className="relative mt-2 flex justify-center">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.18em] text-foreground/70 transition hover:border-primary/40 hover:bg-primary/[0.08] hover:text-foreground"
            >
              {expanded ? "Recolher" : "Ler completo"}
              <ChevronDown
                className={`h-3 w-3 transition-transform duration-300 ${
                  expanded ? "rotate-180" : "rotate-0"
                }`}
              />
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="relative mt-6 flex items-center justify-between gap-3 border-t border-white/[0.05] pt-3">
          <span className="text-[10px] font-medium uppercase tracking-[0.20em] text-foreground/40">
            Atualizado a cada nova verdade
          </span>
          <button
            type="button"
            onClick={onRespond}
            className="group inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary/90 transition hover:text-primary"
          >
            Responder agora
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Sistema de prestígio visual — derivado em tempo real, sem persistência.
 * Conquistas derivadas em tempo real de `totalAnswers` (verdades encaradas),
 * `level` e `streakDays`. Sistema contínuo e expansível: a cada 100 verdades,
 * a cada faixa de nível, novas conquistas aparecem, criando sensação de
 * progressão infinita.
 */
type PrestigeMilestone = {
  key: string;
  label: string;
  achieved: boolean;
  Icon: LucideIcon;
  hint: string;
};

function buildPrestigeMilestones(
  totalAnswers: number,
  level: number,
  streakDays: number = 0,
): PrestigeMilestone[] {
  // Conquistas oficiais — sistema premium, escalável e centrado em
  // progresso real. Marcos por verdades + estágios de consciência +
  // marcos maiores progressivos (a cada 1000 após o primeiro).
  const truthMilestones: Array<{ n: number; label: string; hint: string; Icon: LucideIcon }> = [
    { n: 50, label: "50 verdades", hint: "Profundidade inicial.", Icon: Target },
    { n: 100, label: "100 verdades", hint: "Outro patamar de consciência.", Icon: Trophy },
    { n: 200, label: "200 verdades", hint: "Disciplina visível.", Icon: Trophy },
    { n: 300, label: "300 verdades", hint: "Persistência rara.", Icon: Trophy },
    { n: 500, label: "500 verdades", hint: "Profundidade incomum.", Icon: Trophy },
    { n: 1000, label: "1.000 verdades", hint: "Maestria sustentada.", Icon: Crown },
  ];

  const stageMilestones: Array<{ lvl: number; label: string; hint: string; Icon: LucideIcon }> = [
    { lvl: 21, label: "Estágio Ruptura", hint: "Você quebrou o automático.", Icon: Sparkles },
    { lvl: 41, label: "Estágio Reconstrução", hint: "Nova fundação ativada.", Icon: Compass },
    { lvl: 61, label: "Estágio Expansão", hint: "Sua consciência molda direção.", Icon: Rocket },
    { lvl: 81, label: "Estágio Ascensão", hint: "Acima da média comum.", Icon: Rocket },
    { lvl: 91, label: "Estágio Identidade", hint: "Identidade soberana.", Icon: Brain },
    { lvl: 96, label: "Estágio Elite", hint: "Plano que pouquíssimos sustentam.", Icon: Crown },
    { lvl: 99, label: "Maestria absoluta", hint: "Espelho pleno desbloqueado.", Icon: Sparkles },
  ];

  // Cada conquista recebe um "threshold" — total de verdades reais
  // necessário para alcançá-la. Para estágios, derivamos a partir
  // da curva oficial (computeLevel), garantindo ordem cronológica
  // matemática real entre marcos de verdades e estágios.
  type Built = PrestigeMilestone & { threshold: number };

  const truthBuilt: Built[] = truthMilestones.map((m) => ({
    key: `truths-${m.n}`,
    label: m.label,
    hint: m.hint,
    Icon: m.Icon,
    achieved: totalAnswers >= m.n,
    threshold: m.n,
  }));

  const stageBuilt: Built[] = stageMilestones.map((m) => ({
    key: `stage-${m.lvl}`,
    label: m.label,
    hint: m.hint,
    Icon: m.Icon,
    achieved: level >= m.lvl,
    threshold: answersForLevel(m.lvl),
  }));

  const all: Built[] = [...truthBuilt, ...stageBuilt];

  // Marcos lendários infinitos a cada 1.000 após 1.000.
  const major = Math.floor(totalAnswers / 1000);
  for (let i = 2; i <= Math.max(2, major + 1); i++) {
    const n = i * 1000;
    all.push({
      key: `truths-${n}`,
      label: `${i}.000 verdades`,
      hint: "Marco lendário.",
      Icon: Crown,
      achieved: totalAnswers >= n,
      threshold: n,
    });
    if (i > major + 1) break;
  }

  // Ordem cronológica matemática: pelo total de verdades necessário.
  all.sort((a, b) => a.threshold - b.threshold);

  return all.map(({ threshold: _t, ...rest }) => rest);
}

/**
 * Inverte compute_consciousness_level: retorna o total mínimo de
 * respostas reais necessárias para atingir um determinado nível,
 * usando a curva oficial TIERS.
 */
function answersForLevel(targetLevel: number): number {
  const TIERS: Array<[number, number]> = [
    [20, 1], [40, 2], [60, 3], [80, 5], [90, 7], [95, 10], [98, 15], [100, 12],
  ];
  let prevUpTo = 0;
  let answers = 0;
  const target = Math.max(1, Math.min(100, targetLevel));
  for (const [upTo, perLevel] of TIERS) {
    if (target <= upTo) {
      answers += (target - prevUpTo) * perLevel;
      return answers;
    }
    answers += (upTo - prevUpTo) * perLevel;
    prevUpTo = upTo;
  }
  return answers;
}

function PrestigeStrip({
  totalAnswers,
  level,
  streakDays = 0,
}: {
  totalAnswers: number;
  level: number;
  streakDays?: number;
}) {
  const milestones = buildPrestigeMilestones(totalAnswers, level, streakDays);
  const achieved = milestones.filter((m) => m.achieved);
  const locked = milestones.filter((m) => !m.achieved);
  const next = locked[0];
  // Ordem cronológica matemática real (ver buildPrestigeMilestones):
  // marcos de verdades e estágios intercalados pelo total de respostas
  // necessário, refletindo a progressão evolutiva oficial.
  const ordered = milestones;

  return (
    <div className="mt-5 w-full">
      <div className="mb-2 flex items-center justify-between gap-3 px-1">
        <span className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-foreground/45">
          Conquistas · {achieved.length}
        </span>
        {next && (
          <span className="text-[10px] text-foreground/40">
            Próximo: <span className="text-foreground/70">{next.label}</span>
          </span>
        )}
      </div>
      <div
        className="flex w-full snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {ordered.map((m) => {
          const { Icon } = m;
          if (m.achieved) {
            return (
              <Tooltip key={m.key} delayDuration={150}>
                <TooltipTrigger asChild>
                  <span
                    className="prestige-badge group relative inline-flex shrink-0 snap-start items-center gap-1.5 overflow-hidden rounded-full border border-primary/35 bg-gradient-to-r from-primary/[0.18] via-primary/[0.10] to-primary/[0.18] px-3 py-1 text-[10.5px] font-semibold tracking-[0.06em] text-foreground shadow-[0_6px_18px_-10px_oklch(0.72_0.18_265_/_0.6)]"
                  >
                    <Icon className="h-3 w-3 text-primary" />
                    <span className="relative">{m.label}</span>
                  </span>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-[11px]">
                  {m.hint}
                </TooltipContent>
              </Tooltip>
            );
          }
          return (
            <Tooltip key={m.key} delayDuration={150}>
              <TooltipTrigger asChild>
                <span className="inline-flex shrink-0 snap-start items-center gap-1.5 rounded-full border border-white/[0.06] bg-white/[0.025] px-3 py-1 text-[10.5px] font-medium tracking-[0.06em] text-foreground/35">
                  <Lock className="h-2.5 w-2.5 text-foreground/30" />
                  {m.label}
                </span>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-[11px]">
                Bloqueado · {m.hint}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
}

function AppPage() {
  const navigate = useNavigate();
  const { session, isReady: authReady } = useAuthReady();
  const [bootstrapReady, setBootstrapReady] = useState(false);
  const [appAccess, setAppAccess] = useState<AppAccessState>({
    status: "loading",
    resolvedUserId: null,
  });
  const [stored, setStored] = useState<StoredMirrorlySession | null>(null);
  const [storedInsightState, setStoredInsightState] =
    useState<StoredInsight | null>(null);
  const [dbProfile, setDbProfile] = useState<string | null>(null);
  const [dbProfileSecondary, setDbProfileSecondary] = useState<string | null>(null);
  // Espelho local do que está em public.users (fonte da verdade visual).
  // Garante que após relogin/refresh o nome e a foto editados pelo usuário
  // persistam — sem serem sobrescritos pela auth metadata antiga (Google/etc.).
  const [dbNome, setDbNome] = useState<string | null>(null);
  const [dbFoto, setDbFoto] = useState<string | null>(null);
  const [primaryMentor, setPrimaryMentorState] = useState<MentorLabel>(
    "Mentalidade e Crescimento",
  );
  const [shadowMode, setShadowMode] = useState(false);

  const [dailyAnswer, setDailyAnswer] = useState("");
  const [sendingDaily, setSendingDaily] = useState(false);
  const [dailyError, setDailyError] = useState<string | null>(null);
  const [history, setHistory] = useState<DailyEntry[]>([]);
  const [chatLog, setChatLog] = useState<ChatMessage[]>([]);
  const [revealedText, setRevealedText] = useState("");
  const [pendingAi, setPendingAi] = useState<string | null>(null);

  // Contagem oficial de respostas (fase=4) do usuário. Fonte estável usada
  // para calcular o nível de consciência. Inicializa com o tamanho do
  // histórico local para um primeiro paint coerente, depois é sincronizada
  // (apenas para cima) com o Supabase na hidratação, e incrementada
  // localmente a cada nova resposta enviada. Nunca decresce.
  const [answerCount, setAnswerCount] = useState<number>(0);

  // Ciclo contínuo (Espelho) — a pergunta atual vive como última bolha "question" no chatLog
  const [loadingNextQuestion, setLoadingNextQuestion] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const historyRef = useRef<HistoricoTurn[]>([]);
  const totalRespostasRef = useRef(0);
  const [conversationTurns, setConversationTurns] = useState<HistoricoTurn[]>([]);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [premiumOpen, setPremiumOpen] = useState(false);
  // Histórico recolhível DENTRO do chat (separado do drawer global
  // `historyOpen`). Começa SEMPRE recolhido — o usuário cai direto no
  // confronto ativo atual.
  const [chatHistoryOpen, setChatHistoryOpen] = useState(false);
  const [evolutionOpen, setEvolutionOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [rankingsOpen, setRankingsOpen] = useState(false);
  const [showPhases, setShowPhases] = useState(false);
  const [mentorsOpen, setMentorsOpen] = useState(false);
  const [profilesOpen, setProfilesOpen] = useState(false);
  const [stageInfoOpen, setStageInfoOpen] = useState(false);

  // Posição real do usuário no ranking global (calculada via leaderboard).
  const [globalRank, setGlobalRank] = useState<number | null>(null);

  // Aba ativa do app (navegação inferior estilo nativo).
  // O conteúdo de cada aba é renderizado condicionalmente sem
  // desmontar a página — chat, hidratação e estado permanecem vivos.
  const [activeTab, setActiveTab] = useState<AppTab>("inicio");

  // Ranking e Evolução reutilizam os drawers existentes (toda lógica
  // já pronta). Ao ativar essas abas, abrimos o drawer correspondente;
  // ao fechar, voltamos para "Início" para manter coerência da nav.
  useEffect(() => {
    if (activeTab === "ranking") setRankingsOpen(true);
    else if (activeTab === "evolucao") setEvolutionOpen(true);
  }, [activeTab]);

  useEffect(() => {
    if (!rankingsOpen && activeTab === "ranking") setActiveTab("inicio");
  }, [rankingsOpen, activeTab]);

  useEffect(() => {
    if (!evolutionOpen && activeTab === "evolucao") setActiveTab("inicio");
  }, [evolutionOpen, activeTab]);

  // Founder Recognition Protocol — estado puramente cosmético/narrativo.
  // A verificação real (email autorizado + frase) acontece no backend.
  const [isFounder, setIsFounder] = useState(false);
  const founderCheckRef = useRef<string | null>(null);

  // Plano do usuário (free | premium). Premium libera limite de mensagens
  // sem cooldown, troca livre de mentor e exibe badge premium.
  const [userPlan, setUserPlan] = useState<"free" | "premium">("free");

  // Mentor lock dialog
  const [lockedMentor, setLockedMentor] = useState<MentorLabel | null>(null);

  // Profile editing
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [editingPassword, setEditingPassword] = useState(false);
  const [passwordDraft, setPasswordDraft] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  // Public username (handle exibido nos rankings, sobrescreve nome real
  // quando preenchido — independente do modo anônimo).
  const [editingUsername, setEditingUsername] = useState(false);
  const [usernameDraft, setUsernameDraft] = useState("");
  const [savedUsername, setSavedUsername] = useState<string | null>(null);
  const [savingUsername, setSavingUsername] = useState(false);

  // Avatar upload
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarOverride, setAvatarOverride] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const lastLevelRef = useRef<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const initialChatScrollDoneRef = useRef(false);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);

  // Microinterações premium
  const [levelUpFlash, setLevelUpFlash] = useState(false);
  const [pulseUserMsgIdx, setPulseUserMsgIdx] = useState<number | null>(null);

  // Pulse na última verdade enviada — dispara só ao crescer chatLog terminando em user
  const prevChatLenRef = useRef(0);
  useEffect(() => {
    const prev = prevChatLenRef.current;
    if (chatLog.length > prev) {
      const last = chatLog[chatLog.length - 1];
      if (last && last.role === "user") {
        const idx = chatLog.length - 1;
        setPulseUserMsgIdx(idx);
        const t = window.setTimeout(() => setPulseUserMsgIdx((v) => (v === idx ? null : v)), 1700);
        prevChatLenRef.current = chatLog.length;
        return () => window.clearTimeout(t);
      }
    }
    prevChatLenRef.current = chatLog.length;
  }, [chatLog]);

  useEffect(() => {
    const s = readMirrorlySession();
    setStored(s);
    setStoredInsightState(readStoredInsight());
    const localHist = readDailyHistory();
    const sortedLocal = [...localHist].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
    setHistory(sortedLocal);
    setAnswerCount(localHist.length);
    const p = resolvePrimaryMentor(s);
    setPrimaryMentorState(p);
    setBootstrapReady(true);
  }, []);

  const onboarding = useMemo(
    () =>
      stored
        ? {
            mentor: primaryMentor,
              perfil: resolveProfileLabel(storedInsightState, dbProfile),
          }
        : null,
      [stored, primaryMentor, storedInsightState, dbProfile],
  );

  useEffect(() => {
    if (!bootstrapReady || !authReady) return;

    let active = true;
    const currentUserId = session?.user.id ?? null;

    setAppAccess({
      status: "loading",
      resolvedUserId: currentUserId,
    });

    if (!session) {
      setAppAccess({
        status: "unauthenticated",
        resolvedUserId: null,
      });
      return;
    }

    void ensureUserRecords(session, onboarding).then((result) => {
      if (!active) return;
      if (result?.perfil) setDbProfile(result.perfil);
      if (result?.nome) setDbNome(result.nome);
      if (result?.foto_url) setDbFoto(result.foto_url);

      // Source of truth: the DB. If a mentor was persisted previously,
      // hydrate local state from it (overrides any stale localStorage
      // default). This guarantees identity continuity across logout,
      // clean browser, or another device.
      const dbMentor = result?.mentor ?? null;
      if (
        dbMentor &&
        (MENTOR_LABELS as readonly string[]).includes(dbMentor)
      ) {
        const m = dbMentor as MentorLabel;
        setPrimaryMentorState(m);
        setPrimaryMentor(m);
      }

      setAppAccess({
        status: result?.completed === true ? "ready" : "needs-onboarding",
        resolvedUserId: session.user.id,
      });
    });

    return () => {
      active = false;
    };
  }, [authReady, bootstrapReady, session?.user.id, onboarding?.mentor, onboarding?.perfil]);

  useEffect(() => {
    if (appAccess.status === "unauthenticated") {
      navigate({ to: "/", replace: true });
    }
  }, [appAccess.status, navigate]);

  // Founder Recognition — checa silenciosamente se o usuário autenticado já é
  // reconhecido como founder. Sem efeito para usuários comuns.
  useEffect(() => {
    const uid = session?.user.id ?? null;
    if (!uid) {
      setIsFounder(false);
      founderCheckRef.current = null;
      return;
    }
    if (founderCheckRef.current === uid) return;
    founderCheckRef.current = uid;
    let cancelled = false;
    (async () => {
      try {
        const token = session?.access_token;
        if (!token) return;
        const res = await fetch("/api/public/founder/status", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = (await res.json()) as { founder?: boolean };
        if (!cancelled && data.founder) setIsFounder(true);
      } catch {
        /* silent */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session?.user.id, session?.access_token]);

  // Carrega o plano (free | premium) do usuário diretamente do Supabase.
  // Atualiza de forma reativa quando a sessão muda. RLS já restringe a
  // leitura ao próprio usuário (auth.uid() = id).
  useEffect(() => {
    const uid = session?.user.id ?? null;
    if (!uid) {
      setUserPlan("free");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { data } = await supabase
          .from("users")
          .select("plan")
          .eq("id", uid)
          .maybeSingle();
        if (cancelled) return;
        const raw = ((data as { plan?: string } | null)?.plan ?? "free")
          .toString()
          .toLowerCase()
          .trim();
        setUserPlan(raw === "premium" || raw === "admin" || raw === "founder" ? "premium" : "free");
      } catch {
        if (!cancelled) setUserPlan("free");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session?.user.id]);

  const isPremium = userPlan === "premium" || isFounder;

  // ─── Cooldown do plano Free (apenas FREE) ────────────────────────
  // Quando o usuário FREE atinge o limite (10 mensagens), mostramos uma
  // faixa discreta com o tempo restante até o reset (3h após a última
  // mensagem, alinhado a `updated_at` server-side).
  const FREE_DAILY_LIMIT_CLIENT = 10;
  const FREE_COOLDOWN_MS_CLIENT = 3 * 60 * 60 * 1000;
  const [dailyUsage, setDailyUsage] = useState<{ used: number; date: string | null; updatedAt: string | null }>({
    used: 0,
    date: null,
    updatedAt: null,
  });
  const [dailyRefreshTick, setDailyRefreshTick] = useState(0);

  useEffect(() => {
    const uid = session?.user.id ?? null;
    if (!uid || isPremium) return;
    let cancelled = false;
    (async () => {
      try {
        const { data } = await supabase
          .from("users")
          .select("daily_messages_used,last_message_date,updated_at")
          .eq("id", uid)
          .maybeSingle();
        if (cancelled) return;
        setDailyUsage({
          used: Number((data as { daily_messages_used?: number } | null)?.daily_messages_used ?? 0),
          date: ((data as { last_message_date?: string } | null)?.last_message_date ?? null) as string | null,
          updatedAt: ((data as { updated_at?: string } | null)?.updated_at ?? null) as string | null,
        });
      } catch {
        /* silent */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session?.user.id, isPremium, dailyRefreshTick]);

  const cooldownResetAt = useMemo(() => {
    // Reset = 3h após a última mensagem (updated_at server-side).
    if (dailyUsage.updatedAt) {
      return new Date(dailyUsage.updatedAt).getTime() + FREE_COOLDOWN_MS_CLIENT;
    }
    // Fallback: 3h a partir de agora se não tivermos updated_at.
    return Date.now() + FREE_COOLDOWN_MS_CLIENT;
  }, [dailyUsage]);

  const todayUtc = new Date().toISOString().slice(0, 10);
  // Tick de relógio para reavaliar o cooldown enquanto o banner está visível.
  const [cooldownNow, setCooldownNow] = useState(() => Date.now());
  useEffect(() => {
    if (isPremium) return;
    const id = setInterval(() => setCooldownNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, [isPremium]);
  const showCooldown =
    !isPremium &&
    dailyUsage.date === todayUtc &&
    dailyUsage.used >= FREE_DAILY_LIMIT_CLIENT &&
    // Só mostra enquanto o cooldown ainda não venceu no relógio do cliente.
    // Sem isso, o banner permanecia visível mesmo após as 3h reais.
    cooldownNow < cooldownResetAt;

  // Quando o cooldown vence (timer chega a zero), revalida o estado no
  // backend automaticamente — assim o usuário é destravado sem refresh
  // manual e sem ficar preso em "alguns instantes".
  useEffect(() => {
    if (isPremium) return;
    if (dailyUsage.used < FREE_DAILY_LIMIT_CLIENT) return;
    if (dailyUsage.date !== todayUtc) return;
    const ms = cooldownResetAt - Date.now();
    if (ms <= 0) {
      setDailyRefreshTick((t) => t + 1);
      return;
    }
    // Pequeno buffer para garantir que o backend já considerou expirado.
    const id = setTimeout(() => setDailyRefreshTick((t) => t + 1), ms + 1500);
    return () => clearTimeout(id);
  }, [cooldownResetAt, dailyUsage.used, dailyUsage.date, todayUtc, isPremium]);

  // Typewriter
  useEffect(() => {
    if (!pendingAi) return;
    if (revealedText.length >= pendingAi.length) {
      setChatLog((prev) => [...prev, { role: "ai", text: pendingAi, ts: new Date().toISOString() }]);
      setPendingAi(null);
      setRevealedText("");
      return;
    }
    const timer = setTimeout(() => {
      setRevealedText(pendingAi.slice(0, revealedText.length + 4));
    }, 18);
    return () => clearTimeout(timer);
  }, [pendingAi, revealedText]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Desabilitar restauração automática de scroll do navegador
    if ("scrollRestoration" in window.history) {
      try {
        window.history.scrollRestoration = "manual";
      } catch {}
    }
    // Sempre que o usuário entra/atualiza a página, começar do topo
    // (evita o auto-scroll posterior do chat parecer "pular pro chat").
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    // Reforço em rAF — alguns navegadores restauram scroll após o paint.
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });
  }, []);

  // Só faz auto-scroll para o chat DEPOIS que o usuário interagir
  // (envia uma resposta). No load/refresh, mesmo que o chatLog hidrate
  // a partir do Supabase, a página permanece no topo (halo / nível).
  const userInteractedRef = useRef(false);
  useEffect(() => {
    if (!userInteractedRef.current) return;
    const t = setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 80);
    return () => clearTimeout(t);
  }, [chatLog, revealedText, sendingDaily]);

  // Auto-scroll INTERNO do container do chat para a última mensagem.
  // Mexe apenas no scrollTop do próprio container (não na página),
  // garantindo que o usuário sempre veja a conversa atual ao retomar
  // a sessão — sem que a página role automaticamente para o chat.
  useEffect(() => {
    const el = chatScrollRef.current;
    if (!el) return;
    if (chatLog.length === 0) return;

    // Primeiro scroll após hidratação: instantâneo (sem animação).
    const behavior: ScrollBehavior = initialChatScrollDoneRef.current
      ? "smooth"
      : "auto";

    const scroll = () => {
      el.scrollTo({ top: el.scrollHeight, behavior });
      initialChatScrollDoneRef.current = true;
    };

    // rAF garante que o layout/paint das bolhas já aconteceu.
    const raf = requestAnimationFrame(() => {
      scroll();
      // Reforço para histórico extenso (imagens/fontes que mudam altura).
      requestAnimationFrame(scroll);
    });
    return () => cancelAnimationFrame(raf);
  }, [chatLog, revealedText, hydrated]);

  // FONTE ÚNICA: `answerCount` é populado a partir de `progresso.total_respostas`
  // (mantido pelo trigger no Supabase, que conta TODAS as respostas reais com
  // piso de 12 para usuários onboardados). NÃO somamos 12 aqui — esse piso já
  // está embutido no valor do banco. Isso garante que Home, Reflexo, Histórico
  // e Ranking exibam o mesmo número.
  const totalAnswers = answerCount;
  const level = computeLevel(totalAnswers);
  const toNext = answersToNextLevel(totalAnswers);

  // Streak (dias consecutivos com pelo menos 1 verdade encarada).
  // Derivado de `history` no fuso local — sem persistência adicional.
  const streakDays = useMemo(() => {
    if (!history || history.length === 0) return 0;
    const dayKeys = new Set<string>();
    for (const h of history) {
      const d = new Date(h.date);
      if (Number.isNaN(d.getTime())) continue;
      dayKeys.add(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
      );
    }
    let streak = 0;
    const cursor = new Date();
    for (let i = 0; i < 365; i++) {
      const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
      if (dayKeys.has(key)) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else if (i === 0) {
        // Tolera ausência de hoje — começa a contar de ontem.
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [history]);

  // Busca a posição real do usuário no ranking global agregado.
  // Atualiza quando o user muda OU quando totalAnswers muda (após nova verdade).
  useEffect(() => {
    const uid = session?.user?.id;
    if (!uid) {
      setGlobalRank(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { fetchGlobalLeaderboard } = await import("@/lib/mirrorly-rankings");
        const board = await fetchGlobalLeaderboard(2000);
        if (cancelled) return;
        const idx = board.findIndex((r) => r.user_id === uid);
        setGlobalRank(idx >= 0 ? idx + 1 : null);
      } catch (e) {
        console.warn("[mirrorly] global rank fetch failed", e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, totalAnswers]);

  useEffect(() => {
    // Aguarda a hidratação terminar antes de definir o baseline.
    // Isso evita uma cascata de toasts ("Nível 11 desbloqueado",
    // "Nível 13 desbloqueado", etc.) enquanto o histórico é carregado
    // do Supabase e o nível salta de 0 → valor real.
    if (!hydrated) return;

    if (lastLevelRef.current === null) {
      // Primeira vez após hidratar: apenas registra o nível atual real,
      // sem disparar notificação retroativa.
      lastLevelRef.current = level;
      return;
    }

    if (level > lastLevelRef.current) {
      const reachedMax = level >= 100;
      const prevStage = getStage(lastLevelRef.current || 1);
      const nowStage = getStage(level);
      const crossedStage = prevStage.key !== nowStage.key;
      // microinteração: brilho no número grande do nível
      setLevelUpFlash(true);
      window.setTimeout(() => setLevelUpFlash(false), 1500);
      toast.success(
        reachedMax
          ? "Consciência plena · 100/100"
          : crossedStage
            ? `Novo estágio · ${nowStage.name.toUpperCase()}`
            : `Você alcançou o nível ${level} de consciência`,
        {
          description: reachedMax
            ? "Modo de conversa livre desbloqueado. Seu reflexo agora dialoga sem limites."
            : crossedStage
              ? nowStage.description
              : levelMessage(level),
          duration: reachedMax ? 8000 : 5000,
          className:
            "border-primary/40 bg-[oklch(0.16_0.02_270)] shadow-[0_18px_60px_-20px_oklch(0.72_0.18_265/0.55)]",
        },
      );
    }
    lastLevelRef.current = level;
  }, [level, hydrated]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  // Reidrata o ciclo do Espelho a partir do Supabase quando o app fica pronto.
  // Restaura chatLog e a pergunta atual (gera primeira pergunta se for novo usuário).
  useEffect(() => {
    if (appAccess.status !== "ready" || hydrated) return;
    let active = true;
    void (async () => {
      try {
        // PARALELIZA as duas leituras independentes mais pesadas:
        //  - histórico completo do espelho (fonte da verdade)
        //  - pergunta ativa salva (single source of truth multi-device)
        // Reduz o tempo de hidratação ~2x em comparação ao serial anterior.
        const [allTurns, persistedActive, officialProgress] = await Promise.all([
          loadEspelhoHistory(5000, primaryMentor).catch(() => []),
          loadActiveQuestion({ mentor: primaryMentor }).catch(() => null),
          loadOfficialProgress().catch(() => null),
        ]);
        if (!active) return;

        // Reidrata o chat com TODAS as verdades reais do usuário.
        // O histórico é fonte da verdade — não pode ser truncado.
        const turns = allTurns;

        const restored: ChatMessage[] = [];
        const hist: HistoricoTurn[] = [];
        for (let ti = 0; ti < turns.length; ti++) {
          const t = turns[ti];
          const prev = ti > 0 ? turns[ti - 1] : null;
          // Garante ordem cronológica visível: pergunta vem antes da resposta,
          // e o insight aparece depois. Como o histórico só guarda 1 timestamp
          // por turno, aplicamos micro-offsets (-2s / 0s / +2s) para preservar
          // a sequência narrativa no fuso local do dispositivo.
          const baseTs = new Date(t.createdAt).getTime();
          const qTs = new Date(baseTs - 2000).toISOString();
          const aTs = new Date(baseTs).toISOString();
          const iTs = new Date(baseTs + 2000).toISOString();
          // SAÍDA UNIFICADA: se a pergunta deste turno é idêntica ao insight
          // do turno anterior (mesmo texto), significa que ela já foi a
          // mensagem contínua do mentor — não duplicamos como bolha de
          // "question". Em vez disso, a bolha do mentor anterior é
          // promovida de "insight" para "mensagem" e nada mais é emitido
          // antes da resposta do usuário.
          const isUnifiedContinuation =
            !!prev?.insight &&
            prev.insight.trim() === (t.pergunta ?? "").trim();
          if (isUnifiedContinuation) {
            // Promove a última bolha emitida (insight do turno anterior)
            // para a estética "mensagem" unificada.
            const last = restored[restored.length - 1];
            if (last && last.role === "insight") last.role = "mensagem";
          } else {
            restored.push({ role: "question", text: t.pergunta, ts: qTs });
          }
          restored.push({ role: "user", text: t.resposta, ts: aTs });
          if (t.insight) restored.push({ role: "insight", text: t.insight, ts: iTs });
          hist.push({
            pergunta: t.pergunta,
            resposta: t.resposta,
            insight: t.insight ?? undefined,
            createdAt: t.createdAt,
          });
        }
        // Última bolha do histórico: se for um insight unificado (com "?"
        // embutido), promove para "mensagem" — é a pergunta ativa atual.
        const lastRestored = restored[restored.length - 1];
        if (lastRestored && lastRestored.role === "insight" && lastRestored.text.includes("?")) {
          lastRestored.role = "mensagem";
        }
        setChatLog(restored);
        historyRef.current = hist;
        setConversationTurns(hist);
        // FONTE ÚNICA: a contagem oficial vem de `progresso` (Supabase).
        // O comprimento do chatLog é apenas uma estimativa visual e PODE
        // divergir (ex.: insights pareados, onboarding antigo). Nunca usar
        // hist.length como contador autoritativo.
        const officialTotal = officialProgress?.totalRespostas ?? hist.length;
        totalRespostasRef.current = officialTotal;

        // Substitui o histórico local pelo histórico universal vindo do
        // Supabase. Garante que respostas feitas em outro dispositivo
        // apareçam imediatamente no drawer de histórico.
        if (allTurns.length > 0) {
          const universalHistory: DailyEntry[] = allTurns
            .slice()
            .reverse() // mais recente primeiro
            .map((t) => ({
              question: t.pergunta,
              answer: t.resposta,
              aiResponse: t.insight ?? "",
              date: t.createdAt,
            }));
          // Garantia extra: ordenação decrescente explícita por data,
          // independente da ordem retornada pela query.
          universalHistory.sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
          );
          setHistory(universalHistory);
        }

        // FONTE ÚNICA OFICIAL: o contador real de verdades vem de
        // `progresso.total_respostas` (Supabase) — calculado pelo trigger
        // do banco a partir de TODAS as linhas em `respostas`, com piso
        // de 12 para usuários onboardados. Isso elimina divergências
        // entre Home / Reflexo / Histórico / Ranking / mobile / desktop.
        if (active) {
          const fromDb = officialProgress?.totalRespostas ?? 0;
          const fromHistory = allTurns.length;
          // Usa o MAIOR entre DB e histórico carregado, e nunca diminui
          // em relação ao estado já hidratado (anti-flicker).
          const next = Math.max(fromDb, fromHistory);
          setAnswerCount((prev) => (next > prev ? next : prev));
        }

        setLoadingNextQuestion(true);
        const onboardingPairs =
          stored?.answers
            ? Object.entries(stored.answers).map(([pergunta, resposta]) => ({
                pergunta,
                resposta: String(resposta),
              }))
            : [];
        const persona = getMentorPersona(primaryMentor);
        const respostaFinal =
          onboardingPairs[onboardingPairs.length - 1]?.resposta ??
          stored?.apiResponse ??
          "";
        const seed = persona.seedQuestion({ ultimaResposta: respostaFinal });

        let insight: string | null = null;
        let finalQ: string = seed;

        // SINGLE SOURCE OF TRUTH: a pergunta ativa oficial já foi carregada
        // em paralelo acima. Se existir, NÃO gera nova pergunta — apenas
        // restaura. Garante consistência entre dispositivos / refresh / PWA.
        if (persistedActive) {
          if (!active) return;
          // Evita duplicar caso o último item do chat reidratado já seja
          // exatamente essa pergunta (caso raro de race condition).
          setChatLog((prev) => {
            const last = prev[prev.length - 1];
            if (last && last.role === "question" && last.text.trim() === persistedActive.trim()) {
              return prev;
            }
            return [
              ...prev,
              { role: "question", text: persistedActive, ts: new Date().toISOString() },
            ];
          });
          setLoadingNextQuestion(false);
          setHydrated(true);
          return;
        }

        // Sempre chama o webhook do mentor designado (todos os mentores
        // têm webhook mapeado no registry). Garante persona consistente.
        if (hist.length === 0) {
          // Primeira interação deste mentor: usa apresentação local
          // (intros por mentor) em vez de webhook. Garante boas-vindas
          // únicas e independência total entre as 12 conversas.
          const introMsg = getMentorIntro(primaryMentor, deriveFirstName(session));
          insight = null;
          finalQ = introMsg;
        } else if (false) {
          try {
            const result = await callMentorWebhook({
              mentor: persona,
              resposta: respostaFinal,
              pergunta: null,
              onboarding: onboardingPairs,
              historico: hist,
              perfil: resolveProfileLabel(storedInsightState, dbProfile),
              engine: storedInsightState,
              firstName: deriveFirstName(session),
            });
            // NOVO FLUXO UNIFICADO: se o mentor devolveu `mensagem`, ela
            // será exibida em UMA única bolha contínua mais abaixo. Caímos
            // para o par legado insight+pergunta apenas se a mensagem vier
            // vazia.
            if (result.mensagem) {
              insight = null;
              finalQ = result.mensagem ?? seed;
            } else {
              insight = result.insight ?? null;
              finalQ = result.pergunta ?? seed;
            }
          } catch (err) {
            console.warn("[mirrorly] mentor hydrate failed", err);
          }
        } else {
          try {
            const next = await fetchNextQuestion({
              mentor: primaryMentor,
              historico: hist,
              respostasOnboarding: hist.length === 0 ? onboardingPairs : [],
              totalRespostas: totalRespostasRef.current,
              lastInteractionAt: hist[hist.length - 1]?.createdAt ?? null,
            });
            finalQ = next ?? seed;
          } catch (err) {
            console.warn("[mirrorly] next question hydrate failed", err);
          }
        }

        if (!active) return;
        // GARANTIA DE APRESENTAÇÃO INICIAL: se for o primeiríssimo turno do
        // mentor (sem histórico) e o webhook não devolveu insight, gera uma
        // apresentação humana local com base no Mirrorly Insight Engine™
        // (mentor designado + perfil dominante + leitura comportamental).
        if (!insight && hist.length === 0) {
          const firstName = deriveFirstName(session);
          const greeting = firstName ? `Prazer, ${firstName}.` : "É bom te receber aqui.";
          const mentorDisplay = persona.label;
          const leitura =
            storedInsightState?.perfilDominante
              ? `Pelas suas respostas, percebi um padrão de ${storedInsightState.perfilDominante.toLowerCase()}${
                  storedInsightState.afinidades?.length
                    ? `, com afinidade por ${storedInsightState.afinidades.join(" e ").toLowerCase()}`
                    : ""
                }.`
              : "Pelas suas respostas, percebi um momento de busca real por direção.";
          insight = `${greeting} Sou seu mentor de ${mentorDisplay}.\n\n${leitura}\n\nNas nossas conversas, vou te ajudar a enxergar padrões, confrontar fugas e desenvolver clareza prática sobre o próximo passo.`;
        }
        const isUnifiedFirst = hist.length === 0 && !insight && finalQ !== seed;
        if (insight) {
          setChatLog((prev) => [...prev, { role: "insight", text: insight!, ts: new Date().toISOString() }]);
        }
        setChatLog((prev) => [
          ...prev,
          {
            role: isUnifiedFirst ? "mensagem" : "question",
            text: finalQ,
            ts: new Date().toISOString(),
          },
        ]);
        // Persiste a pergunta recém-gerada como pergunta ativa oficial,
        // tornando-a a única exibida em qualquer outro dispositivo.
        void saveActiveQuestion({ pergunta: finalQ, mentor: primaryMentor });
      } catch (err) {
        console.warn("[mirrorly] hydrate fatal", err);
        if (active) {
          setChatLog((prev) => [
            ...prev,
            { role: "question", text: FIRST_QUESTION_FALLBACK, ts: new Date().toISOString() },
          ]);
        }
      } finally {
        if (active) {
          setLoadingNextQuestion(false);
          setHydrated(true);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [appAccess.status, hydrated, primaryMentor, stored]);

  // A pergunta atual é, por definição, a última bolha "question" do chatLog.
  const currentQuestion = useMemo(() => {
    for (let i = chatLog.length - 1; i >= 0; i--) {
      const r = chatLog[i].role;
      // A bolha "mensagem" (saída unificada) também serve como pergunta
      // ativa — a pergunta nasce dentro dela.
      if (r === "question" || r === "mensagem") return chatLog[i].text;
    }
    return null;
  }, [chatLog]);

  // Auto-focus no composer quando uma nova pergunta chega.
  useEffect(() => {
    if (currentQuestion && !sendingDaily && !profileOpen) {
      const t = setTimeout(() => composerRef.current?.focus(), 250);
      return () => clearTimeout(t);
    }
  }, [currentQuestion, sendingDaily, profileOpen]);

  const handleSendDaily = async () => {
    const answer = dailyAnswer.trim();
    const question = currentQuestion;
    if (!answer || !question || sendingDaily) return;
    const semanticAssessment = assessSemanticInput(answer);
    const semanticAttempt = semanticAssessment.meaningful
      ? 0
      : countSemanticInterruptionsInHistory(historyRef.current) + 1;

    // Founder Recognition Protocol — intercepta frases candidatas ANTES de
    // enviar ao mentor. Heurística leve para evitar requisições inúteis: a
    // frase deve ser curta, sem espaços e somente letras/dígitos. A validação
    // real (email autorizado + hash da frase) acontece no backend.
    const candidate = answer.toLowerCase();
    if (
      !isFounder &&
      candidate.length >= 6 &&
      candidate.length <= 64 &&
      /^[a-z0-9]+$/.test(candidate)
    ) {
      try {
        const token = session?.access_token;
        if (token) {
          const res = await fetch("/api/public/founder/activate", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ phrase: answer }),
          });
          if (res.ok) {
            const data = (await res.json()) as { ok?: boolean; message?: string };
            if (data.ok) {
              setIsFounder(true);
              setDailyAnswer("");
              userInteractedRef.current = true;
              setChatLog((prev) => [
                ...prev,
                {
                  role: "insight",
                  text:
                    data.message ??
                    "Founder recognized. Mirrorly original architecture acknowledged.",
                  ts: new Date().toISOString(),
                },
              ]);
              toast.success("Founder Mode ativado.");
              return;
            }
          }
        }
      } catch {
        /* falha silenciosa: segue fluxo normal de mentor */
      }
    }

    setSendingDaily(true);
    setDailyError(null);
    userInteractedRef.current = true;
    setChatLog((prev) => [...prev, { role: "user", text: answer, ts: new Date().toISOString() }]);
    setDailyAnswer("");

    try {
      if (!semanticAssessment.meaningful) {
        const interruptionMessage = buildSemanticInterruptionResponse({
          attempt: semanticAttempt,
          mentor: primaryMentor,
          firstName: deriveFirstName(session),
        });

        setChatLog((prev) => [
          ...prev,
          { role: "mensagem", text: interruptionMessage, ts: new Date().toISOString() },
        ]);

        const invalidTurn = {
          pergunta: question,
          resposta: answer,
          insight: interruptionMessage,
        };
        const updatedTurns = [...historyRef.current, invalidTurn].slice(-16);
        historyRef.current = updatedTurns;
        setConversationTurns(updatedTurns);
        return;
      }

      void saveRespostas([
        { pergunta: question, resposta: answer, fase: 4, mentor: primaryMentor },
      ]);

      // Micro-delay natural antes de "pensar" (sensação de reflexão sem
      // comprometer a fluidez premium).
      await new Promise((r) => setTimeout(r, 200));
      const onboardingPairs =
        stored?.answers
          ? Object.entries(stored.answers).map(([pergunta, resposta]) => ({
              pergunta,
              resposta: String(resposta),
            }))
          : [];
      const persona = getMentorPersona(primaryMentor);

      let insight: string | null = null;
      let finalQ: string | null = null;

      // Todos os mentores agora vão pelo webhook do n8n específico do
      // mentor (registry). Isso garante que cada usuário converse SEMPRE
      // com a persona correta — sem fallback genérico misturando vozes.
      const result = await callMentorWebhook({
        mentor: persona,
        resposta: answer,
        pergunta: question,
        onboarding: onboardingPairs,
        historico: historyRef.current,
        perfil: resolveProfileLabel(storedInsightState, dbProfile),
        engine: storedInsightState,
        firstName: deriveFirstName(session),
      });
      if (result.limitReached) {
        const limitMsg =
          result.limitMessage ??
          "Você atingiu o limite do plano Free. Tire um tempo — seu reflexo continua aqui quando você voltar. Volte mais tarde para seguir sua jornada no Mirrorly.";
        setChatLog((prev) => [
          ...prev,
          { role: "insight", text: limitMsg, ts: new Date().toISOString() },
        ]);
        toast(limitMsg, { duration: 9000 });
        setSendingDaily(false);
        setLoadingNextQuestion(false);
        setPremiumOpen(true);
        setDailyRefreshTick((t) => t + 1);
        return;
      }
      // NOVO FLUXO UNIFICADO: quando o webhook devolve `mensagem`, a
      // resposta do mentor é UMA bolha contínua (leitura + interpretação +
      // posicionamento + direção + pergunta embutida). Nesse caso não
      // emitimos bolha separada de "insight" nem bolha de "question".
      const unifiedMensagem = result.mensagem?.trim() || null;
      insight = unifiedMensagem ? null : (result.insight?.trim() || null);
      if (!insight) {
        if (unifiedMensagem) {
          // Nada a fazer: a mensagem unificada já será exibida abaixo.
        } else {
          insight = await generateInsight({
          pergunta: question,
          resposta: answer,
          mentor: primaryMentor,
          historico: historyRef.current,
          onboarding: onboardingPairs.map((item) => ({ resposta: item.resposta })),
        });
        }
      }
      if (!insight && !unifiedMensagem) {
        insight = buildInsightFallback({
          answer,
          mentor: primaryMentor,
          firstName:
            (session?.user.user_metadata?.full_name as string | undefined) ??
            (session?.user.user_metadata?.name as string | undefined) ??
            null,
        });
      }
      if (insight && result.insight?.trim()) {
        void persistInsight(insight, primaryMentor);
      }
      if (unifiedMensagem) {
        // Persistimos a mensagem unificada como "insight" no histórico do
        // Mirrorly Memory para preservar continuidade emocional do mentor.
        void persistInsight(unifiedMensagem, primaryMentor);
      } else if (insight) {
        setChatLog((prev) => [...prev, { role: "insight", text: insight!, ts: new Date().toISOString() }]);
      }
      setLoadingNextQuestion(true);
      const updatedTurns = [
        ...historyRef.current,
        {
          pergunta: question,
          resposta: answer,
          insight: unifiedMensagem ?? insight ?? undefined,
        },
      ].slice(-16);
      historyRef.current = updatedTurns;
      setConversationTurns(updatedTurns);
      // FONTE ÚNICA: incrementa o contador oficial em +1 (otimista). O
      // valor autoritativo será reconfirmado pelo Supabase na próxima
      // hidratação via loadOfficialProgress(). Nunca usar updatedTurns.length
      // aqui — ele está truncado para `.slice(-16)` (janela do mentor).
      totalRespostasRef.current = totalRespostasRef.current + 1;

      // Quando há mensagem unificada, ela mesma é a próxima pergunta
      // (e será renderizada como bolha "mensagem" — UMA única bolha).
      finalQ = unifiedMensagem ?? (result.pergunta?.trim() || null);
      if (!finalQ) {
        finalQ = await fetchNextQuestion({
          mentor: primaryMentor,
          historico: updatedTurns,
          respostasOnboarding: onboardingPairs,
          totalRespostas: updatedTurns.length,
        });
      }
      if (!finalQ || isSameQuestion(finalQ, question)) {
        finalQ = persona.seedQuestion({ ultimaResposta: answer });
      }
      if (isSameQuestion(finalQ, question)) {
        finalQ = buildQuestionFallback({ answer, mentor: primaryMentor });
      }

      // Cache local de suporte (não é fonte da verdade — o Supabase é).
      saveDailyAnswer({
        question,
        answer,
        aiResponse: unifiedMensagem ?? insight ?? "",
      });
      // Atualiza o histórico universal em memória imediatamente para refletir
      // a nova resposta no drawer sem esperar nova hidratação.
      setHistory((prev) => [
        {
          question,
          answer,
          aiResponse: unifiedMensagem ?? insight ?? "",
          date: new Date().toISOString(),
        },
        ...prev,
      ]);
      setAnswerCount((prev) => prev + 1);

      if (finalQ) {
        setChatLog((prev) => [
          ...prev,
          {
            role: unifiedMensagem ? "mensagem" : "question",
            text: finalQ as string,
            ts: new Date().toISOString(),
          },
        ]);
        // Atualiza a pergunta ativa oficial no Supabase para que todos os
        // dispositivos do usuário recebam exatamente a mesma próxima
        // pergunta na próxima abertura / refresh.
        void saveActiveQuestion({ pergunta: finalQ, mentor: primaryMentor });
      }
    } catch (e) {
      console.error("[mirrorly] espelho cycle failed", e);
      setDailyError("Não foi possível continuar agora. Tente novamente.");
    } finally {
      setLoadingNextQuestion(false);
      setSendingDaily(false);
      setDailyRefreshTick((t) => t + 1);
      // Reconcilia o contador oficial com o Supabase logo após a gravação.
      // O trigger do banco já atualizou `progresso.total_respostas`; esta
      // releitura garante convergência se o otimismo local divergir.
      void loadOfficialProgress()
        .then((p) => {
          if (!p) return;
          totalRespostasRef.current = Math.max(
            totalRespostasRef.current,
            p.totalRespostas,
          );
          setAnswerCount((prev) =>
            p.totalRespostas > prev ? p.totalRespostas : prev,
          );
        })
        .catch(() => {});
    }
  };

  const handleMentorClick = (label: MentorLabel) => {
    if (label === primaryMentor) return;
    if (isPremium) {
      void switchActiveMentor(label);
      return;
    }
    setLockedMentor(label);
  };

  /**
   * Troca real e sincronizada do mentor ativo (premium).
   * Fonte única de verdade: atualiza estado local, localStorage, Supabase
   * (users.mentor + contexto_usuario.mentor_ativo), limpa a pergunta
   * ativa antiga e força re-hidratação para que a próxima pergunta venha
   * com a persona, prompts e memória do novo mentor.
   */
  const switchActiveMentor = async (label: MentorLabel) => {
    if (label === primaryMentor) return;
    const displayName = getMentorDisplayName(label);
    // 1. Estado global imediato (UI: halo, glow, card, badge)
    setPrimaryMentorState(label);
    setPrimaryMentor(label);
    // 2. Marca de transição visível no chat
    setChatLog((prev) => [
      ...prev,
      {
        role: "insight",
        text: `Você agora está conversando com o mentor de ${displayName}. Sua memória, histórico e evolução permanecem — apenas o foco mudou.`,
        ts: new Date().toISOString(),
      },
    ]);
    toast.success(`${displayName} agora é seu mentor ativo`);
    // 3. Persistência paralela no Supabase + limpa pergunta ativa antiga
    const uid = session?.user.id ?? null;
    await Promise.allSettled([
      uid
        ? supabase
            .from("users")
            // NÃO atualizamos `updated_at` aqui: esse campo é o anchor do
            // cooldown Free (3h após a última mensagem). Trocar mentor não
            // é uma mensagem — bumpar `updated_at` aqui estendia o cooldown
            // indevidamente e prendia usuários FREE no banner.
            .update({ mentor: label })
            .eq("id", uid)
        : Promise.resolve(),
      // Marca o mentor ativo no escopo correto e zera a pergunta antiga,
      // para que loadActiveQuestion não restaure pergunta de outro mentor.
      setActiveMentor(label),
    ]);
    // 4. Re-hidrata o ciclo do espelho → gera próxima pergunta a partir
    //    do novo mentor (persona, prompts, recommendation engine).
    setHydrated(false);
  };

  const handleSaveName = async () => {
    const next = nameDraft.trim();
    if (!next || savingName) return;
    setSavingName(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { full_name: next, name: next },
      });
      if (error) throw error;
      // Sincroniza em public.users para refletir em Ranking/Home/views públicas
      const { error: dbErr } = await supabase
        .from("users")
        .update({ nome: next })
        .eq("id", session!.user.id);
      if (dbErr) console.warn("[mirrorly] sync users.nome failed", dbErr);
      setDbNome(next);
      toast.success("Nome atualizado");
      setEditingName(false);
    } catch (e) {
      console.error("[mirrorly] update name failed", e);
      toast.error("Não foi possível atualizar o nome");
    } finally {
      setSavingName(false);
    }
  };

  const handleAvatarPick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !session) return;

    if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
      toast.error("Use uma imagem JPG, PNG ou WEBP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("A imagem deve ter no máximo 5 MB.");
      return;
    }

    setUploadingAvatar(true);
    try {
      const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase();
      const path = `${session.user.id}/avatar-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("avatars")
        .upload(path, file, { cacheControl: "3600", upsert: true, contentType: file.type });
      if (upErr) throw upErr;

      const { data: pub } = supabase.storage.from("avatars").getPublicUrl(path);
      const publicUrl = `${pub.publicUrl}?v=${Date.now()}`;

      const { error: updErr } = await supabase.auth.updateUser({
        data: { avatar_url: publicUrl },
      });
      if (updErr) throw updErr;

      // Sincroniza em public.users para refletir em Ranking/views públicas
      const { error: dbErr } = await supabase
        .from("users")
        .update({ foto_url: publicUrl })
        .eq("id", session.user.id);
      if (dbErr) console.warn("[mirrorly] sync users.foto_url failed", dbErr);

      setAvatarOverride(publicUrl);
      setDbFoto(publicUrl);
      toast.success("Foto atualizada");
    } catch (err) {
      console.error("[mirrorly] avatar upload failed", err);
      toast.error("Não foi possível atualizar a foto");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleDownloadReport = () => {
    if (typeof window === "undefined") return;
    window.print();
  };

  const handleSavePassword = async () => {
    if (!passwordDraft || savingPassword) return;
    if (passwordDraft.length < 6) {
      toast.error("A senha precisa ter pelo menos 6 caracteres");
      return;
    }
    if (passwordDraft !== passwordConfirm) {
      toast.error("As senhas não conferem");
      return;
    }
    setSavingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordDraft,
      });
      if (error) throw error;
      toast.success("Senha atualizada");
      setEditingPassword(false);
      setPasswordDraft("");
      setPasswordConfirm("");
    } catch (e) {
      console.error("[mirrorly] update password failed", e);
      toast.error("Não foi possível atualizar a senha");
    } finally {
      setSavingPassword(false);
    }
  };

  // Carrega username público ao abrir o perfil
  useEffect(() => {
    if (!profileOpen || !session?.user.id) return;
    let active = true;
    (async () => {
      try {
        const { fetchMyRankingPrefs } = await import("@/lib/mirrorly-rankings");
        const prefs = await fetchMyRankingPrefs(session.user.id);
        if (!active) return;
        setSavedUsername(prefs.public_handle);
      } catch (err) {
        console.warn("[mirrorly] load username failed", err);
      }
    })();
    return () => {
      active = false;
    };
  }, [profileOpen, session?.user.id]);

  // Carrega perfil dominante + secundário ao abrir o relatório mensal.
  // Mantemos a lógica de cálculo no banco (engine canônico); aqui só lemos.
  useEffect(() => {
    if (!reportOpen || !session?.user.id) return;
    let active = true;
    (async () => {
      try {
        const { data } = await supabase
          .from("users")
          .select("perfil, perfil_secundario")
          .eq("id", session.user.id)
          .maybeSingle();
        if (!active || !data) return;
        if (data.perfil) setDbProfile(data.perfil);
        setDbProfileSecondary(data.perfil_secundario ?? null);
      } catch (err) {
        console.warn("[mirrorly] load profiles for report failed", err);
      }
    })();
    return () => {
      active = false;
    };
  }, [reportOpen, session?.user.id]);

  const handleSaveUsername = async () => {
    if (!session?.user.id || savingUsername) return;
    const next = usernameDraft.trim();
    // Validação minimalista: 3–24 chars, letras/números/._-
    if (next && !/^[a-zA-Z0-9._-]{3,24}$/.test(next)) {
      toast.error("Use 3–24 caracteres: letras, números, . _ -");
      return;
    }
    setSavingUsername(true);
    try {
      const { updateMyRankingPrefs } = await import("@/lib/mirrorly-rankings");
      await updateMyRankingPrefs({
        userId: session.user.id,
        public_handle: next ? next : null,
      });
      setSavedUsername(next ? next : null);
      setEditingUsername(false);
      toast.success(next ? "Username atualizado" : "Username removido");
    } catch (e) {
      console.error("[mirrorly] update username failed", e);
      toast.error("Não foi possível atualizar o username");
    } finally {
      setSavingUsername(false);
    }
  };

  const handleSendPasswordReset = async () => {
    const email = session?.user.email;
    if (!email || sendingReset) return;
    setSendingReset(true);
    try {
      const redirectTo =
        typeof window !== "undefined" ? `${window.location.origin}/auth` : undefined;
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo,
      });
      if (error) throw error;
      toast.success("Enviamos um link de redefinição para o seu e-mail");
    } catch (e) {
      console.error("[mirrorly] reset password failed", e);
      toast.error("Não foi possível enviar o e-mail de redefinição");
    } finally {
      setSendingReset(false);
    }
  };

  const isGoogleUser = useMemo(() => {
    if (!session) return false;
    const provider = (session.user.app_metadata?.provider as string | undefined) ?? "";
    return provider === "google";
  }, [session]);

  const currentUserId = session?.user.id ?? null;
  const waitingForAccessResolution =
    !bootstrapReady ||
    !authReady ||
    appAccess.status === "loading" ||
    appAccess.resolvedUserId !== currentUserId;

  if (waitingForAccessResolution) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[oklch(0.10_0.012_270)]">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) return null;

  if (appAccess.status === "needs-onboarding") {
    return <OnboardingGate />;
  }

  if (appAccess.status !== "ready") return null;

  const userName =
    dbNome ??
    (session.user.user_metadata?.full_name as string | undefined) ??
    (session.user.user_metadata?.name as string | undefined) ??
    session.user.email ??
    "Usuário";
  const firstName = userName.split(/\s+/)[0] ?? userName;
  const displayName = toShortDisplayName(userName) || firstName;
  // Quando o nome curto fica longo demais, reduzimos a fonte
  // automaticamente para preservar o layout (sem quebrar linha).
  const displayNameSize =
    displayName.length > 22
      ? "clamp(20px,5.5vw,26px)"
      : displayName.length > 15
        ? "clamp(24px,6.5vw,32px)"
        : "clamp(28px,8vw,38px)";
  const avatarUrl =
    avatarOverride ??
    dbFoto ??
    (session.user.user_metadata?.avatar_url as string | undefined);

  const hasConversation = chatLog.length > 0 || sendingDaily || pendingAi !== null;
  const lockedMentorIcon = MENTORS.find((m) => m.label === lockedMentor)?.icon;
  const primaryMentorObj =
    MENTORS.find((m) => m.label === primaryMentor) ?? MENTORS[9];
  const profileLabel = resolveProfileLabel(storedInsightState, dbProfile);
  const phaseSummary = summarizeConversationMemory(stored, conversationTurns);
  const personaForInsight = getMentorPersona(primaryMentor);
  const insightText = buildLatestConversationInsight({
    stored,
    mentor: personaForInsight,
    perfil: profileLabel,
    firstName,
    turns: conversationTurns,
  });

  // Greeting dinâmico baseado na hora local
  const greetHour = new Date().getHours();
  const greeting =
    greetHour >= 5 && greetHour < 12
      ? "Bom dia"
      : greetHour >= 12 && greetHour < 18
        ? "Boa tarde"
        : "Boa noite";
  const GreetingIcon =
    greetHour >= 5 && greetHour < 12
      ? Sunrise
      : greetHour >= 12 && greetHour < 18
        ? Sun
        : Moon;

  // Primeira vez vs retorno (define a frase de boas-vindas)
  const isFirstTime = history.length === 0 && chatLog.length === 0;
  const welcomeLine = isFirstTime
    ? "Seu reflexo está esperando. Continue a conversa com seu mentor."
    : "Continue evoluindo. Seu reflexo tem uma nova camada esperando.";

  // Próxima meta de verdades (próximo múltiplo de 100)
  const nextMilestone = Math.max(100, Math.ceil((totalAnswers + 1) / 100) * 100);

  // Estágio narrativo atual (para o card de consciência)
  const currentStage = getStage(level);

  return (
    <TooltipProvider delayDuration={150}>
      <div className="min-h-screen bg-[oklch(0.10_0.012_270)] text-foreground">
        {/* HEADER */}
        <header className="sticky top-0 z-30 border-b border-white/5 bg-[oklch(0.10_0.012_270)]/95 backdrop-blur">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
            <Logo />
            <div className="flex items-center gap-2">
              <IconButton label="Histórico" onClick={() => setHistoryOpen(true)}>
                <History className="h-5 w-5" />
              </IconButton>
              <IconButton label="Relatório Mensal" onClick={() => setReportOpen(true)}>
                <FileBarChart className="h-5 w-5" />
              </IconButton>
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/[0.04] transition hover:border-white/25"
                aria-label="Abrir perfil"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={userName}
                    className="aspect-square h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-5 w-5 text-foreground/60" />
                )}
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-2xl pb-28">
          {showCooldown &&
            (activeTab === "inicio" ||
              activeTab === "mentores" ||
              activeTab === "reflexo") && (
              <DailyCooldownBanner resetAt={cooldownResetAt} />
            )}
          {/* ═══════════════ TAB: INÍCIO ═══════════════ */}
          {activeTab === "inicio" && (
          <>
          {/* GREETING + PLAN PILL */}
          <Reveal as="section" className="px-5 pt-6 sm:px-8 sm:pt-8">
            <p className="inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.28em] text-foreground/45">
              <GreetingIcon className="h-3 w-3 text-primary/70" />
              {greeting.toUpperCase()}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
              <h1
                className="font-display font-semibold leading-none tracking-tight text-foreground truncate max-w-full"
                style={{ fontSize: displayNameSize }}
              >
                {displayName}
              </h1>
              {isPremium ? (
                <span
                  title="Plano Premium"
                  className="inline-flex items-center gap-1 rounded-full border border-amber-300/40 bg-gradient-to-r from-amber-300/15 via-amber-200/10 to-amber-300/15 px-2 py-[3px] text-[10px] font-semibold tracking-[0.18em] text-amber-100 shadow-[0_0_18px_-6px_oklch(0.85_0.16_85_/_0.55)]"
                >
                  <Crown className="h-2.5 w-2.5 text-amber-200" />
                  PREMIUM
                </span>
              ) : (
                <span
                  title="Plano gratuito"
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.05] px-2 py-[3px] text-[10px] font-semibold tracking-[0.18em] text-foreground/75"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-slate-200 to-slate-400/70" />
                  FREE
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-foreground/60">{welcomeLine}</p>
          </Reveal>

          {/* CONSCIOUSNESS CARD */}
          <Reveal as="section" className="px-5 pt-6 sm:px-8">
            <div
              className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.04] to-white/[0.015] p-5 shadow-[0_24px_60px_-30px_oklch(0.72_0.18_265_/_0.45)] backdrop-blur-sm"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full opacity-40 blur-3xl"
                style={{ background: currentStage.gradient }}
              />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary/80">
                    Nível de consciência
                  </p>
                  <div className={`mt-2 flex items-baseline ${levelUpFlash ? "animate-level-up" : ""}`}>
                    <AnimatedCounter
                      value={level}
                      className="font-display text-[56px] font-semibold leading-none tracking-tight text-foreground tabular-nums"
                    />
                    <span className="font-display text-2xl font-semibold text-foreground/35 tabular-nums">
                      /100
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("evolucao")}
                  className="text-right transition hover:opacity-80"
                >
                  <span className="inline-flex items-center gap-1 text-[13px] font-medium text-primary">
                    <Sparkles className="h-3.5 w-3.5" />
                    {currentStage.name}
                  </span>
                  <p className="mt-1 text-[10.5px] uppercase tracking-[0.18em] text-foreground/45">
                    Estágio atual
                  </p>
                </button>
              </div>
              <div className="relative mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary via-[oklch(0.75_0.2_280)] to-[oklch(0.7_0.22_300)] transition-all duration-1000 ease-out"
                  style={{
                    width: `${Math.max(2, level)}%`,
                    boxShadow: "0 0 18px 0 oklch(0.72 0.18 265 / 0.55)",
                  }}
                />
              </div>
              <div className="relative mt-3 flex items-center justify-between text-[11px]">
                <span className="text-foreground/55 tabular-nums">
                  {totalAnswers} {totalAnswers === 1 ? "verdade encarada" : "verdades encaradas"}
                </span>
                {toNext > 0 ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab("reflexo")}
                    className="inline-flex items-center gap-1 font-medium text-primary transition hover:opacity-80"
                  >
                    {toNext} para o nível {level + 1}
                    <ArrowRight className="h-3 w-3" />
                  </button>
                ) : (
                  <span className="font-medium text-primary">Reflexo absoluto</span>
                )}
              </div>
            </div>
          </Reveal>

          {/* PERFIS — Dominante + Secundário (compacto, mesma linha) */}
          <Reveal as="section" className="px-5 pt-3 sm:px-8">
            <HomeProfilesPills
              fallbackDominant={profileLabel}
              onOpenCatalog={() => setProfilesOpen(true)}
            />
          </Reveal>

          {/* STATS — 3 cards */}
          <Reveal as="section" className="px-5 pt-4 sm:px-8">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setActiveTab("ranking")}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5 text-left transition hover:border-white/15 hover:bg-white/[0.04]"
              >
                <p className="font-display text-[26px] font-semibold leading-none tracking-tight text-foreground tabular-nums">
                  {globalRank ? `#${globalRank}` : "—"}
                </p>
                <p className="mt-2 text-[9.5px] font-medium uppercase tracking-[0.14em] text-foreground/45 leading-tight">
                  Ranking<br />Global
                </p>
              </button>
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                <p className="font-display text-[26px] font-semibold leading-none tracking-tight text-foreground tabular-nums">
                  {totalAnswers}
                </p>
                <p className="mt-2 text-[9.5px] font-medium uppercase tracking-[0.14em] text-foreground/45">
                  Verdades
                </p>
              </div>
            </div>
          </Reveal>

          {/* PRÓXIMA VERDADE — CTA card */}
          <Reveal as="section" className="px-5 pt-4 sm:px-8">
            <button
              type="button"
              onClick={() => setActiveTab("reflexo")}
              className="group relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/[0.10] via-primary/[0.04] to-transparent p-3.5 text-left transition hover:border-primary/40"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
                <MessageCircle className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-primary/85">
                  {isFirstTime ? "Começar agora" : "Próxima verdade · agora"}
                </span>
                <span className="mt-0.5 block text-[14px] font-semibold leading-snug text-foreground">
                  {isFirstTime
                    ? "Continue a conversa com seu mentor."
                    : "Seu reflexo tem uma nova camada esperando."}
                </span>
                <span className="mt-0.5 block text-[11.5px] text-foreground/55">
                  {getMentorDisplayName(primaryMentor)}
                </span>
              </span>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary transition group-hover:bg-primary/30">
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          </Reveal>

          {/* CONQUISTAS */}
          <Reveal as="section" className="px-5 pt-6 sm:px-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-foreground/45">
              Conquistas
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(() => {
                const marcos = [50, 100, 200, 300, 500, 1000, 2000];
                const unlockedMarcos = marcos.filter((n) => totalAnswers >= n);
                const nextLocked = marcos.find((n) => totalAnswers < n);
                const items: Array<{ label: string; unlocked: boolean; icon: typeof Trophy }> = [
                  { label: currentStage.name, unlocked: true, icon: Sparkles },
                  ...unlockedMarcos.map((n) => ({
                    label: `${n} verdades`,
                    unlocked: true,
                    icon: Trophy,
                  })),
                ];
                if (nextLocked) {
                  items.push({
                    label: `${nextLocked} verdades`,
                    unlocked: false,
                    icon: Lock,
                  });
                }
                return items;
              })().map((c) => {
                const Icon = c.icon;
                return (
                  <span
                    key={c.label}
                    className={
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition " +
                      (c.unlocked
                        ? "border-primary/30 bg-primary/[0.08] text-primary"
                        : "border-white/10 bg-white/[0.03] text-foreground/45")
                    }
                  >
                    <Icon className="h-3 w-3" />
                    {c.label}
                  </span>
                );
              })}
            </div>
          </Reveal>
          </>
          )}

          {/* ═══════════════ TAB: MENTORES ═══════════════ */}
          {activeTab === "mentores" && (
          <>
          {/* MIRROR BLOCK — premium dark com transição sutil */}
          <section className="relative overflow-hidden px-5 pt-12 pb-6 sm:px-8 sm:pt-16 sm:pb-8">
            {/* aura ambiente */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-full opacity-70"
              style={{
                background:
                  "radial-gradient(ellipse 70% 50% at 50% 0%, oklch(0.72 0.18 265 / 0.10), transparent 70%)",
              }}
            />
            <div className="relative mx-auto max-w-md text-center">
              <EvolutionGuidance
                answerCount={answerCount}
                level={level}
                toNext={toNext}
                stageName={getStage(level).name}
                mentorLabel={getMentorDisplayName(primaryMentor)}
              />
            </div>
          </section>

          {/* CARDS — Ecossistema de mentores + Conheça os perfis (antes do halo) */}
          <section className="mx-5 mb-6 space-y-3 sm:mx-8">
            <button
              type="button"
              onClick={() => setMentorsOpen(true)}
              className="group flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-r from-white/[0.04] via-white/[0.02] to-white/[0.04] px-5 py-4 text-left transition duration-300 hover:-translate-y-[1px] hover:border-primary/30 hover:bg-white/[0.06] sm:px-6"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 text-primary ring-1 ring-primary/30">
                  <primaryMentorObj.icon className="h-4 w-4" />
                  <span className="absolute -inset-0.5 -z-10 rounded-2xl bg-primary/20 blur-md opacity-60 transition group-hover:opacity-100" />
                </span>
                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-primary/80">
                    Ecossistema de mentores
                  </p>
                  <p className="truncate font-display text-sm font-medium text-foreground">
                    {getMentorDisplayName(primaryMentor)}
                  </p>
                  <p className="text-[10px] text-foreground/45">
                    {isPremium ? `${MENTORS.length} de ${MENTORS.length} mentores ativos` : `1 de ${MENTORS.length} mentores ativos`}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-foreground/55 transition group-hover:translate-x-0.5 group-hover:text-primary" />
            </button>

            <button
              type="button"
              onClick={() => setProfilesOpen(true)}
              className="group flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-r from-white/[0.04] via-white/[0.02] to-white/[0.04] px-5 py-4 text-left transition duration-300 hover:-translate-y-[1px] hover:border-primary/30 hover:bg-white/[0.06] sm:px-6"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 text-primary ring-1 ring-primary/30">
                  <Sparkles className="h-4 w-4" />
                  <span className="absolute -inset-0.5 -z-10 rounded-2xl bg-primary/20 blur-md opacity-60 transition group-hover:opacity-100" />
                </span>
                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-primary/80">
                    Conheça os perfis
                  </p>
                  <p className="truncate font-display text-sm font-medium text-foreground">
                    {profileLabel}
                  </p>
                  <p className="text-[10px] text-foreground/45">
                    8 padrões comportamentais do Mirrorly
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-foreground/55 transition group-hover:translate-x-0.5 group-hover:text-primary" />
            </button>
          </section>

          {/* HALO ORBITAL */}
          <section className="relative overflow-hidden px-5 pb-6 sm:px-8 sm:pb-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
              style={{
                background:
                  "linear-gradient(180deg, transparent, oklch(0.10 0.012 270))",
              }}
            />

            {/* Halo de mentores ao redor da foto */}
            <OrbitalHalo className="relative mx-auto flex aspect-square w-full max-w-[380px] items-center justify-center px-1 sm:max-w-[460px]">
              {/* Aura pulsante */}
              <div
                className="absolute inset-6 rounded-full opacity-50 blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle, oklch(0.72 0.18 265 / 0.40), transparent 65%)",
                  animation: "pulse-glow 5s ease-in-out infinite",
                }}
                aria-hidden="true"
              />
              {/* Foto central + progress ring (NÃO giram) */}
              <div className="relative z-10 aspect-square h-[180px] w-[180px] sm:h-[210px] sm:w-[210px]">
                {/* SVG progress ring com mesmo gradient da barra de consciência */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  className="absolute inset-0 h-full w-full -rotate-90"
                  style={{
                    // CSS vars consumed by orbital-ring-sweep keyframe
                    ["--ring-circ" as string]: `${2 * Math.PI * 46}`,
                    ["--ring-target" as string]: `${
                      2 * Math.PI * 46 * (1 - Math.max(0.02, Math.min(1, level / 100)))
                    }`,
                  }}
                >
                  <defs>
                    <linearGradient id="orbital-ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="oklch(0.72 0.18 265)" />
                      <stop offset="50%" stopColor="oklch(0.75 0.2 280)" />
                      <stop offset="100%" stopColor="oklch(0.7 0.22 300)" />
                    </linearGradient>
                  </defs>
                  {/* trilho */}
                  <circle
                    cx="50"
                    cy="50"
                    r="46"
                    fill="none"
                    stroke="oklch(1 0 0 / 0.06)"
                    strokeWidth="2.5"
                  />
                  {/* arco de progresso */}
                  <circle
                    className="orbital-progress-arc"
                    cx="50"
                    cy="50"
                    r="46"
                    fill="none"
                    stroke="url(#orbital-ring-gradient)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 46}
                    strokeDashoffset={
                      2 * Math.PI * 46 * (1 - Math.max(0.02, Math.min(1, level / 100)))
                    }
                    style={{
                      transition: "stroke-dashoffset 1200ms cubic-bezier(0.22,1,0.36,1)",
                    }}
                  />
                </svg>
                {/* Foto central (círculo perfeito) — fixa, nunca gira */}
                <div className="absolute inset-[8%] overflow-hidden rounded-full border border-white/15 shadow-[0_20px_60px_-15px_oklch(0.72_0.18_265_/_0.5)]">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={userName}
                      className="aspect-square h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[oklch(0.30_0.04_280)] to-[oklch(0.16_0.014_270)] font-display text-3xl font-semibold text-white/85">
                      {initials(userName)}
                    </div>
                  )}
                </div>
              </div>

              {/* Camada rotativa: anéis externos + ícones orbitais (giram 360°) */}
              <div className="orbital-rotator pointer-events-none absolute inset-0">
                {/* anel orbital sutil */}
                <div
                  aria-hidden="true"
                  className="absolute inset-[14%] rounded-full border border-white/[0.06]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-[6%] rounded-full border border-white/[0.04]"
                />
                {/* Ícones em órbita — perfeitamente equidistantes */}
                <div className="pointer-events-auto absolute inset-0">
              {MENTORS.map((m, i) => {
                const Icon = m.icon;
                const isPrimary = m.label === primaryMentor;
                 const angle = (i / MENTORS.length) * 360 - 90; // começa no topo
                 // raio amplo → espaço extra para labels premium completos em 2 linhas
                 const radius = 38;
                const x = 50 + radius * Math.cos((angle * Math.PI) / 180);
                const y = 50 + radius * Math.sin((angle * Math.PI) / 180);
                // Labels acima na metade superior, abaixo na inferior — evita sobreposição
                const labelAbove = y < 50;
                return (
                  <Tooltip key={m.label} delayDuration={200}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => handleMentorClick(m.label)}
                        aria-label={getMentorDisplayName(m.label)}
                        className="orbital-item absolute z-20 flex animate-fade-in flex-col items-center"
                        style={{
                          left: `${x}%`,
                          top: `${y}%`,
                          transform: "translate(-50%, -50%)",
                          animationDelay: `${i * 40}ms`,
                          animationFillMode: "both",
                        }}
                      >
                         {labelAbove && (
                           <span
                             className={
                               "orbital-label mb-2 inline-block max-w-[96px] whitespace-pre-line px-0.5 text-center text-[10px] font-normal leading-[1.25] tracking-[-0.005em] transition sm:max-w-[130px] sm:text-[11px] sm:leading-[1.3] " +
                               (isPrimary
                                 ? "text-primary font-medium"
                                 : "text-foreground/65")
                             }
                           >
                             <span className="sm:hidden">{m.mobileLabel}</span>
                             <span className="hidden sm:inline whitespace-pre-line">{m.mobileLabel}</span>
                           </span>
                         )}
                        {isPrimary ? (
                          <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-[oklch(0.65_0.22_300)] text-white shadow-[0_10px_30px_-6px_oklch(0.72_0.18_265_/_0.85)] ring-2 ring-primary/50 sm:h-12 sm:w-12 orbital-active">
                            <span
                              aria-hidden="true"
                              className="absolute -inset-1.5 -z-10 rounded-3xl bg-primary/50 blur-md animate-pulse-glow"
                            />
                            <Icon className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
                          </span>
                        ) : (
                          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-foreground/55 backdrop-blur transition hover:scale-110 active:scale-95 hover:border-primary/30 hover:bg-white/[0.08] hover:text-foreground hover:shadow-[0_0_18px_-4px_oklch(0.72_0.18_265_/_0.55)] sm:h-10 sm:w-10">
                            <Icon className="h-[14px] w-[14px] sm:h-4 sm:w-4" />
                            {!isPremium && (
                              <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[oklch(0.10_0.012_270)] bg-[oklch(0.18_0.014_270)]">
                                <Lock className="h-2 w-2 text-foreground/55" />
                              </span>
                            )}
                          </span>
                        )}
                         {!labelAbove && (
                           <span
                             className={
                               "orbital-label mt-2 inline-block max-w-[96px] whitespace-pre-line px-0.5 text-center text-[10px] font-normal leading-[1.25] tracking-[-0.005em] transition sm:max-w-[130px] sm:text-[11px] sm:leading-[1.3] " +
                               (isPrimary
                                 ? "text-primary font-medium"
                                 : "text-foreground/65")
                             }
                           >
                             <span className="sm:hidden">{m.mobileLabel}</span>
                             <span className="hidden sm:inline whitespace-pre-line">{m.mobileLabel}</span>
                           </span>
                         )}
                      </button>
                    </TooltipTrigger>
                    {!isPrimary && (
                      <TooltipContent side="top" className="text-[11px]">
                        {getMentorDisplayName(m.label)}{isPremium ? " · Tocar para ativar" : " · Premium"}
                      </TooltipContent>
                    )}
                  </Tooltip>
                );
              })}
                </div>
              </div>
            </OrbitalHalo>
          </section>

          {/* CTA FINAL — Ative todos os mentores */}
          <section className="mx-5 mb-8 sm:mx-8">
            {isPremium ? (
              <div className="text-center">
                <p className="text-[12.5px] text-foreground/65">
                  Você está usando <strong className="text-foreground">{MENTORS.length} de {MENTORS.length} mentores</strong>.
                </p>
                <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/[0.10] px-4 py-2 text-[12px] font-medium text-primary">
                  <Sparkles className="h-3.5 w-3.5" />
                  Todos os mentores ativos
                </span>
              </div>
            ) : (
              <div className="space-y-3 text-center">
                <p className="text-[12.5px] text-foreground/65">
                  Você está usando <strong className="text-foreground">1 de {MENTORS.length} mentores</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setPremiumOpen(true)}
                  className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-4 font-display text-[14.5px] font-medium text-white shadow-[0_18px_40px_-12px_oklch(0.72_0.18_265_/_0.7)] transition hover:-translate-y-[1px] active:scale-[0.99]"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, oklch(0.72 0.18 265) 0%, oklch(0.68 0.22 295) 50%, oklch(0.65 0.22 305) 100%)",
                  }}
                >
                  <span aria-hidden="true" className="pointer-events-none absolute -inset-1 -z-10 rounded-full bg-primary/40 blur-lg opacity-70 transition group-hover:opacity-100" />
                  <Sparkles className="h-4 w-4" />
                  Ative agora todos os seus mentores
                </button>
                <p className="text-[11px] text-foreground/45">
                  {MENTORS.length} mentores · evolução completa
                </p>
              </div>
            )}
          </section>
          </>
          )}

          {/* ═══════════════ TAB: REFLEXO ═══════════════ */}
          {activeTab === "reflexo" && (
          <Reveal as="section" className="px-5 pb-10 sm:px-8">
            <div className="relative overflow-hidden rounded-3xl border border-white/[0.10] bg-gradient-to-br from-[oklch(0.18_0.022_270)] via-[oklch(0.13_0.014_270)] to-[oklch(0.11_0.012_270)] p-5 shadow-[0_30px_80px_-40px_oklch(0.72_0.18_265_/_0.6),inset_0_1px_0_0_oklch(1_0_0_/_0.06)] sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[120%] -translate-x-1/2 opacity-40"
                style={{
                  background:
                    "radial-gradient(ellipse 50% 100% at 50% 0%, oklch(0.72 0.18 265 / 0.25), transparent 70%)",
                }}
              />
              {/* Header — núcleo de identidade + status do reflexo */}
              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-primary/90">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inset-0 animate-ping rounded-full bg-primary/60" />
                      <span className="relative h-2 w-2 rounded-full bg-primary" />
                    </span>
                    {totalRespostasRef.current > 0
                      ? "Reflexo em tempo real"
                      : "Espelho pronto"}
                  </div>
                </div>
                <div className="mt-3 h-px w-full bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-foreground/45">
                    Mentor ativo
                  </span>
                  {isPremium ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/[0.10] px-3 py-1.5 text-[12px] font-medium text-foreground transition hover:border-primary/55 hover:bg-primary/[0.15] focus:outline-none focus:ring-2 focus:ring-primary/40"
                          aria-label="Trocar mentor ativo"
                        >
                          <primaryMentorObj.icon className="h-3.5 w-3.5 text-primary" />
                          <span>{getMentorDisplayName(primaryMentor)}</span>
                          <ChevronDown className="h-3 w-3 opacity-70" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-72 max-h-[70vh] overflow-y-auto">
                        <DropdownMenuLabel className="text-[10px] uppercase tracking-[0.22em] text-foreground/55">
                          Trocar consciência
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {MENTORS.map((m) => {
                          const Icon = m.icon;
                          const active = m.label === primaryMentor;
                          return (
                            <DropdownMenuItem
                              key={m.label}
                              onSelect={(e) => {
                                e.preventDefault();
                                if (!active) void switchActiveMentor(m.label);
                              }}
                              className={
                                "flex items-center gap-2 cursor-pointer " +
                                (active ? "bg-primary/10 text-primary" : "")
                              }
                            >
                              <Icon className="h-3.5 w-3.5 shrink-0" />
                              <span className="flex-1 truncate text-[13px]">
                                {getMentorDisplayName(m.label)}
                              </span>
                              {active && (
                                <span className="text-[9px] uppercase tracking-[0.2em] text-primary/70">
                                  ativo
                                </span>
                              )}
                            </DropdownMenuItem>
                          );
                        })}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setMentorsOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12px] font-medium text-foreground/85"
                    >
                      <primaryMentorObj.icon className="h-3.5 w-3.5 text-primary" />
                      <span>{getMentorDisplayName(primaryMentor)}</span>
                    </button>
                  )}
                </div>
              </div>

              {/*
                NOVA EXPERIÊNCIA DE CHAT — conversa psicológica viva.
                Estrutura:
                  1. Histórico recolhível (começa fechado)
                  2. Divisor "AGORA"
                  3. Confronto ativo em destaque (única coisa em foco)
                  4. Composer compacto
                O usuário cai direto no confronto atual — sem percorrer
                quilômetros de scroll.
              */}
              {(() => {
                // Identifica o índice da mensagem do mentor que está
                // ATIVA agora (a última que casa com currentQuestion).
                // Se não houver, usa a última mensagem do mentor do log.
                let activeIdx = -1;
                for (let i = chatLog.length - 1; i >= 0; i--) {
                  const r = chatLog[i].role;
                  if (
                    (r === "mensagem" || r === "question") &&
                    currentQuestion &&
                    chatLog[i].text === currentQuestion
                  ) {
                    activeIdx = i;
                    break;
                  }
                }
                if (activeIdx === -1) {
                  for (let i = chatLog.length - 1; i >= 0; i--) {
                    const r = chatLog[i].role;
                    if (r === "mensagem" || r === "question" || r === "insight" || r === "ai") {
                      activeIdx = i;
                      break;
                    }
                  }
                }
                // Separa em: histórico antigo, última resposta do usuário
                // (continuidade visual), e o confronto ativo do mentor.
                let lastUserIdx = -1;
                if (activeIdx > 0) {
                  for (let i = activeIdx - 1; i >= 0; i--) {
                    if (chatLog[i].role === "user") {
                      lastUserIdx = i;
                      break;
                    }
                  }
                }
                const historyEndIdx =
                  lastUserIdx >= 0 ? lastUserIdx : activeIdx >= 0 ? activeIdx : chatLog.length;
                const historyMessages = chatLog.slice(0, historyEndIdx);
                const lastUserMsg = lastUserIdx >= 0 ? chatLog[lastUserIdx] : null;
                const activeMsg = activeIdx >= 0 ? chatLog[activeIdx] : null;
                const totalTruths = totalRespostasRef.current;
                const hasHistory = historyMessages.length > 0;

                const renderBubble = (msg: ChatMessage, i: number) => {
                  if (msg.role === "user") {
                    return (
                      <div key={i} className="flex animate-fade-in justify-end">
                        <div className="flex max-w-[78%] flex-col items-end gap-0.5">
                          <div className={`rounded-2xl rounded-tr-sm border border-primary/35 bg-primary/[0.16] px-3.5 py-2 text-[13px] leading-snug text-foreground/95 ${pulseUserMsgIdx === i ? "animate-truth-pulse" : ""}`}>
                            {msg.text}
                          </div>
                          {msg.ts && (
                            <span className="px-1 text-[10px] tabular-nums text-foreground/30">
                              {formatChatTime(msg.ts)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  }
                  // mentor (question | mensagem | insight | ai)
                  return (
                    <div key={i} className="flex animate-fade-in justify-start">
                      <div className="flex max-w-[88%] flex-col items-start gap-0.5">
                        <div className="rounded-2xl rounded-tl-sm border border-white/[0.08] bg-white/[0.035] px-3.5 py-2.5 text-[13px] leading-snug text-foreground/85">
                          <div className="space-y-1.5">
                            {msg.text.split(/\n\s*\n/).map((para, idx) => (
                              <p key={idx}>{para.trim()}</p>
                            ))}
                          </div>
                        </div>
                        {msg.ts && (
                          <span className="px-1 text-[10px] tabular-nums text-foreground/30">
                            {formatChatTime(msg.ts)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                };

                return (
                  <>
                    {/* 1. HISTÓRICO RECOLHÍVEL */}
                    {hasHistory && (
                      <div className="mt-6">
                        <button
                          type="button"
                          onClick={() => setChatHistoryOpen((v) => !v)}
                          className="group flex w-full items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-3 py-2.5 text-left transition-all hover:border-primary/30 hover:bg-white/[0.04]"
                          aria-expanded={chatHistoryOpen}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <History className="h-3.5 w-3.5 shrink-0 text-primary/80" />
                            <span className="truncate text-[12.5px] font-medium text-foreground/90">
                              Histórico de respostas
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className="whitespace-nowrap rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10.5px] tabular-nums text-foreground/65">
                              {totalTruths} {totalTruths === 1 ? "verdade" : "verdades"}
                            </span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 text-foreground/45 transition-transform ${chatHistoryOpen ? "rotate-180" : ""}`}
                            />
                          </div>
                        </button>

                        {chatHistoryOpen && (
                          <div
                            ref={chatScrollRef}
                            className="relative mt-3 max-h-[42vh] space-y-3 overflow-y-auto rounded-2xl border border-white/[0.05] bg-black/20 p-3 pr-2"
                            style={{
                              maskImage:
                                "linear-gradient(to bottom, transparent 0, black 16px, black calc(100% - 8px), transparent 100%)",
                              WebkitMaskImage:
                                "linear-gradient(to bottom, transparent 0, black 16px, black calc(100% - 8px), transparent 100%)",
                            }}
                          >
                            {totalTruths > historyMessages.filter((m) => m.role === "user").length && (
                              <p className="py-1 text-center text-[11px] font-medium text-primary/80">
                                ↑ {totalTruths} {totalTruths === 1 ? "verdade registrada" : "verdades registradas"} no espelho
                              </p>
                            )}
                            {historyMessages.map((m, i) => renderBubble(m, i))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* 2. DIVISOR "AGORA" */}
                    {activeMsg && (hasHistory || lastUserMsg) && (
                      <div className="mt-6 flex items-center gap-3">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/[0.10]" />
                        <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-foreground/40">
                          Agora
                        </span>
                        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/[0.10]" />
                      </div>
                    )}

                    {/* 3a. ÚLTIMA RESPOSTA DO USUÁRIO — continuidade visual */}
                    {lastUserMsg && (
                      <div className="mt-4 flex animate-fade-in justify-end">
                        <div className="flex max-w-[82%] flex-col items-end gap-1">
                          <span className="px-1 text-[9px] font-medium uppercase tracking-[0.22em] text-foreground/35">
                            Você respondeu
                          </span>
                          <div className="rounded-2xl rounded-tr-sm border border-primary/40 bg-primary/[0.14] px-4 py-2.5 text-[13.5px] leading-snug text-foreground/95">
                            {lastUserMsg.text}
                          </div>
                          {lastUserMsg.ts && (
                            <span className="px-1 text-[10px] tabular-nums text-foreground/30">
                              {formatChatTime(lastUserMsg.ts)}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* 3b. CONFRONTO ATIVO EM DESTAQUE */}
                    {activeMsg ? (
                      <div className={`relative mt-4 overflow-hidden rounded-2xl border border-primary/35 border-l-[3px] border-l-primary/80 bg-gradient-to-br from-primary/[0.10] via-white/[0.025] to-white/[0.01] px-4 py-4 shadow-[0_18px_60px_-28px_oklch(0.72_0.18_265_/_0.65)] sm:px-5 sm:py-5 ${pendingAi !== null ? "animate-fade-in" : ""}`}>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-primary">
                            <HelpCircle className="h-3 w-3" />
                            Confronto ativo · Agora
                          </span>
                        </div>
                        <div className="mt-3 space-y-2 text-[15px] font-medium leading-relaxed text-foreground sm:text-[16px]">
                          {(pendingAi !== null ? revealedText : activeMsg.text)
                            .split(/\n\s*\n/)
                            .map((para, idx) => (
                              <p key={idx}>{para.trim()}</p>
                            ))}
                          {pendingAi !== null && (
                            <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-primary/80 align-middle" />
                          )}
                        </div>
                        {activeMsg.ts && pendingAi === null && (
                          <div className="mt-3 text-[10px] tabular-nums text-foreground/35">
                            {formatChatTime(activeMsg.ts)}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mt-6">
                        {(sendingDaily || loadingNextQuestion) ? (
                          <ThinkingBubble mentorShort={primaryMentorObj.short} />
                        ) : (
                          <p className="py-6 text-center text-sm text-foreground/45">
                            Seu reflexo está esperando a primeira verdade…
                          </p>
                        )}
                      </div>
                    )}
                    {activeMsg && (sendingDaily || loadingNextQuestion) && pendingAi === null && (
                      <div className="mt-4">
                        <ThinkingBubble mentorShort={primaryMentorObj.short} />
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </>
                );
              })()}

              {/* 4. COMPOSER COMPACTO — ativo, premium, perceptível */}
              <div className="relative mt-5 rounded-full border border-primary/30 bg-[oklch(0.13_0.022_270)] px-4 py-2 shadow-[0_0_0_1px_oklch(0.72_0.18_265_/_0.08),0_8px_28px_-12px_oklch(0.72_0.18_265_/_0.45)] transition-all duration-300 focus-within:border-primary/70 focus-within:bg-[oklch(0.15_0.024_270)] focus-within:shadow-[0_0_0_4px_oklch(0.72_0.18_265_/_0.14),0_12px_38px_-10px_oklch(0.72_0.18_265_/_0.55)]">
                <Textarea
                  ref={composerRef}
                  value={dailyAnswer}
                  onChange={(e) => setDailyAnswer(e.target.value)}
                  placeholder={
                    totalRespostasRef.current > 0
                      ? "Continue o diálogo com seu reflexo…"
                      : "Diga a verdade — sem rodeios…"
                  }
                  rows={1}
                  className="min-h-[40px] max-h-[140px] resize-none border-0 bg-transparent p-0 text-[14.5px] leading-relaxed text-foreground placeholder:text-foreground/60 shadow-none focus-visible:ring-0"
                  disabled={sendingDaily || !currentQuestion}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendDaily();
                    }
                  }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-[10px] text-foreground/35">
                  Enter envia · Shift+Enter nova linha
                </span>
                <button
                  type="button"
                  onClick={handleSendDaily}
                  disabled={sendingDaily || !dailyAnswer.trim() || !currentQuestion}
                  className="group relative inline-flex h-10 items-center gap-2 overflow-hidden rounded-full px-4 text-[13px] font-semibold text-white shadow-[0_8px_24px_-8px_oklch(0.72_0.18_265_/_0.7)] transition-all duration-300 hover:shadow-[0_12px_28px_-6px_oklch(0.72_0.18_265_/_0.85)] hover:-translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:translate-y-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(110deg, oklch(0.72 0.18 265) 0%, oklch(0.7 0.2 290) 100%)",
                  }}
                >
                  {sendingDaily ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Enviando
                    </>
                  ) : (
                    <>
                      Responder
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </div>
              {dailyError && (
                <p className="mt-2 text-xs text-destructive">{dailyError}</p>
              )}
            </div>
          </Reveal>
          )}

          {/* ═══════════════ TAB: INÍCIO (continuação) ═══════════════ */}
          {activeTab === "inicio" && (
          <>
          {/* Bloco intencionalmente vazio — conteúdo do Início agora vive
              no header acima (saudação, nível, stats, CTA, conquistas).
              Mantemos o wrapper para preservar a anatomia das abas. */}
          </>
          )}
        </div>

        {/* Drawer Histórico */}
        {/* Drawer Mentores */}
        <MentorsDrawer
          open={mentorsOpen}
          onOpenChange={setMentorsOpen}
          mentors={MENTORS}
          primaryMentor={primaryMentor}
          isPremium={isPremium}
          onSwitchMentor={(label) => {
            // Premium: troca real e sincronizada (single source of truth).
            void switchActiveMentor(label);
            setMentorsOpen(false);
          }}
          onLockedClick={(label) => {
            setMentorsOpen(false);
            setLockedMentor(label);
          }}
          onUpgrade={() => {
            setMentorsOpen(false);
            setLockedMentor(null);
            setPremiumOpen(true);
          }}
        />
        {/* Drawer Perfis do Espelho */}
        <ProfilesDrawer
          open={profilesOpen}
          onOpenChange={setProfilesOpen}
          dominante={profileLabel}
        />
        {/* Drawer Rankings */}
        <RankingsDrawer
          open={rankingsOpen}
          onOpenChange={setRankingsOpen}
          userId={appAccess.resolvedUserId}
          activeMentor={primaryMentor}
        />
        {/* Drawer Histórico */}
        <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
          <SheetContent
            side="right"
            className="w-full overflow-y-auto border-white/10 bg-[oklch(0.10_0.012_270)] sm:max-w-md"
          >
            <SheetHeader>
              <SheetTitle className="font-display text-xl">Histórico</SheetTitle>
            </SheetHeader>
            <div className="mt-6">
              <p className="text-[10px] uppercase tracking-[0.18em] text-foreground/45">
                Suas respostas diárias
              </p>
              {history.length === 0 ? (
                <p className="mt-3 text-sm text-foreground/55">
                  Suas respostas vão aparecer aqui.
                </p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {history.map((entry, idx) => (
                    <li
                      key={`${entry.date}-${idx}`}
                      className="rounded-xl border border-white/8 bg-white/[0.03] p-3"
                    >
                      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-foreground/40">
                        <span>Dia</span>
                        <span>{formatShortDate(entry.date)}</span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-foreground/90">
                        {truncate(entry.question, 100)}
                      </p>
                      <p className="mt-1 text-xs text-foreground/60">
                        Você: {truncate(entry.answer, 140)}
                      </p>
                      {entry.aiResponse && (
                        <p className="mt-1 text-xs text-primary/80">
                          IA: {truncate(cleanText(entry.aiResponse), 160)}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              {stored && Object.keys(stored.answers).length > 0 && (
                <div className="mt-6 border-t border-white/5 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowPhases((s) => !s)}
                    className="flex w-full items-center justify-between text-xs text-foreground/60 transition hover:text-foreground/90"
                  >
                    <span>Respostas das 3 fases iniciais</span>
                    <ChevronDown
                      className={
                        "h-3.5 w-3.5 transition " + (showPhases ? "rotate-180" : "")
                      }
                    />
                  </button>
                  {showPhases && (
                    <div className="mt-3 space-y-2">
                      {Object.entries(stored.answers).map(([key, value]) => (
                        <div
                          key={key}
                          className="rounded-lg border border-white/5 bg-white/[0.02] p-3"
                        >
                          <div className="text-[10px] uppercase tracking-[0.16em] text-foreground/50">
                            {labelForAnswerKey(key)}
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-foreground/80">
                            {value}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>

        {/* Drawer Evolução */}
        <Sheet open={evolutionOpen} onOpenChange={setEvolutionOpen}>
          <SheetContent
            side="right"
            className="w-full overflow-y-auto border-white/10 bg-[oklch(0.10_0.012_270)] sm:max-w-md"
          >
            <SheetHeader>
              <SheetTitle className="font-display text-xl">Evolução</SheetTitle>
            </SheetHeader>
            <div className="mt-6 space-y-5">
              <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-foreground/45">
                  <span>Nível de Consciência</span>
                  <span className="rounded-full border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[9px] tracking-[0.14em] text-primary">
                    {level} / 100
                  </span>
                </div>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="font-display text-5xl font-semibold tracking-tight tabular-nums">
                    {level}
                  </span>
                  <span className="text-sm text-foreground/55">/ 100</span>
                </div>
                <p className="mt-2 text-sm text-foreground/70">
                  Você já encarou {totalAnswers}{" "}
                  {totalAnswers === 1 ? "verdade" : "verdades"}.
                </p>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-primary/60 transition-all"
                    style={{ width: `${level}%` }}
                  />
                </div>
                <div className="mt-4">
                  <StageNarrativeCard level={level} />
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {toNext > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-foreground/65">
                      Faltam {toNext} {toNext === 1 ? "verdade" : "verdades"} para o nível {level + 1}
                    </span>
                  )}
                </div>
                <p className="mt-4 rounded-xl border border-primary/15 bg-primary/[0.04] px-3 py-2 text-[11px] leading-relaxed text-foreground/65">
                  <Lock className="mr-1.5 inline h-3 w-3 text-primary/70" />
                  Ao alcançar <strong className="text-foreground/90">100/100</strong>, o
                  <strong className="text-foreground/90"> modo de conversa livre</strong> com
                  seu reflexo é desbloqueado. A progressão fica mais difícil em níveis altos —
                  cada avanço pede mais profundidade.
                </p>
              </section>

              <Card
                eyebrow="Seu próximo movimento"
                icon={<ArrowRight className="h-3 w-3" />}
                accent
              >
                Defina hoje, em 1 frase, o que você decide até sexta.
              </Card>

              <Card
                eyebrow="Insight baseado em você"
                icon={<Sparkles className="h-3 w-3" />}
              >
                {insightText}
              </Card>

              <Card eyebrow="O que você está evitando" icon={<EyeOff className="h-3 w-3" />}>
                Tomar a decisão sobre sair ou ficar — há 3 semanas.
              </Card>

              <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-foreground/45">
                  <FileText className="h-3 w-3" />
                  Relatório mensal
                </div>
                <p className="mt-2 text-sm leading-relaxed text-foreground/75">
                  Um retrato completo da sua evolução, todo mês.
                </p>
                <button
                  type="button"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background transition hover:opacity-90"
                >
                  Gerar relatório
                  <ArrowRight className="h-3 w-3" />
                </button>
              </section>
            </div>
          </SheetContent>
        </Sheet>

        {/* Drawer Perfil */}
        <Sheet open={profileOpen} onOpenChange={setProfileOpen}>
          <SheetContent
            side="right"
            className="w-full overflow-y-auto border-white/10 bg-[oklch(0.10_0.012_270)] sm:max-w-md"
          >
            <SheetHeader>
              <SheetTitle className="font-display text-xl">Perfil</SheetTitle>
            </SheetHeader>
            <div className="mt-6 space-y-5">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <button
                    type="button"
                    onClick={handleAvatarPick}
                    disabled={uploadingAvatar}
                    aria-label="Trocar foto"
                    className="group relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-white/[0.06] transition hover:border-primary/40 disabled:opacity-60"
                  >
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={userName}
                        className="aspect-square h-full w-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-xl font-semibold text-foreground/80">
                        {initials(userName)}
                      </span>
                    )}
                    <span className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 transition group-hover:opacity-100">
                      {uploadingAvatar ? (
                        <Loader2 className="h-4 w-4 animate-spin text-white" />
                      ) : (
                        <Camera className="h-4 w-4 text-white" />
                      )}
                    </span>
                    {uploadingAvatar && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/55">
                        <Loader2 className="h-4 w-4 animate-spin text-white" />
                      </span>
                    )}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg font-semibold text-foreground">
                    {toShortDisplayName(userName) || userName}
                  </p>
                  <p className="truncate text-xs text-foreground/55">
                    {session.user.email ?? "—"}
                  </p>
                  <button
                    type="button"
                    onClick={handleAvatarPick}
                    disabled={uploadingAvatar}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] text-primary/90 transition hover:text-primary disabled:opacity-60"
                  >
                    <Camera className="h-3 w-3" />
                    {uploadingAvatar ? "Enviando…" : "Trocar foto"}
                  </button>
                </div>
              </div>

              <section className="rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/[0.10] to-transparent p-5">
                <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-primary">
                  <Sparkles className="h-3 w-3" />
                  Seu mentor
                </div>
                <p className="mt-2 font-display text-base font-semibold text-foreground">
                  {getMentorDisplayName(primaryMentor)}
                </p>
                <p className="mt-1 text-xs text-foreground/60">
                  Identificado a partir do seu Espelho Inicial.
                </p>
              </section>

              {stored?.apiResponse && (
                <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                  <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-foreground/45">
                    <Sparkles className="h-3 w-3" />
                    Seu Espelho Inicial
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground/85">
                    {cleanText(stored.apiResponse)}
                  </p>
                </section>
              )}

              {/* Editar nome */}
              <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-foreground/50">
                    <User className="h-3 w-3" />
                    Nome
                  </div>
                  {!editingName && (
                    <button
                      type="button"
                      onClick={() => {
                        setNameDraft(userName);
                        setEditingName(true);
                      }}
                      className="inline-flex items-center gap-1 text-xs text-foreground/60 hover:text-foreground"
                    >
                      <Pencil className="h-3 w-3" />
                      Editar
                    </button>
                  )}
                </div>
                {editingName ? (
                  <div className="mt-3 space-y-2">
                    <Input
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      placeholder="Seu nome"
                      className="bg-white/[0.04]"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleSaveName}
                        disabled={savingName}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-foreground px-3 py-2 text-xs font-medium text-background disabled:opacity-50"
                      >
                        {savingName ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                        Salvar
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingName(false)}
                        className="rounded-full border border-white/10 px-3 py-2 text-xs text-foreground/60 hover:text-foreground"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-foreground/85">{userName}</p>
                )}
              </section>

              {/* Username público (handle exibido nos rankings) */}
              <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-foreground/50">
                    <Sparkles className="h-3 w-3" />
                    Username público
                  </div>
                  {!editingUsername && (
                    <button
                      type="button"
                      onClick={() => {
                        setUsernameDraft(savedUsername ?? "");
                        setEditingUsername(true);
                      }}
                      className="inline-flex items-center gap-1 text-xs text-foreground/60 hover:text-foreground"
                    >
                      <Pencil className="h-3 w-3" />
                      {savedUsername ? "Editar" : "Definir"}
                    </button>
                  )}
                </div>
                {editingUsername ? (
                  <div className="mt-3 space-y-2">
                    <Input
                      value={usernameDraft}
                      onChange={(e) => setUsernameDraft(e.target.value)}
                      placeholder="seu.username"
                      maxLength={24}
                      className="bg-white/[0.04]"
                    />
                    <p className="text-[11px] text-foreground/45">
                      3–24 caracteres · letras, números, . _ - · usado nos rankings no lugar do seu nome real
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleSaveUsername}
                        disabled={savingUsername}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-foreground px-3 py-2 text-xs font-medium text-background disabled:opacity-50"
                      >
                        {savingUsername ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                        Salvar
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingUsername(false)}
                        className="rounded-full border border-white/10 px-3 py-2 text-xs text-foreground/60 hover:text-foreground"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-foreground/85">
                    {savedUsername ? (
                      <span className="font-mono text-foreground/90">@{savedUsername}</span>
                    ) : (
                      <span className="text-foreground/45">
                        Use seu nome real ou defina um username único.
                      </span>
                    )}
                  </p>
                )}
              </section>

              {/* Trocar / definir senha (e-mail/senha e Google) */}
              <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-foreground/50">
                      <KeyRound className="h-3 w-3" />
                      Senha
                    </div>
                    {!editingPassword && (
                      <button
                        type="button"
                        onClick={() => setEditingPassword(true)}
                        className="inline-flex items-center gap-1 text-xs text-foreground/60 hover:text-foreground"
                      >
                        <Pencil className="h-3 w-3" />
                        {isGoogleUser ? "Definir" : "Trocar"}
                      </button>
                    )}
                  </div>
                  {isGoogleUser && !editingPassword && (
                    <p className="mt-2 text-[11px] leading-relaxed text-foreground/55">
                      Você entra com Google. Definir uma senha permite também
                      acessar por e-mail e senha como backup.
                    </p>
                  )}
                  {editingPassword && (
                    <div className="mt-3 space-y-2">
                      <Input
                        type="password"
                        value={passwordDraft}
                        onChange={(e) => setPasswordDraft(e.target.value)}
                        placeholder={isGoogleUser ? "Definir senha" : "Nova senha"}
                        className="bg-white/[0.04]"
                      />
                      <Input
                        type="password"
                        value={passwordConfirm}
                        onChange={(e) => setPasswordConfirm(e.target.value)}
                        placeholder="Confirmar senha"
                        className="bg-white/[0.04]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleSavePassword}
                          disabled={savingPassword}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-foreground px-3 py-2 text-xs font-medium text-background disabled:opacity-50"
                        >
                          {savingPassword ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                          Salvar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPassword(false);
                            setPasswordDraft("");
                            setPasswordConfirm("");
                          }}
                          className="rounded-full border border-white/10 px-3 py-2 text-xs text-foreground/60 hover:text-foreground"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}
                  {!editingPassword && (
                    <button
                      type="button"
                      onClick={handleSendPasswordReset}
                      disabled={sendingReset}
                      className="mt-3 inline-flex items-center gap-1 text-[11px] text-foreground/55 transition hover:text-foreground/85 disabled:opacity-50"
                    >
                      {sendingReset ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <KeyRound className="h-3 w-3" />
                      )}
                      Esqueci minha senha · enviar link por e-mail
                    </button>
                  )}
              </section>

              <div className="grid grid-cols-2 gap-3">
                <ProfileStat
                  icon={<Sparkles className="h-3 w-3" />}
                  label="Nível"
                  value={`${level} / 100`}
                />
                <ProfileStat
                  icon={<MessageCircle className="h-3 w-3" />}
                  label="Verdades"
                  value={String(totalAnswers)}
                />
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-foreground/75 transition hover:border-white/25 hover:text-foreground"
              >
                <LogOut className="h-4 w-4" />
                Sair
              </button>
            </div>
          </SheetContent>
        </Sheet>

        {/* Mentor bloqueado */}
        <Sheet
          open={lockedMentor !== null}
          onOpenChange={(o) => {
            if (!o) setLockedMentor(null);
          }}
        >
          <SheetContent
            side="bottom"
            className="border-white/10 bg-[oklch(0.10_0.012_270)] sm:max-w-lg sm:rounded-t-2xl"
          >
            <div className="mx-auto max-w-md py-2">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/30 to-primary/10 ring-1 ring-primary/30">
                {lockedMentorIcon ? (
                  (() => {
                    const Icon = lockedMentorIcon;
                    return <Icon className="h-7 w-7 text-primary" />;
                  })()
                ) : (
                  <Lock className="h-6 w-6 text-primary" />
                )}
              </div>
              <h3 className="mt-4 text-center font-display text-lg font-semibold">
                {lockedMentor ? getMentorDisplayName(lockedMentor) : ""}
              </h3>
              <p className="mt-1 text-center text-[11px] uppercase tracking-[0.2em] text-primary/80">
                Mentor premium · Aguardando ativação
              </p>
              <p className="mx-auto mt-2 max-w-sm text-center text-sm leading-relaxed text-foreground/65">
                Cada mentor revela uma camada diferente da sua evolução. Ao ativar o modo completo, você desbloqueia os 12 espelhos e expande sua consciência sem limites.
              </p>
              <div className="mt-6 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLockedMentor(null);
                    setPremiumOpen(true);
                  }}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-foreground text-sm font-medium text-background transition hover:opacity-90"
                >
                  Ativar plano completo
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (lockedMentor) {
                      setPrimaryMentorState(lockedMentor);
                      setPrimaryMentor(lockedMentor);
                      toast.success(`${getMentorDisplayName(lockedMentor)} agora é seu foco`);
                    }
                    setLockedMentor(null);
                  }}
                  className="text-xs text-foreground/55 transition hover:text-foreground/85"
                >
                  Trocar meu foco para este mentor
                </button>
              </div>
            </div>
          </SheetContent>
        </Sheet>

        {/* Drawer Relatório Mensal */}
        <Sheet open={reportOpen} onOpenChange={setReportOpen}>
          <SheetContent
            side="right"
            className="w-full overflow-y-auto border-white/10 bg-[oklch(0.10_0.012_270)] sm:max-w-md print:max-w-full print:border-0 print:bg-white print:text-black"
          >
            <SheetHeader>
              <SheetTitle className="font-display text-xl">Relatório Mensal</SheetTitle>
            </SheetHeader>
            <div className="sticky top-0 z-10 -mx-6 mt-3 border-b border-white/5 bg-[oklch(0.10_0.012_270)]/95 px-6 py-3 backdrop-blur print:hidden">
              <button
                type="button"
                onClick={handleDownloadReport}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary via-primary to-[oklch(0.68_0.22_300)] px-4 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_oklch(0.72_0.18_265_/_0.7)] transition hover:brightness-110"
              >
                <Download className="h-4 w-4" />
                Baixar relatório (PDF)
              </button>
            </div>
            <div id="mirrorly-report" className="mt-6 space-y-5 print:text-black">
              <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 print:border-black/15 print:bg-white">
                <p className="text-[10px] uppercase tracking-[0.18em] text-foreground/45 print:text-black/60">
                  Resumo geral
                </p>
                <p className="mt-2 font-display text-base text-foreground print:text-black">
                  {toShortDisplayName(userName) || userName}
                </p>
                <p className="text-xs text-foreground/55 print:text-black/60">
                  {session.user.email ?? "—"}
                </p>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-foreground/45 print:text-black/60">
                      Nível
                    </p>
                    <p className="font-display text-2xl font-semibold tabular-nums">
                      {level}
                      <span className="text-sm text-foreground/55 print:text-black/55">/100</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-foreground/45 print:text-black/60">
                      Verdades
                    </p>
                    <p className="font-display text-2xl font-semibold tabular-nums">
                      {totalAnswers}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-foreground/45 print:text-black/60">
                      Estágio
                    </p>
                    <p className="font-display text-base font-semibold print:text-black">
                      {getStage(level).name}
                    </p>
                    <p className="mt-0.5 text-[10px] italic text-foreground/55 print:text-black/60">
                      {getStage(level).tagline}
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/[0.10] to-transparent p-5 print:border-black/15 print:bg-white">
                <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-primary print:text-black/70">
                  <Sparkles className="h-3 w-3" />
                  Mentor principal
                </div>
                <p className="mt-2 font-display text-base font-semibold text-foreground print:text-black">
                  {getMentorDisplayName(primaryMentor)}
                </p>
                <p className="mt-1 text-xs text-foreground/60 print:text-black/60">
                  Perfil identificado: {profileLabel}
                </p>
              </section>

              {stored?.apiResponse && (
                <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 print:border-black/15 print:bg-white">
                  <div className="text-[10px] uppercase tracking-[0.18em] text-foreground/45 print:text-black/60">
                    Espelho inicial
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground/85 print:text-black">
                    {cleanText(stored.apiResponse)}
                  </p>
                </section>
              )}

              {/* Perfis identificados — dominante + secundário */}
              {(() => {
                const dom = getProfileEntry(dbProfile ?? profileLabel);
                const sec = getProfileEntry(dbProfileSecondary);
                if (!dom && !sec) return null;
                return (
                  <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 print:border-black/15 print:bg-white">
                    <div className="text-[10px] uppercase tracking-[0.18em] text-foreground/45 print:text-black/60">
                      Perfis identificados
                    </div>
                    {dom && (
                      <div className="mt-3">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-primary/85 print:text-black/70">
                          Perfil dominante
                        </p>
                        <p className="mt-1 font-display text-base font-semibold text-foreground print:text-black">
                          {dom.label}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-foreground/70 print:text-black/75">
                          {dom.mini}
                        </p>
                        <p className="mt-1 text-[11px] italic text-foreground/55 print:text-black/60">
                          Padrão psicológico: {dom.padrao}
                        </p>
                      </div>
                    )}
                    {sec && (
                      <div className="mt-4 border-t border-white/8 pt-3 print:border-black/10">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-foreground/55 print:text-black/70">
                          Perfil secundário
                        </p>
                        <p className="mt-1 font-display text-base font-semibold text-foreground print:text-black">
                          {sec.label}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-foreground/70 print:text-black/75">
                          {sec.mini}
                        </p>
                        <p className="mt-1 text-[11px] italic text-foreground/55 print:text-black/60">
                          Padrão psicológico: {sec.padrao}
                        </p>
                      </div>
                    )}
                    <p className="mt-4 rounded-xl border border-primary/20 bg-primary/[0.06] p-3 text-[11px] leading-relaxed text-foreground/75 print:border-black/15 print:bg-white print:text-black/75">
                      Seu desenvolvimento dentro do Mirrorly é contínuo.
                      Conforme suas respostas, confrontos e evolução emocional
                      mudam, seu perfil dominante também pode evoluir.
                      Avisaremos você quando identificarmos uma mudança
                      significativa no seu perfil.
                    </p>
                  </section>
                );
              })()}

              <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 print:border-black/15 print:bg-white">
                <div className="text-[10px] uppercase tracking-[0.18em] text-foreground/45 print:text-black/60">
                  Suas últimas respostas
                </div>
                {history.length === 0 ? (
                  <p className="mt-3 text-sm text-foreground/55 print:text-black/60">
                    Você ainda não tem respostas registradas neste mês.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {history.slice(0, 30).map((entry, i) => (
                      <li
                        key={`${entry.date}-${i}`}
                        className="rounded-xl border border-white/8 bg-white/[0.02] p-3 print:border-black/10 print:bg-white"
                      >
                        <div className="text-[10px] uppercase tracking-[0.16em] text-foreground/45 print:text-black/60">
                          {formatShortDate(entry.date)}
                        </div>
                        <p className="mt-1 text-sm font-medium text-foreground/90 print:text-black">
                          {truncate(entry.question, 120)}
                        </p>
                        <p className="mt-1 text-xs text-foreground/65 print:text-black/70">
                          Você: {truncate(entry.answer, 200)}
                        </p>
                        {entry.aiResponse && (
                          <p className="mt-1 text-xs italic text-primary/80 print:text-black/70">
                            Mentor: {truncate(cleanText(entry.aiResponse), 220)}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <div className="mt-6 flex gap-2 print:hidden">
              <button
                type="button"
                onClick={handleDownloadReport}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-4 py-3 text-sm font-medium text-background transition hover:opacity-90"
              >
                <Download className="h-4 w-4" />
                Baixar relatório (PDF)
              </button>
            </div>
          </SheetContent>
        </Sheet>

        {/* Modal Premium — formulário interno (sem sair do app) */}
        <PremiumUpgradeDialog
          open={premiumOpen}
          onOpenChange={setPremiumOpen}
          defaultName={userName !== "Você" ? userName : ""}
          defaultEmail={session?.user.email ?? ""}
        />

        {/* Bottom nav fixa — navegação principal estilo app nativo */}
        <AppBottomNav active={activeTab} onChange={setActiveTab} />
      </div>
    </TooltipProvider>
  );
}

// ─── Subcomponentes ──────────────────────────────────────────────────────────

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/8 bg-white/[0.03] text-foreground/70 transition hover:border-white/20 hover:text-foreground"
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}

function AiBubble({ text, typing = false, ts }: { text: string; typing?: boolean; ts?: string }) {
  return (
    <div className="flex animate-fade-in items-start gap-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 font-display text-xs font-semibold text-primary">
        M
      </div>
      <div className="flex max-w-[85%] flex-col items-start gap-1">
        <div className="rounded-2xl rounded-tl-sm border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm leading-relaxed text-foreground/90">
          {text}
          {typing && (
            <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 animate-pulse bg-primary/80" />
          )}
        </div>
        {ts && !typing && (
          <span className="px-1 text-[10px] tabular-nums text-foreground/35">
            {formatChatTime(ts)}
          </span>
        )}
      </div>
    </div>
  );
}

function ThinkingBubble({ mentorShort }: { mentorShort?: string }) {
  return (
    <div className="flex animate-fade-in items-start gap-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 font-display text-xs font-semibold text-primary">
        {(mentorShort ?? "M").charAt(0)}
      </div>
      <div className="rounded-2xl rounded-tl-sm border border-primary/20 bg-white/[0.04] px-4 py-3">
        {mentorShort && (
          <div className="mb-1 text-[9px] font-medium uppercase tracking-[0.22em] text-primary/80">
            Seu espelho está enxergando…
          </div>
        )}
        <div className="flex gap-1.5">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary/60 [animation-delay:0ms]" />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary/60 [animation-delay:200ms]" />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary/60 [animation-delay:400ms]" />
        </div>
      </div>
    </div>
  );
}

function Card({
  eyebrow,
  icon,
  children,
  accent = false,
}: {
  eyebrow: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={
        "rounded-2xl p-5 " +
        (accent
          ? "border border-primary/30 bg-gradient-to-br from-primary/10 to-transparent"
          : "border border-white/10 bg-white/[0.04]")
      }
    >
      <div
        className={
          "inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] " +
          (accent ? "text-primary" : "text-foreground/45")
        }
      >
        {icon}
        {eyebrow}
      </div>
      <p className="mt-2.5 text-sm leading-relaxed text-foreground/90">{children}</p>
    </div>
  );
}

function ProfileStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-foreground/50">
        {icon}
        {label}
      </div>
      <p className="mt-1 truncate text-sm font-medium text-foreground/90">{value}</p>
    </div>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const PHASE_THEMES: Array<{ keys: RegExp; phrase: string; desire: string }> = [
  {
    keys: /\b(fam[ií]lia|filh[oa]|esposa|marido|m[aã]e|pai|casa)\w*/i,
    phrase: "vive pela sua família",
    desire: "gostaria de fazer mais por você",
  },
  {
    keys: /\b(trabalho|emprego|carreira|chefe|empresa)\w*/i,
    phrase: "se entrega ao trabalho",
    desire: "sente que perdeu o sentido pessoal",
  },
  {
    keys: /\b(dinheiro|grana|sal[aá]rio|d[ií]vida|finan[cç]a)\w*/i,
    phrase: "está pressionado pelo dinheiro",
    desire: "quer recuperar a paz e o controle",
  },
  {
    keys: /\b(medo|ansiedad|preocupa|inseguran|p[aâ]nico)\w*/i,
    phrase: "carrega muito medo",
    desire: "quer agir sem se travar",
  },
  {
    keys: /\b(prop[oó]sito|sentido|miss[aã]o|chamado)\w*/i,
    phrase: "busca um propósito mais claro",
    desire: "quer enxergar para onde está indo",
  },
  {
    keys: /\b(sozinh[oa]|solid[aã]o|ningu[eé]m)\w*/i,
    phrase: "se sente sozinho na jornada",
    desire: "quer ser visto e compreendido",
  },
];

function summarizePhases(stored: StoredMirrorlySession | null): string {
  if (!stored) {
    return "Você compartilhou suas verdades. Agora vamos olhá-las juntos.";
  }
  const corpus = Object.values(stored.answers ?? {}).join(" ");
  if (!corpus.trim()) {
    return "Você compartilhou suas verdades. Agora vamos olhá-las juntos.";
  }
  for (const theme of PHASE_THEMES) {
    if (theme.keys.test(corpus)) {
      return `Na nossa última conversa você disse que ${theme.phrase}, mas ${theme.desire}.`;
    }
  }
  // Fallback: usa primeira resposta significativa
  const first = Object.values(stored.answers).find((v) => v && v.trim().length > 8);
  if (first) {
    return `Na nossa última conversa você disse: "${truncate(first, 120)}".`;
  }
  return "Você compartilhou suas verdades. Agora vamos olhá-las juntos.";
}

function labelForAnswerKey(key: string): string {
  const map: Record<string, string> = {
    c1: "Fase 1 — Pergunta 1",
    c2: "Fase 1 — Pergunta 2",
    c3: "Fase 1 — Pergunta 3",
    d1: "Fase 2 — Pergunta 1",
    d2: "Fase 2 — Pergunta 2",
    d3: "Fase 2 — Pergunta 3",
    i1: "Fase 3 — Pergunta 1",
    i2: "Fase 3 — Pergunta 2",
    i3: "Fase 3 — Pergunta 3",
  };
  return map[key] ?? key;
}

function cleanText(raw: string): string {
  return raw.replace(/\*\*/g, "").replace(/__/g, "").replace(/\s+/g, " ").trim();
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max).trimEnd() + "…";
}

function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
  } catch {
    return "";
  }
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase() || "?";
}

function OnboardingGate() {
  useEffect(() => {
    openMirrorlySession();
  }, []);
  return (
    <div className="relative min-h-screen bg-[oklch(0.10_0.012_270)]">
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
      <MirrorlySession />
    </div>
  );
}

/**
 * Camada de orientação evolutiva contextual exibida acima do halo.
 * Substitui mensagens estáticas/genéricas por copy dinâmico baseado em
 * onboarding recém-concluído, estágio atual e proximidade do próximo nível.
 */
function EvolutionGuidance({
  answerCount,
  level,
  toNext,
  stageName,
  mentorLabel,
}: {
  answerCount: number;
  level: number;
  toNext: number;
  stageName: string;
  mentorLabel: string;
}) {
  const isNew = answerCount === 0;
  const isMax = level >= 100;

  let eyebrow: string;
  let headline: React.ReactNode;
  let body: string;
  let cta: string;

  if (isNew) {
    eyebrow = "Sua jornada começa agora";
    headline = (
      <>
        Você completou sua análise inicial.{" "}
        <span className="text-gradient-primary font-semibold">
          Agora começa sua evolução real.
        </span>
      </>
    );
    body = `Seu mentor de ${mentorLabel} foi designado com base no seu perfil. Continue respondendo para expandir sua consciência, desbloquear novas camadas e evoluir.`;
    cta = "Sua próxima verdade abre a primeira camada.";
  } else if (isMax) {
    eyebrow = "Reflexo absoluto";
    headline = (
      <>
        Você atingiu o ápice.{" "}
        <span className="text-gradient-primary font-semibold">
          Agora cada resposta sustenta sua maestria.
        </span>
      </>
    );
    body =
      "Pouquíssimos chegam onde você está. Continue confrontando — esse é o nível que exige consistência, não conquista.";
    cta = "Cada nova verdade sustenta sua maestria.";
  } else {
    // Recorrente — varia por estágio e proximidade do próximo nível
    // Headline premium em duas linhas: gancho curto + complemento
    // gradient, com quebra controlada (sem split por ponto frágil).
    const variants: Array<{ lead: string; tail: string }> = [
      { lead: "Cada verdade encarada", tail: "expande sua consciência." },
      { lead: "Seu próximo nível", tail: "exige uma camada mais funda." },
      { lead: "Sua evolução começa", tail: "na verdade que você ainda evita." },
      { lead: "Você já rompeu o automático.", tail: "Continue." },
    ];
    const v = variants[level % variants.length];
    eyebrow = "";
    headline = (
      <>
        <span className="block">{v.lead}</span>
        <span className="text-gradient-primary block font-semibold">
          {v.tail}
        </span>
      </>
    );
    body =
      toNext > 0
        ? `Faltam ${toNext} ${toNext === 1 ? "verdade" : "verdades"} para o próximo nível.`
        : "Cada resposta agora aprofunda o que poucos sustentam.";
    // Microcopy curto e cinematográfico — uma linha, sem ruído.
    const ctas = [
      "Próxima verdade · próxima camada",
      "Uma resposta separa você do próximo nível",
      "Sua próxima verdade desbloqueia evolução",
      "Continue · cada camada importa",
    ];
    cta = ctas[level % ctas.length];
  }

  return (
    <div className="mx-auto max-w-[34rem] text-center">
      {eyebrow && (
        <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-primary/70">
          {eyebrow}
        </p>
      )}
      <p
        className={`${eyebrow ? "mt-4" : ""} font-display text-[1.45rem] font-medium leading-[1.18] tracking-[-0.012em] text-foreground sm:text-[1.75rem]`}
      >
        {headline}
      </p>
      <p className="mx-auto mt-4 max-w-md text-[13.5px] leading-relaxed text-foreground/60 sm:text-sm">
        {body}
      </p>
      {/* Cápsula premium integrada ao halo — visual de "anel narrativo" */}
      <div className="mt-5 flex justify-center">
        <span
          className="relative inline-flex items-center gap-2 rounded-full border border-primary/25 bg-gradient-to-r from-primary/[0.10] via-primary/[0.05] to-primary/[0.10] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary/90 shadow-[0_8px_24px_-12px_oklch(0.72_0.18_265_/_0.55)] backdrop-blur"
        >
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_10px_oklch(0.72_0.18_265_/_0.9)]"
          />
          {cta}
        </span>
      </div>
    </div>
  );
}

// ─── PremiumUpgradeDialog ────────────────────────────────────────────────────

const premiumLeadSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome").max(100),
  email: z.string().trim().email("E-mail inválido").max(255),
  telefone: z.string().trim().min(8, "Telefone inválido").max(25),
});

function PremiumUpgradeDialog({
  open,
  onOpenChange,
  defaultName,
  defaultEmail,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultName?: string;
  defaultEmail?: string;
}) {
  const [form, setForm] = useState({
    nome: defaultName ?? "",
    email: defaultEmail ?? "",
    telefone: "",
  });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  // Sincroniza prefills quando o dialog abre
  useEffect(() => {
    if (open) {
      setForm((f) => ({
        nome: f.nome || defaultName || "",
        email: f.email || defaultEmail || "",
        telefone: f.telefone,
      }));
    }
  }, [open, defaultName, defaultEmail]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = premiumLeadSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message ?? "Verifique os dados");
      return;
    }
    setLoading(true);
    try {
      const [supabaseRes, sheetsRes] = await Promise.all([
        supabase.from("premium_leads").insert({
          nome: parsed.data.nome,
          email: parsed.data.email,
          telefone: parsed.data.telefone,
          origem: "app-interno-modal",
        }),
        submitPremiumLead({
          nome: parsed.data.nome,
          email: parsed.data.email,
          whatsapp: parsed.data.telefone,
          origem: "app-interno-modal",
        }),
      ]);
      if (supabaseRes.error && !sheetsRes.ok) throw supabaseRes.error;
      setDone(true);
      fbqLead({ content_name: "Lista VIP", content_category: "app-interno-modal" });
      toast.success(PREMIUM_LEAD_SUCCESS_MESSAGE);
    } catch (err) {
      console.error(err);
      toast.error(PREMIUM_LEAD_ERROR_MESSAGE);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) {
          // reseta estado de "done" ao fechar para permitir nova captura
          setTimeout(() => setDone(false), 200);
        }
      }}
    >
      <DialogContent className="max-w-lg overflow-hidden border-white/10 bg-[oklch(0.10_0.012_270)] p-0 text-foreground sm:rounded-3xl">
        {/* Borda gradiente premium (verde + roxo do logo) */}
        <div className="relative p-[1.5px]">
          <div
            className="absolute inset-0 rounded-3xl opacity-90"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.72 0.2 150) 0%, oklch(0.55 0.22 280) 50%, oklch(0.68 0.24 310) 100%)",
            }}
            aria-hidden="true"
          />
          <div className="relative rounded-[calc(1.5rem-1.5px)] bg-[oklch(0.13_0.012_270)]/95 p-7 backdrop-blur-xl sm:p-8">
            {/* Glows internos */}
            <div
              className="pointer-events-none absolute -left-16 top-0 h-56 w-56 rounded-full opacity-40 blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, oklch(0.72 0.2 150 / 0.55), transparent 70%)",
              }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-16 bottom-0 h-56 w-56 rounded-full opacity-50 blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, oklch(0.65 0.23 300 / 0.6), transparent 70%)",
              }}
              aria-hidden="true"
            />

            <DialogHeader className="relative space-y-3">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-white/90 backdrop-blur">
                <Crown className="h-3 w-3" /> Lista VIP · Pré-lançamento
              </div>
              <DialogTitle className="text-balance font-display text-2xl font-semibold leading-[1.1] tracking-tight sm:text-[26px]">
                Ative agora{" "}
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, oklch(0.78 0.2 150), oklch(0.75 0.22 305))",
                  }}
                >
                  todos os mentores
                </span>
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-white/70">
                Acesso antecipado aos {MENTORS.length} mentores estratégicos,
                relatórios mensais e condições exclusivas de lançamento.
              </DialogDescription>
            </DialogHeader>

            {done ? (
              <div className="relative mt-5 space-y-4 text-center">
                <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[oklch(0.72_0.2_150)]/20 text-[oklch(0.78_0.2_150)]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-white">
                  Você está na lista VIP.
                </h3>
                <p className="text-sm text-white/70">
                  {PREMIUM_LEAD_SUCCESS_MESSAGE}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="mt-2 inline-flex w-full items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-sm text-white/85 transition hover:border-white/30 hover:text-white"
                >
                  Continuar minha jornada
                </button>
              </div>
            ) : (
              <>
                <ul className="relative mt-5 grid grid-cols-1 gap-2 text-[12.5px] text-white/80 sm:grid-cols-2">
                  {[
                    `${MENTORS.length} mentores estratégicos`,
                    "Análises profundas e padrões",
                    "Relatórios mensais em PDF",
                    "Condições de lançamento",
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <Flame className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[oklch(0.78_0.2_150)]" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>

                <form onSubmit={handleSubmit} className="relative mt-6 space-y-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="vip-modal-nome" className="text-[10px] uppercase tracking-wider text-white/60">
                      Nome
                    </Label>
                    <Input
                      id="vip-modal-nome"
                      autoComplete="name"
                      value={form.nome}
                      onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
                      placeholder="Seu nome completo"
                      className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/40"
                      maxLength={100}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="vip-modal-email" className="text-[10px] uppercase tracking-wider text-white/60">
                      E-mail
                    </Label>
                    <Input
                      id="vip-modal-email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="voce@email.com"
                      className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/40"
                      maxLength={255}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="vip-modal-tel" className="text-[10px] uppercase tracking-wider text-white/60">
                      WhatsApp
                    </Label>
                    <Input
                      id="vip-modal-tel"
                      type="tel"
                      autoComplete="tel"
                      value={form.telefone}
                      onChange={(e) => setForm((f) => ({ ...f, telefone: e.target.value }))}
                      placeholder="(11) 99999-9999"
                      className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/40"
                      maxLength={25}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="group inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_40px_-10px_oklch(0.65_0.23_300_/_0.7)] transition-all duration-300 hover:scale-[1.01] hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                    style={{
                      backgroundImage:
                        "linear-gradient(90deg, oklch(0.65 0.2 150), oklch(0.6 0.22 285), oklch(0.62 0.24 310))",
                    }}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Registrando…
                      </>
                    ) : (
                      <>
                        Quero entrar na lista VIP
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </>
                    )}
                  </button>

                  <p className="pt-1 text-center text-[10.5px] leading-relaxed text-white/50">
                    Vagas limitadas. Ao entrar, você concorda em receber comunicações sobre o lançamento.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
